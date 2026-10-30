import uuid
from datetime import date
from pydantic import BaseModel, Field
from app.schemas.base import ReadSchema


class ExpenseCreate(BaseModel):
    property_id: uuid.UUID
    expense_date: date
    category: str
    amount: float = Field(gt=0)
    description: str | None = None


class ExpenseUpdate(BaseModel):
    expense_date: date | None = None
    category: str | None = None
    amount: float | None = Field(default=None, gt=0)
    description: str | None = None


class ExpenseRead(ReadSchema):
    property_id: uuid.UUID
    expense_date: date
    category: str
    amount: float
    description: str | None