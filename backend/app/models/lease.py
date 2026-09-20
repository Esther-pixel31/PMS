import enum
from sqlalchemy import Column, ForeignKey, Date, Numeric, Enum, Text, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin


class LeaseStatus(str, enum.Enum):
    active = "active"
    notice_given = "notice_given"
    ended = "ended"
    terminated = "terminated"


class DepositBillingStatus(str, enum.Enum):
    not_required = "not_required"   # no deposit applies to this lease
    pending = "pending"              # required, not yet invoiced
    invoiced = "invoiced"            # appears on an invoice, not yet fully paid
    paid = "paid"                    # payment allocation confirms it's fully settled


class DepositCustodyStatus(str, enum.Enum):
    not_held = "not_held"
    held = "held"
    returned = "returned"
    partially_returned = "partially_returned"
    withheld = "withheld"


class LeaseOrigin(str, enum.Enum):
    new_tenancy = "new_tenancy"
    migrated_existing = "migrated_existing"
    unspecified_legacy = "unspecified_legacy"  # migration-only value, never chosen by a landlord


class Lease(Base, UUIDPkMixin, TimestampMixin):
    __tablename__ = "leases"

    unit_id = Column(UUID(as_uuid=True), ForeignKey("units.id"), nullable=False, index=True)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"), nullable=False, index=True)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=True)

    deposit_amount = Column(Numeric(12, 2), nullable=True)
    deposit_held_amount = Column(Numeric(12, 2), nullable=False, default=0)

    deposit_billing_status = Column(Enum(DepositBillingStatus), nullable=False, default=DepositBillingStatus.pending)
    deposit_custody_status = Column(Enum(DepositCustodyStatus), nullable=False, default=DepositCustodyStatus.not_held)
    deposit_returned_amount = Column(Numeric(12, 2), nullable=True)
    inspection_notes = Column(Text, nullable=True)

    lease_origin = Column(Enum(LeaseOrigin), nullable=False, default=LeaseOrigin.new_tenancy)
    billing_start_date = Column(Date, nullable=True)

    status = Column(Enum(LeaseStatus), default=LeaseStatus.active, nullable=False)
    opening_balance = Column(Numeric(12, 2), nullable=False, default=0)

    notice_given_date = Column(Date, nullable=True)
    planned_move_out_date = Column(Date, nullable=True)

    unit = relationship("Unit", back_populates="leases")
    tenant = relationship("Tenant", back_populates="leases")
    invoices = relationship("Invoice", back_populates="lease")
    payments = relationship("Payment", back_populates="lease")

    @property
    def deposit_outstanding(self) -> float:
        return max(float(self.deposit_amount or 0) - float(self.deposit_held_amount or 0), 0.0)