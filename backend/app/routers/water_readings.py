import uuid
from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import extract

from app.core.database import DbSession, save
from app.core.current_org import CurrentOrg
from app.models.water_reading import WaterReading
from app.models.unit import Unit
from app.models.property import Property
from app.models.invoice import Invoice
from app.schemas.water_reading import WaterReadingCreate, WaterReadingRead, WaterReadingUpdate

router = APIRouter(prefix="/water-readings", tags=["water-readings"])


def _org_scoped_reading_query(db: DbSession, org_id: uuid.UUID):
    """Water readings don't have organization_id directly - reach it via Unit -> Property."""
    return (
        db.query(WaterReading)
        .join(Unit, WaterReading.unit_id == Unit.id)
        .join(Property, Unit.property_id == Property.id)
        .filter(Property.organization_id == org_id)
    )


@router.get("/", response_model=list[WaterReadingRead])
def list_water_readings(db: DbSession, org: CurrentOrg, unit_id: uuid.UUID | None = Query(default=None)):
    query = _org_scoped_reading_query(db, org.id)
    if unit_id:
        query = query.filter(WaterReading.unit_id == unit_id)
    return query.order_by(WaterReading.reading_date.desc()).all()


@router.get("/{reading_id}", response_model=WaterReadingRead)
def get_water_reading(reading_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    reading = _org_scoped_reading_query(db, org.id).filter(WaterReading.id == reading_id).first()
    if not reading:
        raise HTTPException(status_code=404, detail="Water reading not found")
    return reading


@router.post("/", response_model=WaterReadingRead, status_code=201)
def create_water_reading(payload: WaterReadingCreate, db: DbSession, org: CurrentOrg):
    unit = db.query(Unit).join(Property).filter(
        Unit.id == payload.unit_id,
        Property.organization_id == org.id,
    ).first()
    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")

    duplicate = (
        db.query(WaterReading)
        .filter(
            WaterReading.unit_id == payload.unit_id,
            extract("month", WaterReading.reading_date) == payload.reading_date.month,
            extract("year", WaterReading.reading_date) == payload.reading_date.year,
        )
        .first()
    )
    if duplicate:
        raise HTTPException(
            status_code=409,
            detail="A water reading for this unit has already been recorded this month",
        )

    last_reading = (
        db.query(WaterReading)
        .filter(WaterReading.unit_id == payload.unit_id)
        .order_by(WaterReading.reading_date.desc())
        .first()
    )

    if last_reading:
        previous_reading = last_reading.current_reading
    else:
        if payload.previous_reading is None:
            raise HTTPException(
                status_code=400,
                detail="previous_reading is required for a unit's first water reading",
            )
        previous_reading = payload.previous_reading

    if payload.current_reading < previous_reading:
        raise HTTPException(
            status_code=400,
            detail=f"Current reading ({payload.current_reading}) can't be less than the previous reading ({previous_reading})",
        )

    reading = WaterReading(
        unit_id=payload.unit_id,
        reading_date=payload.reading_date,
        current_reading=payload.current_reading,
        rate_per_unit=payload.rate_per_unit,
        previous_reading=previous_reading,
    )
    return save(db, reading)


@router.put("/{reading_id}", response_model=WaterReadingRead)
def update_water_reading(
    reading_id: uuid.UUID,
    payload: WaterReadingUpdate,
    db: DbSession,
    org: CurrentOrg,
):
    reading = (
        _org_scoped_reading_query(db, org.id)
        .filter(WaterReading.id == reading_id)
        .first()
    )

    if not reading:
        raise HTTPException(
            status_code=404,
            detail="Water reading not found",
        )

    # Only the latest reading for this unit can be edited.
    latest_reading = (
        db.query(WaterReading)
        .filter(WaterReading.unit_id == reading.unit_id)
        .order_by(WaterReading.reading_date.desc())
        .first()
    )

    if not latest_reading or latest_reading.id != reading.id:
        raise HTTPException(
            status_code=409,
            detail="Only the latest water reading for this unit can be edited",
        )

    # Once invoiced, the reading becomes historical and cannot be changed.
    linked_invoice = (
        db.query(Invoice)
        .filter(Invoice.water_reading_id == reading.id)
        .first()
    )

    if linked_invoice:
        raise HTTPException(
            status_code=409,
            detail="This reading is linked to an invoice and can't be edited",
        )

    update_data = payload.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(reading, field, value)

    if reading.current_reading < reading.previous_reading:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Current reading ({reading.current_reading}) can't be "
                f"less than previous reading ({reading.previous_reading})"
            ),
        )

    return save(db, reading)


@router.delete("/{reading_id}", status_code=204)
def delete_water_reading(reading_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    reading = _org_scoped_reading_query(db, org.id).filter(WaterReading.id == reading_id).first()
    if not reading:
        raise HTTPException(status_code=404, detail="Water reading not found")

    linked_invoice = db.query(Invoice).filter(Invoice.water_reading_id == reading_id).first()
    if linked_invoice:
        raise HTTPException(status_code=409, detail="This reading is linked to an invoice and can't be deleted")

    db.delete(reading)
    db.commit()