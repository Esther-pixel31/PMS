import uuid
from pydantic import BaseModel
from app.schemas.base import ReadSchema


class PropertyBase(BaseModel):
    name: str
    number_of_rooms: int
    location_id: uuid.UUID
    water_rate_per_unit: float = 130

    uses_water: bool = False
    uses_garbage: bool = False
    uses_electricity: bool = False
    uses_parking: bool = False
    uses_security: bool = False
    uses_internet: bool = False
    uses_other_recurring: bool = False


class PropertyCreate(PropertyBase):
    pass


class PropertyUpdate(BaseModel):
    name: str | None = None
    number_of_rooms: int | None = None
    location_id: uuid.UUID | None = None
    water_rate_per_unit: float | None = None

    uses_water: bool | None = None
    uses_garbage: bool | None = None
    uses_electricity: bool | None = None
    uses_parking: bool | None = None
    uses_security: bool | None = None
    uses_internet: bool | None = None
    uses_other_recurring: bool | None = None


class PropertyRead(PropertyBase, ReadSchema):
    organization_id: uuid.UUID


class DisabledServiceImpact(BaseModel):
    """Returned when an update would disable a service that's currently
    charged on one or more units - lets the frontend show a confirmation
    before anything is actually changed."""
    service: str
    affected_unit_count: int
    unit_house_numbers: list[str]


class PropertyUpdateResult(BaseModel):
    property: PropertyRead
    pending_disables: list[DisabledServiceImpact] = []