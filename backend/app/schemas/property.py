import uuid
from pydantic import BaseModel
from app.schemas.base import ReadSchema


class PropertyBase(BaseModel):
    name: str
    number_of_rooms: int
    num_of_bedrooms: int
    location_id: uuid.UUID
    water_rate_per_unit: float = 130


class PropertyCreate(PropertyBase):
    pass


class PropertyUpdate(BaseModel):
    name: str | None = None
    number_of_rooms: int | None = None
    num_of_bedrooms: int | None = None
    location_id: uuid.UUID | None = None
    water_rate_per_unit: float = 130


class PropertyRead(PropertyBase, ReadSchema):
    organization_id: uuid.UUID