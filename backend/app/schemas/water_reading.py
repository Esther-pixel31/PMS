import uuid
from datetime import date
from pydantic import BaseModel
from app.schemas.base import ReadSchema


class WaterReadingCreate(BaseModel):
    unit_id: uuid.UUID
    reading_date: date
    current_reading: float
    rate_per_unit: float
    previous_reading: float | None = None
    # Only used for a unit's FIRST reading ever (no history yet).
    # From the second reading onward, this is ignored - the system uses
    # the last recorded current_reading as the new previous_reading automatically.


class WaterReadingUpdate(BaseModel):
    current_reading: float | None = None
    rate_per_unit: float | None = None


class WaterReadingRead(ReadSchema):
    unit_id: uuid.UUID
    reading_date: date
    previous_reading: float
    current_reading: float
    rate_per_unit: float
    consumption: float
    amount: float