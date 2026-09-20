import enum
from sqlalchemy import Column, ForeignKey, Numeric, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin


class ChargeType(str, enum.Enum):
    water = "water"
    electricity = "electricity"
    garbage = "garbage"
    parking = "parking"
    security = "security"
    internet = "internet"
    other_recurring = "other_recurring"
    other_charges = "other_charges"
    carried_balance = "carried_balance"
    penalty = "penalty"
    rent = "rent"
    deposit = "deposit"
    overpayment = "overpayment"


class PaymentAllocation(Base, UUIDPkMixin, TimestampMixin):
    __tablename__ = "payment_allocations"

    payment_id = Column(UUID(as_uuid=True), ForeignKey("payments.id"), nullable=False, index=True)
    invoice_id = Column(UUID(as_uuid=True), ForeignKey("invoices.id"), nullable=False, index=True)
    charge_type = Column(Enum(ChargeType), nullable=False)
    amount = Column(Numeric(12, 2), nullable=False)

    payment = relationship("Payment", back_populates="allocations")
    invoice = relationship("Invoice")