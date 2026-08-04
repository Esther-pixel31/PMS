import uuid
import enum
from sqlalchemy import Column, ForeignKey, Date, Numeric, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import TimestampMixin


class LeaseStatus(str, enum.Enum):
    active = "active"
    ended = "ended"
    terminated = "terminated"


class Lease(Base, TimestampMixin):
    __tablename__ = "leases"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    unit_id = Column(UUID(as_uuid=True), ForeignKey("units.id"), nullable=False, index=True)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"), nullable=False, index=True)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=True)
    
    deposit_amount = Column(Numeric(12, 2), nullable=True)
    status = Column(Enum(LeaseStatus), default=LeaseStatus.active, nullable=False)

    unit = relationship("Unit", back_populates="leases")
    tenant = relationship("Tenant", back_populates="leases")
    invoices = relationship("Invoice", back_populates="lease")
    payments = relationship("Payment", back_populates="lease")