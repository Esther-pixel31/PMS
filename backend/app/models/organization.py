from sqlalchemy import Column, String, Numeric, Integer
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin


class Organization(Base, UUIDPkMixin, TimestampMixin):
    __tablename__ = "organizations"

    name = Column(String, nullable=False)
    address = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    email = Column(String, nullable=True)
    logo_url = Column(String, nullable=True)  # link to a hosted logo image, used on invoices
    tax_entity_type = Column(String, nullable=True)  # "individual" (7.5%) or "company" (30%)
    tax_rate_percent = Column(Numeric(5, 2), nullable=True)
    subscription_plan = Column(String, nullable=False, default="free")
    subscription_status = Column(String, nullable=False, default="trial")
    trial_invoice_count = Column(Integer, nullable=False, default=0)

    users = relationship("User", back_populates="organization")
    properties = relationship("Property", back_populates="organization")