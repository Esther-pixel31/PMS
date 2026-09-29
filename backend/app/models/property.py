import uuid
from sqlalchemy import Column, String, Integer, Numeric, ForeignKey, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin


class Property(Base, UUIDPkMixin, TimestampMixin):
    __tablename__ = "properties"

    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id"), nullable=False, index=True)
    location_id = Column(UUID(as_uuid=True), ForeignKey("locations.id"), nullable=True, index=True)  # legacy, being phased out
    name = Column(String, nullable=False)
    number_of_rooms = Column(Integer, nullable=False)
    county = Column(String, nullable=True)  # nullable only so existing rows can be backfilled
    water_rate_per_unit = Column(Numeric(10, 1), nullable=False, default=130)

    uses_water = Column(Boolean, nullable=False, default=False)
    uses_garbage = Column(Boolean, nullable=False, default=False)
    uses_electricity = Column(Boolean, nullable=False, default=False)
    uses_parking = Column(Boolean, nullable=False, default=False)
    uses_security = Column(Boolean, nullable=False, default=False)
    uses_internet = Column(Boolean, nullable=False, default=False)
    uses_other_recurring = Column(Boolean, nullable=False, default=False)

    organization = relationship("Organization")
    location = relationship("Location")
    units = relationship("Unit", back_populates="property")