import enum
from sqlalchemy import Column, String, ForeignKey, Enum, Numeric
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin


class UnitStatus(str, enum.Enum):
    vacant = "vacant"
    occupied = "occupied"
    under_maintenance = "under_maintenance"


class Unit(Base, UUIDPkMixin, TimestampMixin):
    __tablename__ = "units"

    property_id = Column(UUID(as_uuid=True), ForeignKey("properties.id"), nullable=False, index=True)
    house_number = Column(String, nullable=False)
    rent = Column(Numeric(12, 2), nullable=False)
    deposit_amount = Column(Numeric(12, 2), nullable=False, default=0)
    garbage_fee = Column(Numeric(12, 2), nullable=False, default=0)
    status = Column(Enum(UnitStatus), default=UnitStatus.vacant, nullable=False)

    property = relationship("Property", back_populates="units")
    leases = relationship("Lease", back_populates="unit")
    water_readings = relationship("WaterReading", back_populates="unit")