import uuid
from fastapi import APIRouter, HTTPException, Query

from app.core.database import DbSession, save
from app.core.current_org import CurrentOrg
from app.models.unit import Unit
from app.models.property import Property
from app.schemas.unit import UnitCreate, UnitUpdate, UnitRead, UnitReadDetailed
from app.models.lease import Lease

router = APIRouter(prefix="/units", tags=["units"])


@router.get("/", response_model=list[UnitRead])
def list_units(db: DbSession, org: CurrentOrg, property_id: uuid.UUID | None = Query(default=None)):
    query = db.query(Unit).join(Property).filter(Property.organization_id == org.id)
    if property_id:
        query = query.filter(Unit.property_id == property_id)
    return query.all()


@router.get("/detailed", response_model=list[UnitReadDetailed])
def list_units_detailed(db: DbSession, org: CurrentOrg, property_id: uuid.UUID | None = Query(default=None)):
    """For the dashboard table - includes the property name alongside each house number."""
    query = db.query(Unit).join(Property).filter(Property.organization_id == org.id)
    if property_id:
        query = query.filter(Unit.property_id == property_id)

    units = query.all()
    return [
        UnitReadDetailed(
            **UnitRead.model_validate(unit).model_dump(),
            property_name=unit.property.name,
        )
        for unit in units
    ]


@router.get("/{unit_id}", response_model=UnitRead)
def get_unit(unit_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    unit = (
        db.query(Unit)
        .join(Property)
        .filter(Unit.id == unit_id, Property.organization_id == org.id)
        .first()
    )
    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")
    return unit


@router.post("/", response_model=UnitRead, status_code=201)
def create_unit(payload: UnitCreate, db: DbSession, org: CurrentOrg):
    prop = db.query(Property).filter(
        Property.id == payload.property_id,
        Property.organization_id == org.id,
    ).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    unit = Unit(**payload.model_dump())
    return save(db, unit)


@router.put("/{unit_id}", response_model=UnitRead)
def update_unit(unit_id: uuid.UUID, payload: UnitUpdate, db: DbSession, org: CurrentOrg):
    unit = (
        db.query(Unit)
        .join(Property)
        .filter(Unit.id == unit_id, Property.organization_id == org.id)
        .first()
    )
    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")

    # Only overwrite fields the user actually sent
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(unit, field, value)

    return save(db, unit)


@router.delete("/{unit_id}", status_code=204)
def delete_unit(unit_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    unit = db.query(Unit).join(Property).filter(
        Unit.id == unit_id, Property.organization_id == org.id
    ).first()
    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")

    has_any_lease = db.query(Lease).filter(Lease.unit_id == unit_id).first()
    if has_any_lease:
        raise HTTPException(
            status_code=409,
            detail="This unit has lease history and can't be deleted - this preserves your billing records.",
        )

    db.delete(unit)
    db.commit()