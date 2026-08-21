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
    water_reading_id: uuid.UUID | None = None
    other_charges: float = 0
    # No rent_amount, garbage_amount, or water_amount here - these are ALWAYS
    # derived server-side from the unit and water reading, never accepted
    # from the client.


class InvoiceUpdate(BaseModel):
    due_date: date | None = None
    other_charges: float | None = None
    status: InvoiceStatus | None = None
    # rent_amount / garbage_amount / water_amount intentionally NOT editable -
    # past invoices are a historical record of what was actually charged


class InvoiceRead(ReadSchema):
    lease_id: uuid.UUID
    invoice_number: str
    billing_period_start: date
    billing_period_end: date
    due_date: date
    rent_amount: float
    garbage_amount: float
    water_amount: float
    electricity_amount: float
    parking_amount: float
    security_amount: float
    internet_amount: float
    other_recurring_amount: float
    other_charges: float
    carried_balance: float
    amount_paid: float
    status: InvoiceStatus
    total_amount: float
    balance: float
    
class BulkInvoiceGenerate(BaseModel):
    property_id: uuid.UUID | None = None  # if omitted, generates for the whole organization
    billing_period_start: date
    billing_period_end: date
    due_date: date


class BulkInvoiceResult(BaseModel):
    created_count: int
    skipped_count: int
    created_invoice_numbers: list[str]


class BulkEmailResult(BaseModel):
    sent_count: int
    skipped_no_email: list[str]
    failed: list[str]