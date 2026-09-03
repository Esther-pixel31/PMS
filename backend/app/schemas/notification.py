from datetime import datetime
from pydantic import BaseModel
import uuid


class NotificationRead(BaseModel):
    model_config = {"from_attributes": True}
    id: uuid.UUID
    title: str
    message: str
    link: str | None
    is_read: bool
    created_at: datetime


class UnreadCount(BaseModel):
    count: int