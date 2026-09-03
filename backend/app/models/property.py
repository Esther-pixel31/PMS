from sqlalchemy import Column, String, ForeignKey, Numeric, Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin, OrgScopedMixin


class Property(Base, UUIDPkMixin, TimestampMixin, OrgScopedMixin):
    __tablename__ = "properties"

    location_id = Column(UUID(as_uuid=True), ForeignKey("locations.id"), nullable=False, index=True)

    name = Column(String, nullable=False)
    number_of_rooms = Column(Integer, nullable=False)
    num_of_bedrooms = Column(Integer, nullable=False)

    water_rate_per_unit = Column(Numeric(10, 2), nullable=False, default=130)

    organization = relationship("Organization", back_populates="properties")
    location = relationship("Location", back_populates="properties")
    units = relationship("Unit", back_populates="property", cascade="all, delete-orphan")