import uuid
from datetime import date
from pydantic import BaseModel, model_validator
from app.schemas.base import ReadSchema
from app.models.lease import LeaseStatus, DepositBillingStatus, DepositCustodyStatus, LeaseOrigin


class LeaseBase(BaseModel):
    unit_id: uuid.UUID
    tenant_id: uuid.UUID
    start_date: date
    end_date: date | None = None
    deposit_amount: float | None = None
    deposit_held_amount: float = 0
    opening_balance: float = 0
    lease_origin: LeaseOrigin = LeaseOrigin.new_tenancy
    billing_start_date: date | None = None
    status: LeaseStatus = LeaseStatus.active

    @model_validator(mode="after")
    def _require_billing_start_for_migrated(self):
        if self.lease_origin == LeaseOrigin.migrated_existing and self.billing_start_date is None:
            raise ValueError("billing_start_date is required when lease_origin is migrated_existing")
        return self


class LeaseCreate(LeaseBase):
    pass


class LeaseEnd(BaseModel):
    end_date: date
    status: LeaseStatus = LeaseStatus.ended


class LeaseUpdate(BaseModel):
    start_date: date | None = None
    end_date: date | None = None
    deposit_amount: float | None = None
    deposit_held_amount: float | None = None
    billing_start_date: date | None = None
    status: LeaseStatus | None = None


class LeaseRead(LeaseBase, ReadSchema):
    notice_given_date: date | None = None
    planned_move_out_date: date | None = None
    deposit_billing_status: DepositBillingStatus
    deposit_custody_status: DepositCustodyStatus
    deposit_returned_amount: float | None = None
    inspection_notes: str | None = None
    deposit_outstanding: float


class GiveNoticeRequest(BaseModel):
    planned_move_out_date: date


class MoveOutRequest(BaseModel):
    end_date: date
    deposit_custody_status: DepositCustodyStatus
    deposit_returned_amount: float | None = None
    inspection_notes: str | None = None


class RenewLeaseRequest(BaseModel):
    new_end_date: date


class BillOutstandingDepositRequest(BaseModel):
    """Explicit landlord action - the only way a migrated tenant's outstanding
    deposit ever gets added to an invoice. Never triggered automatically."""
    pass