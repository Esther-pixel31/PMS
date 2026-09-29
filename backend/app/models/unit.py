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


class PenaltyPeriod(str, enum.Enum):
    daily = "daily"
    weekly = "weekly"
    monthly = "monthly"


class Unit(Base, UUIDPkMixin, TimestampMixin):
    __tablename__ = "units"

    property_id = Column(UUID(as_uuid=True), ForeignKey("properties.id"), nullable=False, index=True)
    house_number = Column(String, nullable=False)
    rent = Column(Numeric(12, 2), nullable=False)
    deposit_amount = Column(Numeric(12, 2), nullable=False, default=0)
    garbage_fee = Column(Numeric(12, 2), nullable=False, default=0)

    # Late-payment penalty: an amount charged per period (daily/weekly/monthly).
    # Renamed from penalty_fee_per_day; 0 means this unit charges no penalty.
    penalty_fee = Column(Numeric(12, 2), nullable=False, default=0)
    penalty_period = Column(Enum(PenaltyPeriod), nullable=False, default=PenaltyPeriod.daily)
    penalty_grace_days = Column(Integer, nullable=False, default=0)

    unit_type = Column(Enum(UnitType), nullable=True)

    # Optional recurring charges - electricity is handled via ElectricityReading
    # (metered, like water), not a flat fee here
    parking_fee = Column(Numeric(12, 2), nullable=False, default=0)
    security_fee = Column(Numeric(12, 2), nullable=False, default=0)
    internet_fee = Column(Numeric(12, 2), nullable=False, default=0)
    other_recurring_fee = Column(Numeric(12, 2), nullable=False, default=0)
    other_recurring_description = Column(String, nullable=True)

    status = Column(Enum(UnitStatus), default=UnitStatus.vacant, nullable=False)

    property = relationship("Property", back_populates="units")
    leases = relationship("Lease", back_populates="unit")
    water_readings = relationship("WaterReading", back_populates="unit")
    electricity_readings = relationship("ElectricityReading", back_populates="unit")