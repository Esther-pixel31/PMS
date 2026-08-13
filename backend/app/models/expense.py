from sqlalchemy import Column, String, Date, Numeric, ForeignKey
from sqlalchemy.dialects.postgresql import UUID

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin, OrgScopedMixin


class Expense(Base, UUIDPkMixin, TimestampMixin, OrgScopedMixin):
    __tablename__ = "expenses"

    property_id = Column(UUID(as_uuid=True), ForeignKey("properties.id"), nullable=False, index=True)
    expense_date = Column(Date, nullable=False)
    category = Column(String, nullable=False)  # e.g. "Repairs", "Maintenance", "Utilities", "Other"
    amount = Column(Numeric(12, 2), nullable=False)
    description = Column(String, nullable=True)