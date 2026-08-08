import enum
from sqlalchemy import Column, String, Date, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin, OrgScopedMixin


class ReportType(str, enum.Enum):
    property = "property"
    tenant = "tenant"


class GeneratedReport(Base, UUIDPkMixin, TimestampMixin, OrgScopedMixin):
    __tablename__ = "generated_reports"

    report_type = Column(Enum(ReportType), nullable=False)
    subject_id = Column(UUID(as_uuid=True), nullable=False)  # the property_id or tenant_id it was generated for
    subject_name = Column(String, nullable=False)  # property name or tenant name, saved at generation time
    period_start = Column(Date, nullable=False)
    period_end = Column(Date, nullable=False)
    file_path = Column(String, nullable=False)  # where the actual PDF is stored on disk