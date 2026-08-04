from fastapi import APIRouter, HTTPException

from app.core.database import DbSession, save
from app.models.organization import Organization
from app.schemas.organization import OrganizationUpdate, OrganizationRead
from app.routers.properties import PLACEHOLDER_ORG_ID

router = APIRouter(prefix="/organization", tags=["organization"])


@router.get("/", response_model=OrganizationRead)
def get_organization(db: DbSession):
    org = db.query(Organization).filter(Organization.id == PLACEHOLDER_ORG_ID).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not set up yet")
    return org


@router.put("/", response_model=OrganizationRead)
def update_organization(payload: OrganizationUpdate, db: DbSession):
    org = db.query(Organization).filter(Organization.id == PLACEHOLDER_ORG_ID).first()
    if not org:
        org = Organization(id=PLACEHOLDER_ORG_ID, name=payload.name or "My Organization")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(org, field, value)

    return save(db, org)