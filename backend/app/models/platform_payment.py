from sqlalchemy import Column, String, Date, Numeric, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin


class PlatformPayment(Base, UUIDPkMixin, TimestampMixin):
    __tablename__ = "platform_payments"

    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id"), nullable=False, index=True)
    amount = Column(Numeric(12, 2), nullable=False)
    payment_date = Column(Date, nullable=False)
    plan = Column(String, nullable=False)
    method = Column(String, nullable=True)
    reference = Column(String, nullable=True)

    organization = relationship("Organization")