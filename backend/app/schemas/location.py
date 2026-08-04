from pydantic import BaseModel
from app.schemas.base import ReadSchema


class LocationCreate(BaseModel):
    location_name: str


class LocationRead(LocationCreate, ReadSchema):
    pass