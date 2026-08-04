import uuid
from pydantic import BaseModel
from app.schemas.base import ReadSchema
from app.models.unit import UnitStatus


class UnitBase(BaseModel):
    house_number: str
    rent: float
    status: UnitStatus = UnitStatus.vacant


class UnitCreate(UnitBase):
    property_id: uuid.UUID


class UnitUpdate(BaseModel):
    house_number: str | None = None
    rent: float | None = None
    status: UnitStatus | None = None


class UnitRead(UnitCreate, ReadSchema):
    pass


class UnitReadDetailed(UnitRead):
    """Same as UnitRead but with the parent property's name - for list views."""
    property_name: str