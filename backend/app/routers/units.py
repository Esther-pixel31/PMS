import uuid
from fastapi import APIRouter, HTTPException, Query

from app.core.database import DbSession, save
from app.models.unit import Unit
from app.models.property import Property
from app.schemas.unit import UnitCreate, UnitUpdate, UnitRead, UnitReadDetailed

router = APIRouter(prefix="/units", tags=["units"])


@router.get("/", response_model=list[UnitRead])
def list_units(db: DbSession, property_id: uuid.UUID | None = Query(default=None)):
    query = db.query(Unit)
    if property_id:
        query = query.filter(Unit.property_id == property_id)
    return query.all()


@router.get("/detailed", response_model=list[UnitReadDetailed])
def list_units_detailed(db: DbSession, property_id: uuid.UUID | None = Query(default=None)):
    """For the dashboard table - includes the property name alongside each house number."""
    query = db.query(Unit).join(Property)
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


@router.post("/", response_model=UnitRead, status_code=201)
def create_unit(payload: UnitCreate, db: DbSession):
    prop = db.query(Property).filter(Property.id == payload.property_id).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    unit = Unit(**payload.model_dump())
    return save(db, unit)


@router.put("/{unit_id}", response_model=UnitRead)
def update_unit(unit_id: uuid.UUID, payload: UnitUpdate, db: DbSession):
    unit = db.query(Unit).filter(Unit.id == unit_id).first()
    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")

    # Only overwrite fields the user actually sent - matches the old PHP edit form,
    # which lets you update house name/rooms/status independently
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(unit, field, value)

    return save(db, unit)


@router.delete("/{unit_id}", status_code=204)
def delete_unit(unit_id: uuid.UUID, db: DbSession):
    unit = db.query(Unit).filter(Unit.id == unit_id).first()
    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")

    db.delete(unit)
    db.commit()