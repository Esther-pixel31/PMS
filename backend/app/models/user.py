import enum
from sqlalchemy import Column, String, Enum, Boolean, DateTime
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin, OrgScopedMixin


# Bump when the Terms and Privacy Policy change, so we know which version each user accepted.
TERMS_VERSION = "2026-10-08"


class UserRole(str, enum.Enum):
    landlord = "landlord"   # owns/manages their organization (was "admin" - renamed to avoid confusion with platform admin)
    manager = "manager"     # staff member with elevated permissions within an org
    staff = "staff"         # basic staff member within an org
    tenant = "tenant"       # will be used once the Tenant Dashboard is built


class User(Base, UUIDPkMixin, TimestampMixin, OrgScopedMixin):
    __tablename__ = "users"

    email = Column(String, unique=True, nullable=False, index=True)
    hashed_password = Column(String, nullable=True)
    google_id = Column(String, unique=True, nullable=True, index=True)
    full_name = Column(String, nullable=False)
    role = Column(Enum(UserRole), default=UserRole.staff, nullable=False)
    is_platform_admin = Column(Boolean, default=False, nullable=False)
    otp_code = Column(String, nullable=True)
    otp_expires_at = Column(DateTime(timezone=True), nullable=True)
    totp_secret = Column(String, nullable=True)
    totp_enabled = Column(Boolean, nullable=False, default=False)
    has_completed_onboarding = Column(Boolean, nullable=False, default=False)
    phone = Column(String, nullable=True)
    phone_verified = Column(Boolean, nullable=False, default=False)
    phone_otp_code = Column(String, nullable=True)
    phone_otp_expires_at = Column(DateTime(timezone=True), nullable=True)
    terms_accepted_at = Column(DateTime(timezone=True), nullable=True)  # null for accounts created before terms existed
    terms_version = Column(String, nullable=True)

    organization = relationship("Organization", back_populates="users")