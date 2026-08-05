import uuid
from fastapi import APIRouter, HTTPException

from app.core.database import DbSession, save
from app.core.current_org import CurrentOrg
from app.models.property import Property
from app.models.unit import Unit
from app.schemas.property import PropertyCreate, PropertyUpdate, PropertyRead

router = APIRouter(prefix="/properties", tags=["properties"])


@router.get("/", response_model=list[PropertyRead])
def list_properties(db: DbSession, org: CurrentOrg):
    return db.query(Property).filter(Property.organization_id == org.id).all()


@router.get("/{property_id}", response_model=PropertyRead)
def get_property(property_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    prop = db.query(Property).filter(
        Property.id == property_id,
        Property.organization_id == org.id,
    ).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    return prop


@router.post("/", response_model=PropertyRead, status_code=201)
def create_property(payload: PropertyCreate, db: DbSession, org: CurrentOrg):
    prop = Property(**payload.model_dump(), organization_id=org.id)
    return save(db, prop)


@router.put("/{property_id}", response_model=PropertyRead)
def update_property(property_id: uuid.UUID, payload: PropertyUpdate, db: DbSession, org: CurrentOrg):
    prop = db.query(Property).filter(
        Property.id == property_id,
        Property.organization_id == org.id,
    ).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(prop, field, value)

    return save(db, prop)


@router.delete("/{property_id}", status_code=204)
def delete_property(property_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    prop = db.query(Property).filter(
        Property.id == property_id,
        Property.organization_id == org.id,
    ).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    has_units = db.query(Unit).filter(Unit.property_id == property_id).first()
    if has_units:
        raise HTTPException(status_code=409, detail="Property has units assigned - remove them first")

    db.delete(prop)
    db.commit()