from sqlalchemy import Column, String, Boolean, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin


class Notification(Base, UUIDPkMixin, TimestampMixin):
    __tablename__ = "notifications"

    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id"), nullable=False, index=True)
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    link = Column(String, nullable=True)  # e.g. "/invoices" - where clicking it takes you
    is_read = Column(Boolean, nullable=False, default=False)