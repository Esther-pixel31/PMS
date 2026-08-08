import uuid
from pydantic import BaseModel


class BillingPreview(BaseModel):
    lease_id: uuid.UUID
    unit_id: uuid.UUID
    house_number: str
    property_name: str

    rent_amount: float
    garbage_amount: float

    water_reading_id: uuid.UUID | None
    water_amount: float
    water_previous_reading: float | None
    water_current_reading: float | None
    water_units_consumed: float | None

    carried_balance: float
    total_amount: float