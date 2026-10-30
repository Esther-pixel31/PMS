import os
import uuid
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse

from app.core.database import DbSession, save
from app.core.current_org import CurrentOrg
from app.models.lease import Lease
from app.models.unit import Unit
from app.models.property import Property
from app.models.lease_document import LeaseDocument
from app.core.document_storage import save_document, delete_document
from app.schemas.lease_document import LeaseDocumentRead

router = APIRouter(prefix="/leases", tags=["lease-documents"])


def _get_org_lease(lease_id: uuid.UUID, db: DbSession, org_id: uuid.UUID) -> Lease:
    lease = (
        db.query(Lease)
        .join(Unit, Lease.unit_id == Unit.id)
        .join(Property, Unit.property_id == Property.id)
        .filter(Lease.id == lease_id, Property.organization_id == org_id)
        .first()
    )
    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")
    return lease


@router.get("/{lease_id}/documents", response_model=list[LeaseDocumentRead])
def list_lease_documents(lease_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    _get_org_lease(lease_id, db, org.id)
    return db.query(LeaseDocument).filter(LeaseDocument.lease_id == lease_id).all()


@router.post("/{lease_id}/documents", response_model=LeaseDocumentRead, status_code=201)
async def upload_lease_document(
    lease_id: uuid.UUID, db: DbSession, org: CurrentOrg,
    file: UploadFile = File(...),
    document_type: str = Form(default="contract"),
):
    _get_org_lease(lease_id, db, org.id)

    MAX_SIZE = 10 * 1024 * 1024  # 10 MB
    file_bytes = await file.read(MAX_SIZE + 1)
    if len(file_bytes) > MAX_SIZE:
        raise HTTPException(status_code=400, detail="File too large - maximum 10 MB")

    # The browser-supplied content type can be faked, so check the file really is a PDF.
    if not file_bytes.startswith(b"%PDF-"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    file_path = save_document(file_bytes)
    file_name = os.path.basename(file.filename or "document.pdf")
    if not file_name.lower().endswith(".pdf"):
        file_name += ".pdf"

    doc = LeaseDocument(lease_id=lease_id, file_name=file_name, file_path=file_path, document_type=document_type)
    return save(db, doc)


@router.get("/{lease_id}/documents/{document_id}/download")
def download_lease_document(lease_id: uuid.UUID, document_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    _get_org_lease(lease_id, db, org.id)
    doc = db.query(LeaseDocument).filter(LeaseDocument.id == document_id, LeaseDocument.lease_id == lease_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return FileResponse(doc.file_path, filename=doc.file_name, media_type="application/pdf")


@router.delete("/{lease_id}/documents/{document_id}", status_code=204)
def delete_lease_document(lease_id: uuid.UUID, document_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    _get_org_lease(lease_id, db, org.id)
    doc = db.query(LeaseDocument).filter(LeaseDocument.id == document_id, LeaseDocument.lease_id == lease_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    delete_document(doc.file_path)
    db.delete(doc)
    db.commit()