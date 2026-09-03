from sqlalchemy import Column, String, Boolean
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin, OrgScopedMixin


class Tenant(Base, UUIDPkMixin, TimestampMixin, OrgScopedMixin):
    __tablename__ = "tenants"

    full_name = Column(String, nullable=False)
    email = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    id_number = Column(String, nullable=True)
    profession = Column(String, nullable=True)

    is_archived = Column(Boolean, nullable=False, default=False)

    leases = relationship("Lease", back_populates="tenant")