import uuid
from app.schemas.base import ReadSchema
from app.models.payment_allocation import ChargeType


class PaymentAllocationRead(ReadSchema):
    payment_id: uuid.UUID
    invoice_id: uuid.UUID
    charge_type: ChargeType
    amount: float