from pydantic import BaseModel
from app.schemas.base import ReadSchema
import uuid


class PropertyBase(BaseModel):
    name: str
    number_of_rooms: int
    num_of_bedrooms: int
    garbage_fee: float
    location_id: uuid.UUID


class PropertyCreate(PropertyBase):
    pass


class PropertyRead(PropertyBase, ReadSchema):
    organization_id: uuid.UUID