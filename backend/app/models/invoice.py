import enum
from sqlalchemy import Column, ForeignKey, Date, Numeric, Enum, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin


class InvoiceStatus(str, enum.Enum):
    unpaid = "unpaid"
    partially_paid = "partially_paid"
    paid = "paid"
    overdue = "overdue"


class Invoice(Base, UUIDPkMixin, TimestampMixin):
    __tablename__ = "invoices"

    lease_id = Column(UUID(as_uuid=True), ForeignKey("leases.id"), nullable=False, index=True)
    invoice_number = Column(String, unique=True, nullable=False, index=True)
    water_reading_id = Column(UUID(as_uuid=True), ForeignKey("water_readings.id"), nullable=True)
    electricity_reading_id = Column(UUID(as_uuid=True), ForeignKey("electricity_readings.id"), nullable=True)

    billing_period_start = Column(Date, nullable=False)
    billing_period_end = Column(Date, nullable=False)
    due_date = Column(Date, nullable=False)

    rent_amount = Column(Numeric(12, 2), nullable=False)

    # One-time deposit charge. Normally only present on the first invoice
    # of a new tenancy.
    deposit_amount = Column(Numeric(12, 2), nullable=False, default=0)

    garbage_amount = Column(Numeric(12, 2), nullable=False, default=0)
    water_amount = Column(Numeric(12, 2), nullable=False, default=0)
    electricity_amount = Column(Numeric(12, 2), nullable=False, default=0)
    parking_amount = Column(Numeric(12, 2), nullable=False, default=0)
    security_amount = Column(Numeric(12, 2), nullable=False, default=0)
    internet_amount = Column(Numeric(12, 2), nullable=False, default=0)
    other_recurring_amount = Column(Numeric(12, 2), nullable=False, default=0)
    other_charges = Column(Numeric(12, 2), nullable=False, default=0)
    penalty_amount = Column(Numeric(12, 2), nullable=False, default=0)
    carried_balance = Column(Numeric(12, 2), nullable=False, default=0)  # credit (-) or debt (+) rolled from last invoice
    amount_paid = Column(Numeric(12, 2), nullable=False, default=0)  # updated by Payments

    status = Column(Enum(InvoiceStatus), default=InvoiceStatus.unpaid, nullable=False)

    lease = relationship("Lease", back_populates="invoices")
    water_reading = relationship("WaterReading")
    electricity_reading = relationship("ElectricityReading")
    payments = relationship("Payment", back_populates="invoice")

    @property
    def total_amount(self):
        return float(
            self.rent_amount
            + self.deposit_amount
            + self.garbage_amount
            + self.water_amount
            + self.electricity_amount
            + self.parking_amount
            + self.security_amount
            + self.internet_amount
            + self.other_recurring_amount
            + self.other_charges
            + self.penalty_amount
            + self.carried_balance
        )

    @property
    def balance(self):
        """Positive = still owed. Negative = tenant overpaid (credit for next invoice)."""
        return self.total_amount - float(self.amount_paid)