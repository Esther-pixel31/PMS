import uuid
from pydantic import BaseModel, EmailStr, Field, field_validator
from app.models.user import UserRole


class RegisterRequest(BaseModel):
    organization_name: str
    full_name: str
    email: str
    password: str
    accepted_terms: bool = Field(default=False, validate_default=True)  # validated even when omitted

    @field_validator("accepted_terms")
    @classmethod
    def must_accept_terms(cls, v: bool) -> bool:
        if not v:
            raise ValueError("You must accept the Terms and Privacy Policy to create an account")
        return v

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
    expires_at: int | None = None  # session expiry (epoch seconds); the token itself is in an HttpOnly cookie


class VerifyOtpRequest(BaseModel):
    email: str
    otp_code: str

class TokenResponse(BaseModel):
    expires_at: int  # session expiry (epoch seconds); the token itself is in an HttpOnly cookie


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

class TeamMemberCreate(BaseModel):
    """Body for POST /users - kept out of the URL so the password never lands in server logs."""
    email: EmailStr
    password: str
    full_name: str
    role: UserRole = UserRole.staff

    @field_validator("role")
    @classmethod
    def no_tenant_role(cls, v: UserRole) -> UserRole:
        if v == UserRole.tenant:
            raise ValueError("Team members can't be given the tenant role")
        return v
