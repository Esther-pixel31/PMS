import random
import string
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from google.oauth2 import id_token as google_id_token
from google.auth.transport import requests as google_requests

from app.core.database import DbSession, save
from app.core.security import hash_password, verify_password, create_access_token
from app.core.current_user import CurrentUser
from app.core.limiter import limiter
from app.core.config import settings
from app.models.organization import Organization
from app.models.user import User, UserRole
from app.schemas.auth import (
    RegisterRequest, LoginRequest, TokenResponse, UserRead,
    LoginResponse, VerifyOtpRequest, Setup2FAResponse, Confirm2FARequest, VerifyTotpRequest,
)
from app.schemas.google_auth import GoogleAuthRequest
from app.services.email_otp_service import send_otp_email
from app.services.totp_service import (
    generate_totp_secret, get_provisioning_uri, generate_qr_code_base64, verify_totp_code,
)


class ResendOtpRequest(BaseModel):
    email: str


def _generate_otp() -> str:
    return "".join(random.choices(string.digits, k=6))


router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse, status_code=201)
@limiter.limit("3/hour")
def register(request: Request, payload: RegisterRequest, db: DbSession):
    existing = db.query(User).filter(User.email == payload.email.lower().strip()).first()
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    org = Organization(name=payload.organization_name)
    db.add(org)
    db.flush()

    user = User(
        organization_id=org.id,
        email=payload.email.lower().strip(),
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name,
        role=UserRole.landlord,
    )
    db.add(user)
    db.commit()

    token = create_access_token({"sub": str(user.id)})
    return TokenResponse(access_token=token)


@router.post("/login", response_model=LoginResponse)
@limiter.limit("5/15minute")
def login(request: Request, payload: LoginRequest, db: DbSession):
    user = db.query(User).filter(User.email == payload.email.lower().strip()).first()
    if not user or not user.hashed_password:
        raise HTTPException(status_code=401, detail="This account uses Google Sign-In. Please use the Google button.")
    if not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")

    if user.totp_enabled:
        return LoginResponse(totp_required=True, email=user.email)

    otp_code = _generate_otp()
    user.otp_code = otp_code
    user.otp_expires_at = datetime.now(timezone.utc) + timedelta(minutes=10)
    db.commit()
    send_otp_email(user.email, otp_code)
    return LoginResponse(otp_required=True, email=user.email)


@router.post("/verify-otp", response_model=LoginResponse)
@limiter.limit("5/15minute")
def verify_otp(request: Request, payload: VerifyOtpRequest, db: DbSession):
    user = db.query(User).filter(User.email == payload.email.lower().strip()).first()
    if not user or not user.otp_code:
        raise HTTPException(status_code=400, detail="No verification pending for this email")

    if user.otp_expires_at and user.otp_expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Verification code expired - please log in again")

    if user.otp_code != payload.otp_code:
        raise HTTPException(status_code=400, detail="Incorrect verification code")

    user.otp_code = None
    user.otp_expires_at = None
    db.commit()

    token = create_access_token({"sub": str(user.id)})
    return LoginResponse(access_token=token)


@router.post("/verify-totp", response_model=LoginResponse)
@limiter.limit("5/15minute")
def verify_totp(request: Request, payload: VerifyTotpRequest, db: DbSession):
    user = db.query(User).filter(User.email == payload.email.lower().strip()).first()
    if not user or not user.totp_enabled or not user.totp_secret:
        raise HTTPException(status_code=400, detail="2FA is not set up for this account")

    if not verify_totp_code(user.totp_secret, payload.code):
        raise HTTPException(status_code=400, detail="Incorrect authenticator code")

    token = create_access_token({"sub": str(user.id)})
    return LoginResponse(access_token=token)


@router.post("/resend-otp", response_model=LoginResponse)
@limiter.limit("3/15minute")
def resend_otp(request: Request, payload: ResendOtpRequest, db: DbSession):
    user = db.query(User).filter(User.email == payload.email.lower().strip()).first()
    if not user:
        return LoginResponse(otp_required=True, email=payload.email)

    otp_code = _generate_otp()
    user.otp_code = otp_code
    user.otp_expires_at = datetime.now(timezone.utc) + timedelta(minutes=10)
    db.commit()

    try:
        send_otp_email(user.email, otp_code)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to send verification email: {str(e)}")

    return LoginResponse(otp_required=True, email=user.email)


@router.get("/me", response_model=UserRead)
def get_me(current_user: CurrentUser):
    return current_user

@router.post("/refresh", response_model=TokenResponse)
def refresh_token(user: CurrentUser):
    """Issues a fresh token for an already-authenticated user. CurrentUser
    already validates the current token is still valid, so possessing one
    is proof enough to extend the session - no password needed."""
    token = create_access_token({"sub": str(user.id)})
    return TokenResponse(access_token=token)

@router.post("/google", response_model=LoginResponse)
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
    email = idinfo["email"].lower().strip()
    full_name = idinfo.get("name", email)

    user = db.query(User).filter(User.google_id == google_id).first()
    if not user:
        user = db.query(User).filter(User.email == email).first()
        if user:
            user.google_id = google_id

    if not user:
        org = Organization(name=f"{full_name}'s Organization")
        db.add(org)
        db.flush()
        user = User(
            organization_id=org.id, email=email, hashed_password=None,
            full_name=full_name, role=UserRole.landlord, google_id=google_id,
        )
        db.add(user)

    db.commit()
    db.refresh(user)

    if user.totp_enabled:
        return LoginResponse(totp_required=True, email=user.email)

    otp_code = _generate_otp()
    user.otp_code = otp_code
    user.otp_expires_at = datetime.now(timezone.utc) + timedelta(minutes=10)
    db.commit()
    send_otp_email(user.email, otp_code)
    return LoginResponse(otp_required=True, email=user.email)


@router.post("/2fa/setup", response_model=Setup2FAResponse)
def setup_2fa(db: DbSession, user: CurrentUser):
    secret = generate_totp_secret()
    user.totp_secret = secret
    db.commit()

    uri = get_provisioning_uri(secret, user.email)
    qr_base64 = generate_qr_code_base64(uri)
    return Setup2FAResponse(qr_code_base64=qr_base64, secret=secret)


@router.post("/2fa/confirm")
def confirm_2fa(payload: Confirm2FARequest, db: DbSession, user: CurrentUser):
    if not user.totp_secret:
        raise HTTPException(status_code=400, detail="No 2FA setup in progress")
    if not verify_totp_code(user.totp_secret, payload.code):
        raise HTTPException(status_code=400, detail="Incorrect code - please try again")

    user.totp_enabled = True
    db.commit()
    return {"message": "Two-factor authentication enabled"}


@router.post("/2fa/disable")
def disable_2fa(db: DbSession, user: CurrentUser):
    user.totp_enabled = False
    user.totp_secret = None
    db.commit()
    return {"message": "Two-factor authentication disabled"}
