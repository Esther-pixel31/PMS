import uuid
from datetime import date
from pydantic import BaseModel
from app.schemas.base import ReadSchema


class ElectricityReadingCreate(BaseModel):
    unit_id: uuid.UUID
    reading_date: date
    current_reading: float
    rate_per_unit: float
    previous_reading: float | None = None  # only required for the unit's first reading


class ElectricityReadingUpdate(BaseModel):
    current_reading: float | None = None
    rate_per_unit: float | None = None


class ElectricityReadingRead(ReadSchema):
    unit_id: uuid.UUID
    reading_date: date
    previous_reading: float
    current_reading: float
    rate_per_unit: float
    consumption: float
    amount: float