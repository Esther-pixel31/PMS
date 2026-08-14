from sqlalchemy import Column, String, ForeignKey
from sqlalchemy.dialects.postgresql import UUID

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin


class MpesaTransaction(Base, UUIDPkMixin, TimestampMixin):
    __tablename__ = "mpesa_transactions"

    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id"), nullable=False, index=True)
    checkout_request_id = Column(String, unique=True, nullable=False, index=True)
    status = Column(String, nullable=False, default="pending")  # pending, completed, failed