import secrets
import string
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, HTTPException, Request
from app.core.database import DbSession
from app.core.current_user import CurrentUser
from app.core.limiter import limiter
from app.schemas.auth import UpdateProfileRequest, SendPhoneOtpRequest, VerifyPhoneOtpRequest, UserRead
from app.services.messaging_service import send_sms_invoice  # reuse the existing SMS sender

router = APIRouter(prefix="/settings", tags=["settings"])


def _generate_otp() -> str:
    return "".join(secrets.choice(string.digits) for _ in range(6))


@router.put("/profile", response_model=UserRead)
def update_profile(payload: UpdateProfileRequest, db: DbSession, user: CurrentUser):
    if payload.full_name is not None:
        user.full_name = payload.full_name
    if payload.phone is not None and payload.phone != user.phone:
        user.phone = payload.phone
        user.phone_verified = False  # changing phone requires re-verification
    db.commit()
    db.refresh(user)
    return user


@router.post("/phone/send-otp")
@limiter.limit("3/15minute")
def send_phone_otp(request: Request, payload: SendPhoneOtpRequest, db: DbSession, user: CurrentUser):
    from app.services.messaging_service import send_verification_sms

    otp_code = _generate_otp()
    user.phone = payload.phone
    user.phone_otp_code = otp_code
    user.phone_otp_expires_at = datetime.now(timezone.utc) + timedelta(minutes=10)
    user.phone_verified = False
    db.commit()

    try:
        send_verification_sms(payload.phone, otp_code)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to send SMS: {str(e)}")

    return {"message": "Verification code sent"}


@router.post("/phone/verify-otp", response_model=UserRead)
@limiter.limit("5/15minute")
def verify_phone_otp(request: Request, payload: VerifyPhoneOtpRequest, db: DbSession, user: CurrentUser):
    if not user.phone_otp_code:
        raise HTTPException(status_code=400, detail="No verification pending")
    if user.phone_otp_expires_at and user.phone_otp_expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Code expired - please request a new one")
    if user.phone_otp_code != payload.otp_code:
        raise HTTPException(status_code=400, detail="Incorrect code")

    user.phone_verified = True
    user.phone_otp_code = None
    user.phone_otp_expires_at = None
    db.commit()
    db.refresh(user)
    return user


@router.delete("/account")
def delete_account(db: DbSession, user: CurrentUser):
    """Deletes the user's own account. Blocked if they're the only user in
    their organization and that org still has properties, to prevent
    orphaned data."""
    from app.models.property import Property
    has_properties = db.query(Property).filter(Property.organization_id == user.organization_id).first()
    if has_properties:
        raise HTTPException(
            status_code=409,
            detail="Your organization still has properties. Please transfer or remove them before deleting your account.",
        )
    db.delete(user)
    db.commit()
    return {"message": "Account deleted"}