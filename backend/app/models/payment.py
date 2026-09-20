import enum
from sqlalchemy import Column, ForeignKey, Date, Numeric, Enum, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin


class PaymentMethod(str, enum.Enum):
    cash = "cash"
    bank_transfer = "bank_transfer"
    mpesa = "mpesa"
    card = "card"


class Payment(Base, UUIDPkMixin, TimestampMixin):
    __tablename__ = "payments"

    invoice_id = Column(UUID(as_uuid=True), ForeignKey("invoices.id"), nullable=False, index=True)
    lease_id = Column(UUID(as_uuid=True), ForeignKey("leases.id"), nullable=False, index=True)

    amount = Column(Numeric(12, 2), nullable=False)
    payment_date = Column(Date, nullable=False)
    method = Column(Enum(PaymentMethod), default=PaymentMethod.cash, nullable=False)
    reference = Column(String, nullable=True)

    invoice = relationship("Invoice", back_populates="payments")
    lease = relationship("Lease", back_populates="payments")
    allocations = relationship("PaymentAllocation", back_populates="payment", cascade="all, delete-orphan")