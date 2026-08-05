import uuid
from datetime import date
from pydantic import BaseModel
from app.schemas.base import ReadSchema
from app.models.lease import LeaseStatus


class LeaseBase(BaseModel):
    unit_id: uuid.UUID
    tenant_id: uuid.UUID
    start_date: date
    end_date: date | None = None
    deposit_amount: float | None = None
    status: LeaseStatus = LeaseStatus.active


class LeaseCreate(LeaseBase):
    pass


class LeaseEnd(BaseModel):
    """Used when a tenant moves out - closes the lease without deleting anything."""
    end_date: date
    status: LeaseStatus = LeaseStatus.ended

class LeaseUpdate(BaseModel):
    start_date: date | None = None
    end_date: date | None = None
    deposit_amount: float | None = None
    status: LeaseStatus | None = None

class LeaseRead(LeaseBase, ReadSchema):
    pass