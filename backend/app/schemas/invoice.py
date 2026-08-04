import uuid
from datetime import date
from pydantic import BaseModel
from app.schemas.base import ReadSchema
from app.models.invoice import InvoiceStatus


class InvoiceCreate(BaseModel):
    lease_id: uuid.UUID
    billing_period_start: date
    billing_period_end: date
    due_date: date
    rent_amount: float | None = None
    garbage_amount: float | None = None
    water_reading_id: uuid.UUID | None = None
    water_amount: float = 0
    other_charges: float = 0


class InvoiceUpdate(BaseModel):
    due_date: date | None = None
    rent_amount: float | None = None
    garbage_amount: float | None = None
    water_amount: float | None = None
    other_charges: float | None = None
    status: InvoiceStatus | None = None


class InvoiceRead(ReadSchema):
    lease_id: uuid.UUID
    billing_period_start: date
    billing_period_end: date
    due_date: date
    rent_amount: float
    garbage_amount: float
    water_amount: float
    other_charges: float
    carried_balance: float
    amount_paid: float
    status: InvoiceStatus
    total_amount: float
    balance: float