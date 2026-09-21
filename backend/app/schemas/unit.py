import uuid
from pydantic import BaseModel
from app.schemas.base import ReadSchema
from app.models.unit import UnitStatus, UnitType


class UnitBase(BaseModel):
    house_number: str
    rent: float
    garbage_fee: float = 0
    deposit_amount: float = 0
    penalty_fee_per_day: float = 0
    penalty_grace_days: int = 0
    parking_fee: float = 0
    security_fee: float = 0
    internet_fee: float = 0
    other_recurring_fee: float = 0
    other_recurring_description: str | None = None
    unit_type: UnitType | None = None
    status: UnitStatus = UnitStatus.vacant


class UnitCreate(UnitBase):
    property_id: uuid.UUID


class UnitUpdate(BaseModel):
    house_number: str | None = None
    rent: float | None = None
    garbage_fee: float | None = None
    deposit_amount: float | None = None
    penalty_fee_per_day: float | None = None
    penalty_grace_days: int | None = None
    parking_fee: float | None = None
    security_fee: float | None = None
    internet_fee: float | None = None
    other_recurring_fee: float | None = None
    other_recurring_description: str | None = None
    unit_type: UnitType | None = None
    


class UnitRead(UnitCreate, ReadSchema):
    pass


class UnitReadDetailed(UnitRead):
    """Same as UnitRead but with the parent property's name - for list views."""
    property_name: str

class UnitBulkItem(UnitBase):
    """One unit in a bulk unit creation request."""
    house_number: str


class UnitBulkCreate(BaseModel):
    property_id: uuid.UUID
    units: list[UnitBulkItem]
    