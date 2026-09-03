from fastapi import APIRouter, HTTPException, Request

from app.core.database import DbSession, save
from app.core.security import hash_password, verify_password, create_access_token
from app.core.current_user import CurrentUser
from app.models.organization import Organization
from app.models.user import User, UserRole
from app.schemas.auth import RegisterRequest, LoginRequest, TokenResponse, UserRead
from google.oauth2 import id_token as google_id_token
from google.auth.transport import requests as google_requests
from app.core.limiter import limiter

from app.core.config import settings
from app.schemas.google_auth import GoogleAuthRequest

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse, status_code=201)
@limiter.limit("3/hour")
def register(request: Request, payload: RegisterRequest, db: DbSession):
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    org = Organization(name=payload.organization_name)
    db.add(org)
    db.flush()  # so org.id is available for the user below

    user = User(
        organization_id=org.id,
        email=payload.email,
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name,
        role=UserRole.landlord,  # the person who registers the org is its landlord/owner
    )
    db.add(user)
    db.commit()

    token = create_access_token({"sub": str(user.id)})
    return TokenResponse(access_token=token)


@router.post("/login", response_model=TokenResponse)
@limiter.limit("5/15minute")
def login(request: Request, payload: LoginRequest, db: DbSession):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not user.hashed_password:
        raise HTTPException(status_code=401, detail="This account uses Google Sign-In. Please use the Google button.")
    if not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")

    token = create_access_token({"sub": str(user.id)})
    return TokenResponse(access_token=token)


@router.get("/me", response_model=UserRead)
def get_me(current_user: CurrentUser):
    return current_user

@router.post("/google", response_model=TokenResponse)
def google_auth(payload: GoogleAuthRequest, db: DbSession):
    if not settings.google_client_id:
        raise HTTPException(status_code=500, detail="Google login is not configured")

    try:
        idinfo = google_id_token.verify_oauth2_token(
            payload.id_token, google_requests.Request(), settings.google_client_id
        )
    except ValueError:
        raise HTTPException(status_code=401, detail="Invalid Google token")

    google_id = idinfo["sub"]
    email = idinfo["email"]
    full_name = idinfo.get("name", email)

    # 1. Already linked to a Google account?
    user = db.query(User).filter(User.google_id == google_id).first()

    # 2. Existing email/password account signing in with Google for the first time?
    if not user:
        user = db.query(User).filter(User.email == email).first()
        if user:
            user.google_id = google_id  # link the accounts

    # 3. Brand new user - auto-create everything, no forms needed.
    # They can rename their organization later from Settings.
    if not user:
        org = Organization(name=f"{full_name}'s Organization")
        db.add(org)
        db.flush()

        user = User(
            organization_id=org.id,
            email=email,
            hashed_password=None,
            full_name=full_name,
            role=UserRole.landlord,
            google_id=google_id,
        )
        db.add(user)

    db.commit()

    token = create_access_token({"sub": str(user.id)})
    return TokenResponse(access_token=token)