import uuid
from app.schemas.base import ReadSchema


class LeaseDocumentRead(ReadSchema):
    lease_id: uuid.UUID
    file_name: str
    document_type: str | None