import uuid
from pydantic import BaseModel
from app.schemas.base import ReadSchema
from app.models.support_ticket import TicketStatus, TicketPriority


class TicketCreate(BaseModel):
    subject: str
    description: str
    priority: TicketPriority = TicketPriority.medium


class TicketUpdate(BaseModel):
    status: TicketStatus | None = None
    priority: TicketPriority | None = None


class ReplyCreate(BaseModel):
    message: str


class ReplyRead(ReadSchema):
    author_email: str
    is_admin_reply: bool
    message: str


class TicketRead(ReadSchema):
    organization_id: uuid.UUID
    submitted_by_email: str
    subject: str
    description: str
    status: TicketStatus
    priority: TicketPriority


class TicketWithReplies(TicketRead):
    organization_name: str
    replies: list[ReplyRead]


class AdminTicketSummary(TicketRead):
    organization_name: str
    reply_count: int