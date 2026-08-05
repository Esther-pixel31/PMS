import uuid
from fastapi import APIRouter, HTTPException

from app.core.database import DbSession, save
from app.core.current_org import CurrentOrg
from app.models.location import Location
from app.models.property import Property
from app.schemas.location import LocationCreate, LocationUpdate, LocationRead

router = APIRouter(prefix="/locations", tags=["locations"])


@router.get("/", response_model=list[LocationRead])
def list_locations(db: DbSession, org: CurrentOrg):
    return (
        db.query(Location)
        .filter(Location.organization_id == org.id)
        .order_by(Location.location_name)
        .all()
    )


@router.get("/{location_id}", response_model=LocationRead)
def get_location(location_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    location = db.query(Location).filter(
        Location.id == location_id,
        Location.organization_id == org.id,
    ).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    return location


@router.post("/", response_model=LocationRead, status_code=201)
def create_location(payload: LocationCreate, db: DbSession, org: CurrentOrg):
    name = payload.location_name.strip()

    duplicate = db.query(Location).filter(
        Location.organization_id == org.id,
        Location.location_name == name,
    ).first()
    if duplicate:
        raise HTTPException(status_code=409, detail="Location already exists")

    location = Location(location_name=name, organization_id=org.id)
    return save(db, location)


@router.put("/{location_id}", response_model=LocationRead)
def update_location(location_id: uuid.UUID, payload: LocationUpdate, db: DbSession, org: CurrentOrg):
    location = db.query(Location).filter(
        Location.id == location_id,
        Location.organization_id == org.id,
    ).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        new_value = value.strip() if isinstance(value, str) else value
        if field == "location_name":
            duplicate = db.query(Location).filter(
                Location.organization_id == org.id,
                Location.location_name == new_value,
                Location.id != location_id,
            ).first()
            if duplicate:
                raise HTTPException(status_code=409, detail="Location name already exists")
        setattr(location, field, new_value)

    return save(db, location)


@router.delete("/{location_id}", status_code=204)
def delete_location(location_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    location = db.query(Location).filter(
        Location.id == location_id,
        Location.organization_id == org.id,
    ).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")

    has_properties = db.query(Property).filter(Property.location_id == location_id).first()
    if has_properties:
        raise HTTPException(status_code=409, detail="Location has properties assigned - reassign or delete them first")

    db.delete(location)
    db.commit()