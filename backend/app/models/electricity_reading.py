from sqlalchemy import Column, ForeignKey, Date, Numeric
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin


class ElectricityReading(Base, UUIDPkMixin, TimestampMixin):
    __tablename__ = "electricity_readings"

    unit_id = Column(UUID(as_uuid=True), ForeignKey("units.id"), nullable=False, index=True)
    reading_date = Column(Date, nullable=False)
    previous_reading = Column(Numeric(10, 2), nullable=False)
    current_reading = Column(Numeric(10, 2), nullable=False)
    rate_per_unit = Column(Numeric(10, 2), nullable=False)

    unit = relationship("Unit", back_populates="electricity_readings")

    @property
    def consumption(self):
        return self.current_reading - self.previous_reading

    @property
    def amount(self):
        return self.consumption * self.rate_per_unit