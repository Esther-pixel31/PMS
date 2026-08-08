import uuid
from datetime import date
from pydantic import BaseModel
from app.schemas.base import ReadSchema
from app.models.generated_report import ReportType


class GeneratedReportRead(ReadSchema):
    report_type: ReportType
    subject_id: uuid.UUID
    subject_name: str
    period_start: date
    period_end: date