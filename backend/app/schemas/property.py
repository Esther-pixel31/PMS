import uuid
from pydantic import BaseModel, field_validator
from app.schemas.base import ReadSchema
from app.core.kenya_counties import COUNTIES


def _check_county(v: str | None) -> str | None:
    if v is not None and v not in COUNTIES:
        raise ValueError("Select a valid Kenyan county")
    return v


def _one_decimal(v: float | None) -> float | None:
    return None if v is None else round(v, 1)


class PropertyBase(BaseModel):
    name: str
    number_of_rooms: int
    water_rate_per_unit: float = 130

    uses_water: bool = False
    uses_garbage: bool = False
    uses_electricity: bool = False
    uses_parking: bool = False
    uses_security: bool = False
    uses_internet: bool = False
    uses_other_recurring: bool = False


class PropertyCreate(PropertyBase):
    county: str

    @field_validator("county")
    @classmethod
    def _county_ok(cls, v):
        return _check_county(v)

    @field_validator("water_rate_per_unit")
    @classmethod
    def _rate_ok(cls, v):
        return _one_decimal(v)


class PropertyUpdate(BaseModel):
    name: str | None = None
    number_of_rooms: int | None = None
    county: str | None = None
    water_rate_per_unit: float | None = None

    uses_water: bool | None = None
    uses_garbage: bool | None = None
    uses_electricity: bool | None = None
    uses_parking: bool | None = None
    uses_security: bool | None = None
    uses_internet: bool | None = None
    uses_other_recurring: bool | None = None

    @field_validator("county")
    @classmethod
    def _county_ok(cls, v):
        return _check_county(v)

    @field_validator("water_rate_per_unit")
    @classmethod
    def _rate_ok(cls, v):
        return _one_decimal(v)


class PropertyRead(PropertyBase, ReadSchema):
    organization_id: uuid.UUID
    county: str | None = None          # existing rows may be empty until edited
    location_id: uuid.UUID | None = None  # legacy, kept so old data still serializes


class DisabledServiceImpact(BaseModel):
    service: str
    affected_unit_count: int
    unit_house_numbers: list[str]


class PropertyUpdateResult(BaseModel):
    property: PropertyRead
    pending_disables: list[DisabledServiceImpact] = []