import enum
from sqlalchemy import Column, String, Text, ForeignKey, Enum, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin


class TicketStatus(str, enum.Enum):
    open = "open"
    in_progress = "in_progress"
    resolved = "resolved"
    closed = "closed"


class TicketPriority(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"


class SupportTicket(Base, UUIDPkMixin, TimestampMixin):
    __tablename__ = "support_tickets"

    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id"), nullable=False, index=True)
    submitted_by_email = Column(String, nullable=False)
    subject = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    status = Column(Enum(TicketStatus), default=TicketStatus.open, nullable=False)
    priority = Column(Enum(TicketPriority), default=TicketPriority.medium, nullable=False)

    organization = relationship("Organization")
    replies = relationship("SupportTicketReply", back_populates="ticket", cascade="all, delete-orphan")


class SupportTicketReply(Base, UUIDPkMixin, TimestampMixin):
    __tablename__ = "support_ticket_replies"

    ticket_id = Column(UUID(as_uuid=True), ForeignKey("support_tickets.id"), nullable=False, index=True)
    author_email = Column(String, nullable=False)
    is_admin_reply = Column(Boolean, nullable=False, default=False)  # "true"/"false" - simple flag
    message = Column(Text, nullable=False)

    ticket = relationship("SupportTicket", back_populates="replies")