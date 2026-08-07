import uuid
from datetime import date
from pydantic import BaseModel


class MonthlyBreakdown(BaseModel):
    month: str  # "2026-07"
    invoiced: float
    collected: float
    outstanding: float
    invoice_count: int


class PropertyReport(BaseModel):
    property_id: uuid.UUID
    property_name: str
    period_start: date
    period_end: date

    total_invoiced: float
    total_collected: float
    total_outstanding: float
    invoice_count: int
    occupied_units: int
    total_units: int

    monthly_breakdown: list[MonthlyBreakdown]


class TenantInvoiceLine(BaseModel):
    invoice_id: uuid.UUID
    invoice_number: str
    billing_period_start: date
    billing_period_end: date
    due_date: date
    total_amount: float
    amount_paid: float
    balance: float
    status: str


class TenantReport(BaseModel):
    tenant_id: uuid.UUID
    tenant_name: str
    property_name: str
    house_number: str
    period_start: date
    period_end: date

    total_invoiced: float
    total_collected: float
    total_outstanding: float

    invoices: list[TenantInvoiceLine]