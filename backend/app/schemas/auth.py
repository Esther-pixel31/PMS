import uuid
from pydantic import BaseModel, EmailStr, field_validator
from app.models.user import UserRole


class RegisterRequest(BaseModel):
    organization_name: str
    full_name: str
    email: str
    password: str

    @field_validator("password")
    @classmethod
    def validate_password_strength(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters long")
        if not any(c.isupper() for c in v):
            raise ValueError("Password must contain at least one uppercase letter")
        if not any(c.isdigit() for c in v):
            raise ValueError("Password must contain at least one number")
        return v


class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class Setup2FAResponse(BaseModel):
    qr_code_base64: str
    secret: str  # shown as backup in case they can't scan


class Confirm2FARequest(BaseModel):
    code: str


class VerifyTotpRequest(BaseModel):
    email: str
    code: str

class LoginResponse(BaseModel):
    otp_required: bool = False
    totp_required: bool = False
    email: str | None = None
    access_token: str | None = None


class VerifyOtpRequest(BaseModel):
    email: str
    otp_code: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserRead(BaseModel):
    model_config = {"from_attributes": True}

    id: uuid.UUID
    organization_id: uuid.UUID
    email: str
    full_name: str
    role: UserRole
    totp_enabled: bool
    is_platform_admin: bool
    has_completed_onboarding: bool
    phone: str | None
    phone_verified: bool

class UpdateProfileRequest(BaseModel):
    full_name: str | None = None
    phone: str | None = None


class SendPhoneOtpRequest(BaseModel):
    phone: str


class VerifyPhoneOtpRequest(BaseModel):
    otp_code: str