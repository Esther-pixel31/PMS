from sqlalchemy import Column, String, ForeignKey
from sqlalchemy.dialects.postgresql import UUID

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin


class ActivityLog(Base, UUIDPkMixin, TimestampMixin):
    """Platform-wide audit trail - who did what, when. Written by _log_activity()
    calls sprinkled into key actions (org created, suspended, payment recorded, etc.)"""
    __tablename__ = "activity_logs"

    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id"), nullable=True, index=True)
    actor_email = Column(String, nullable=True)  # who performed the action (may be null for system events)
    action = Column(String, nullable=False)       # e.g. "company_suspended", "payment_recorded"
    description = Column(String, nullable=False)  # human-readable summary