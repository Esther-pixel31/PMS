from sqlalchemy import Column, String
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin, OrgScopedMixin


class Location(Base, UUIDPkMixin, TimestampMixin, OrgScopedMixin):
    __tablename__ = "locations"

    location_name = Column(String, nullable=False)

    properties = relationship("Property", back_populates="location")