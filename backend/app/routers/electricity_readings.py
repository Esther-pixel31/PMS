import uuid
from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import extract

from app.core.database import DbSession, save
from app.core.current_org import CurrentOrg
from app.models.electricity_reading import ElectricityReading
from app.models.unit import Unit
from app.models.property import Property
from app.models.invoice import Invoice
from app.schemas.electricity_reading import ElectricityReadingCreate, ElectricityReadingUpdate, ElectricityReadingRead

router = APIRouter(prefix="/electricity-readings", tags=["electricity-readings"])


@router.get("/", response_model=list[ElectricityReadingRead])
def list_electricity_readings(db: DbSession, org: CurrentOrg, unit_id: uuid.UUID | None = Query(default=None)):
    query = (
        db.query(ElectricityReading)
        .join(Unit, ElectricityReading.unit_id == Unit.id)
        .join(Property, Unit.property_id == Property.id)
        .filter(Property.organization_id == org.id)
    )
    if unit_id:
        query = query.filter(ElectricityReading.unit_id == unit_id)
    return query.order_by(ElectricityReading.reading_date.desc()).all()


@router.get("/{reading_id}", response_model=ElectricityReadingRead)
def get_electricity_reading(reading_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    reading = (
        db.query(ElectricityReading)
        .join(Unit, ElectricityReading.unit_id == Unit.id)
        .join(Property, Unit.property_id == Property.id)
        .filter(ElectricityReading.id == reading_id, Property.organization_id == org.id)
        .first()
    )
    if not reading:
        raise HTTPException(status_code=404, detail="Electricity reading not found")
    return reading


@router.post("/", response_model=ElectricityReadingRead, status_code=201)
def create_electricity_reading(payload: ElectricityReadingCreate, db: DbSession, org: CurrentOrg):
    unit = db.query(Unit).join(Property).filter(
        Unit.id == payload.unit_id, Property.organization_id == org.id
    ).first()
    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")

    duplicate = (
        db.query(ElectricityReading)
        .filter(
            ElectricityReading.unit_id == payload.unit_id,
            extract("month", ElectricityReading.reading_date) == payload.reading_date.month,
            extract("year", ElectricityReading.reading_date) == payload.reading_date.year,
        )
        .first()
    )
    if duplicate:
        raise HTTPException(status_code=409, detail="An electricity reading for this unit has already been recorded this month")

    last_reading = (
        db.query(ElectricityReading)
        .filter(ElectricityReading.unit_id == payload.unit_id)
        .order_by(ElectricityReading.reading_date.desc())
        .first()
    )

    if last_reading:
        previous_reading = last_reading.current_reading
    else:
        if payload.previous_reading is None:
            raise HTTPException(status_code=400, detail="previous_reading is required for a unit's first electricity reading")
        previous_reading = payload.previous_reading

    if payload.current_reading < previous_reading:
        raise HTTPException(
            status_code=400,
            detail=f"Current reading ({payload.current_reading}) can't be less than the previous reading ({previous_reading})",
        )

    reading = ElectricityReading(
        unit_id=payload.unit_id,
        reading_date=payload.reading_date,
        current_reading=payload.current_reading,
        rate_per_unit=payload.rate_per_unit,
        previous_reading=previous_reading,
    )
    return save(db, reading)


@router.put("/{reading_id}", response_model=ElectricityReadingRead)
def update_electricity_reading(reading_id: uuid.UUID, payload: ElectricityReadingUpdate, db: DbSession, org: CurrentOrg):
    reading = (
        db.query(ElectricityReading)
        .join(Unit, ElectricityReading.unit_id == Unit.id)
        .join(Property, Unit.property_id == Property.id)
        .filter(ElectricityReading.id == reading_id, Property.organization_id == org.id)
        .first()
    )
    if not reading:
        raise HTTPException(status_code=404, detail="Electricity reading not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(reading, field, value)

    if reading.current_reading < reading.previous_reading:
        raise HTTPException(status_code=400, detail="Current reading can't be less than previous reading")

    return save(db, reading)


@router.delete("/{reading_id}", status_code=204)
def delete_electricity_reading(reading_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    reading = (
        db.query(ElectricityReading)
        .join(Unit, ElectricityReading.unit_id == Unit.id)
        .join(Property, Unit.property_id == Property.id)
        .filter(ElectricityReading.id == reading_id, Property.organization_id == org.id)
        .first()
    )
    if not reading:
        raise HTTPException(status_code=404, detail="Electricity reading not found")

    linked_invoice = db.query(Invoice).filter(Invoice.electricity_reading_id == reading_id).first()
    if linked_invoice:
        raise HTTPException(status_code=409, detail="This reading is linked to an invoice and can't be deleted")

    db.delete(reading)
    db.commit()