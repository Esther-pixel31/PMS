import uuid
from fastapi import APIRouter, HTTPException

from app.core.database import DbSession, save
from app.models.organization import Organization
from app.models.property import Property
from app.schemas.organization import OrganizationCreate, OrganizationUpdate, OrganizationRead

router = APIRouter(prefix="/organizations", tags=["organizations"])


@router.get("/", response_model=list[OrganizationRead])
def list_organizations(db: DbSession):
    return db.query(Organization).all()


@router.get("/{organization_id}", response_model=OrganizationRead)
def get_organization(organization_id: uuid.UUID, db: DbSession):
    org = db.query(Organization).filter(Organization.id == organization_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    return org


@router.post("/", response_model=OrganizationRead, status_code=201)
def create_organization(payload: OrganizationCreate, db: DbSession):
    org = Organization(**payload.model_dump())
    return save(db, org)


@router.put("/{organization_id}", response_model=OrganizationRead)
def update_organization(organization_id: uuid.UUID, payload: OrganizationUpdate, db: DbSession):
    org = db.query(Organization).filter(Organization.id == organization_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(org, field, value)

    return save(db, org)


@router.delete("/{organization_id}", status_code=204)
def delete_organization(organization_id: uuid.UUID, db: DbSession):
    org = db.query(Organization).filter(Organization.id == organization_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")

    has_properties = db.query(Property).filter(Property.organization_id == organization_id).first()
    if has_properties:
        raise HTTPException(status_code=409, detail="Organization has properties assigned - remove them first")

    db.delete(org)
    db.commit()