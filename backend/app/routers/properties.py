import uuid
from fastapi import APIRouter, HTTPException

from app.core.database import DbSession, save
from app.models.property import Property
from app.schemas.property import PropertyCreate, PropertyRead

router = APIRouter(prefix="/properties", tags=["properties"])

PLACEHOLDER_ORG_ID = uuid.UUID("00000000-0000-0000-0000-000000000000")


@router.get("/", response_model=list[PropertyRead])
def list_properties(db: DbSession):
    return db.query(Property).filter(Property.organization_id == PLACEHOLDER_ORG_ID).all()


@router.post("/", response_model=PropertyRead, status_code=201)
def create_property(payload: PropertyCreate, db: DbSession):
    prop = Property(**payload.model_dump(), organization_id=PLACEHOLDER_ORG_ID)
    return save(db, prop)


@router.get("/{property_id}", response_model=PropertyRead)
def get_property(property_id: uuid.UUID, db: DbSession):
    prop = db.query(Property).filter(
        Property.id == property_id,
        Property.organization_id == PLACEHOLDER_ORG_ID,
    ).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    return prop