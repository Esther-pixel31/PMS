import uuid
from datetime import date
from pydantic import BaseModel
from app.schemas.base import ReadSchema
from app.models.lease import LeaseStatus
from app.models.lease import DepositStatus

class LeaseBase(BaseModel):
    unit_id: uuid.UUID
    tenant_id: uuid.UUID
    start_date: date
    end_date: date | None = None
    deposit_amount: float | None = None
    opening_balance: float = 0 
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
    notice_given_date: date | None = None
    planned_move_out_date: date | None = None
    deposit_status: DepositStatus
    deposit_returned_amount: float | None = None
    inspection_notes: str | None = None


class GiveNoticeRequest(BaseModel):
    planned_move_out_date: date


class MoveOutRequest(BaseModel):
    """Filled in once the tenant has actually left and the unit's been inspected."""
    end_date: date
    deposit_status: DepositStatus
    deposit_returned_amount: float | None = None  # required unless deposit_status is 'withheld'
    inspection_notes: str | None = None  # required if withholding or partially returning


class RenewLeaseRequest(BaseModel):
    """For fixed-term leases only - extends the end_date. Landlords who don't
    use fixed contracts (end_date stays null) never need this."""
    new_end_date: date