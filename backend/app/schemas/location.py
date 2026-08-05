import uuid
from pydantic import BaseModel
from app.schemas.base import ReadSchema


class LocationCreate(BaseModel):
    location_name: str


class LocationUpdate(BaseModel):
    location_name: str | None = None


class LocationRead(ReadSchema):
    location_name: str