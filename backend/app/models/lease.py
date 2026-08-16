import enum
from sqlalchemy import Column, ForeignKey, Date, Numeric, Enum, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin


class LeaseStatus(str, enum.Enum):
    active = "active"
    notice_given = "notice_given"  # tenant has announced they're leaving, but hasn't left yet
    ended = "ended"
    terminated = "terminated"


class DepositStatus(str, enum.Enum):
    held = "held"                   # deposit still with the landlord, lease active
    returned = "returned"           # full deposit given back
    partially_returned = "partially_returned"
    withheld = "withheld"           # deposit fully kept due to damage/deductions


class Lease(Base, UUIDPkMixin, TimestampMixin):
    __tablename__ = "leases"

    unit_id = Column(UUID(as_uuid=True), ForeignKey("units.id"), nullable=False, index=True)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"), nullable=False, index=True)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=True)
    deposit_amount = Column(Numeric(12, 2), nullable=True)
    status = Column(Enum(LeaseStatus), default=LeaseStatus.active, nullable=False)
    opening_balance = Column(Numeric(12, 2), nullable=False, default=0)
    
    # Move-out notice
    notice_given_date = Column(Date, nullable=True)
    planned_move_out_date = Column(Date, nullable=True)

    # Deposit resolution, decided when the lease actually ends
    deposit_status = Column(Enum(DepositStatus), default=DepositStatus.held, nullable=False)
    deposit_returned_amount = Column(Numeric(12, 2), nullable=True)
    inspection_notes = Column(Text, nullable=True)  # damage findings / reason for deduction

    unit = relationship("Unit", back_populates="leases")
    tenant = relationship("Tenant", back_populates="leases")
    invoices = relationship("Invoice", back_populates="lease")
    payments = relationship("Payment", back_populates="lease")