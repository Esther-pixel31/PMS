import uuid
from datetime import date
from pydantic import BaseModel
from app.schemas.base import ReadSchema
from app.models.payment import PaymentMethod


class PaymentCreate(BaseModel):
    invoice_id: uuid.UUID
    amount: float
    payment_date: date
    method: PaymentMethod
    reference: str | None = None  # confirmation code


class PaymentUpdate(BaseModel):
    amount: float | None = None
    payment_date: date | None = None
    method: PaymentMethod | None = None
    reference: str | None = None


class PaymentRead(ReadSchema):
    invoice_id: uuid.UUID
    lease_id: uuid.UUID
    amount: float
    payment_date: date
    method: PaymentMethod
    reference: str | None


class PaymentReadDetailed(PaymentRead):
    """Same as PaymentRead but with tenant/house/property context - for list views."""
    tenant_name: str
    house_number: str
    property_name: str


class InvoiceForPaymentDropdown(BaseModel):
    """What the invoice-number dropdown needs: enough to identify it and show the tenant."""
    id: uuid.UUID
    invoice_number: str
    tenant_name: str
    house_number: str
    total_amount: float
    amount_paid: float
    balance: float