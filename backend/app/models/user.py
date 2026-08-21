import enum
from sqlalchemy import Column, String, Enum, Boolean
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin, OrgScopedMixin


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

    organization = relationship("Organization", back_populates="users")