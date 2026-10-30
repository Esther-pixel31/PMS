import uuid
from datetime import date
from pydantic import BaseModel, Field
from app.schemas.base import ReadSchema
from app.models.payment import PaymentMethod
from app.schemas.payment_allocation import PaymentAllocationRead


class PaymentCreate(BaseModel):
    invoice_id: uuid.UUID
    amount: float = Field(gt=0)
    payment_date: date
    method: PaymentMethod
    reference: str | None = None
    manual_allocation: dict[str, float] | None = None  # only used for a partial move-in payment


class PaymentUpdate(BaseModel):
    amount: float | None = Field(default=None, gt=0)
    payment_date: date | None = None
    method: PaymentMethod | None = None
    reference: str | None = None
    manual_allocation: dict[str, float] | None = None


class PaymentRead(ReadSchema):
    invoice_id: uuid.UUID
    lease_id: uuid.UUID
    amount: float
    payment_date: date
    method: PaymentMethod
    reference: str | None


class PaymentReadDetailed(PaymentRead):
    tenant_name: str
    house_number: str
    property_name: str
    allocations: list[PaymentAllocationRead] = Field(default_factory=list)


class InvoiceForPaymentDropdown(BaseModel):
    id: uuid.UUID
    invoice_number: str
    tenant_name: str
    house_number: str
    rent_amount: float
    deposit_amount: float
    total_amount: float
    amount_paid: float
    balance: float