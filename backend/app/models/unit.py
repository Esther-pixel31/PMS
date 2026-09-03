import enum
from sqlalchemy import Column, String, ForeignKey, Enum, Numeric, Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin


class UnitStatus(str, enum.Enum):
    vacant = "vacant"
    occupied = "occupied"
    under_maintenance = "under_maintenance"

class UnitType(str, enum.Enum):
    bedsitter = "bedsitter"
    studio = "studio"
    one_bedroom = "one_bedroom"
    two_bedroom = "two_bedroom"
    three_bedroom = "three_bedroom"
    four_plus_bedroom = "four_plus_bedroom"

class Unit(Base, UUIDPkMixin, TimestampMixin):
    __tablename__ = "units"

    property_id = Column(UUID(as_uuid=True), ForeignKey("properties.id"), nullable=False, index=True)
    house_number = Column(String, nullable=False)
    rent = Column(Numeric(12, 2), nullable=False)
    deposit_amount = Column(Numeric(12, 2), nullable=False, default=0)
    garbage_fee = Column(Numeric(12, 2), nullable=False, default=0)
    penalty_fee_per_day = Column(Numeric(12, 2), nullable=False, default=0)
    unit_type = Column(Enum(UnitType), nullable=True)

    # Optional recurring charges - electricity is handled via ElectricityReading
    # (metered, like water), not a flat fee here
    parking_fee = Column(Numeric(12, 2), nullable=False, default=0)
    security_fee = Column(Numeric(12, 2), nullable=False, default=0)
    internet_fee = Column(Numeric(12, 2), nullable=False, default=0)
    other_recurring_fee = Column(Numeric(12, 2), nullable=False, default=0)
    other_recurring_description = Column(String, nullable=True)
    penalty_grace_days = Column(Integer, nullable=False, default=0)

    status = Column(Enum(UnitStatus), default=UnitStatus.vacant, nullable=False)

    property = relationship("Property", back_populates="units")
    leases = relationship("Lease", back_populates="unit")
    water_readings = relationship("WaterReading", back_populates="unit")
    electricity_readings = relationship("ElectricityReading", back_populates="unit")