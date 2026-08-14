import uuid
from datetime import date
from pydantic import BaseModel
from app.schemas.base import ReadSchema


class PlatformPaymentCreate(BaseModel):
    organization_id: uuid.UUID
    amount: float
    payment_date: date
    plan: str
    method: str | None = None
    reference: str | None = None


class PlatformPaymentRead(ReadSchema):
    organization_id: uuid.UUID
    organization_name: str
    amount: float
    payment_date: date
    plan: str
    method: str | None
    reference: str | None