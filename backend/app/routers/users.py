import uuid
from fastapi import APIRouter, HTTPException, Depends

from app.core.database import DbSession, save
from app.core.current_org import CurrentOrg
from app.core.current_user import CurrentUser
from app.core.current_user import require_role
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.schemas.auth import UserRead, TeamMemberCreate

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/", response_model=list[UserRead])
def list_users(db: DbSession, org: CurrentOrg):
    return db.query(User).filter(User.organization_id == org.id).all()


@router.post("/", response_model=UserRead, status_code=201, dependencies=[Depends(require_role(UserRole.landlord))])
def create_user(payload: TeamMemberCreate, db: DbSession, org: CurrentOrg):
    """Admin-only: invite a new team member into their organization."""
    email = payload.email.lower().strip()
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    user = User(
        organization_id=org.id,
        email=email,
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name,
        role=payload.role,
    )
    return save(db, user)

@router.patch("/me/complete-onboarding")
def complete_onboarding(db: DbSession, user: CurrentUser):
    user.has_completed_onboarding = True
    db.commit()
    return {"message": "Onboarding marked complete"}

@router.delete("/{user_id}", status_code=204, dependencies=[Depends(require_role(UserRole.landlord))])
def delete_user(user_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    user = db.query(User).filter(User.id == user_id, User.organization_id == org.id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()