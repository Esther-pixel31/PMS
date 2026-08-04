from sqlalchemy import Column, String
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

    users = relationship("User", back_populates="organization")
    properties = relationship("Property", back_populates="organization")