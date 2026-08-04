import uuid
from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import extract

from app.core.database import DbSession, save
from app.models.water_reading import WaterReading
from app.models.unit import Unit
from app.schemas.water_reading import WaterReadingCreate, WaterReadingRead

router = APIRouter(prefix="/water-readings", tags=["water-readings"])


@router.get("/", response_model=list[WaterReadingRead])
def list_water_readings(db: DbSession, unit_id: uuid.UUID | None = Query(default=None)):
    query = db.query(WaterReading)
    if unit_id:
        query = query.filter(WaterReading.unit_id == unit_id)
    return query.order_by(WaterReading.reading_date.desc()).all()


@router.post("/", response_model=WaterReadingRead, status_code=201)
def create_water_reading(payload: WaterReadingCreate, db: DbSession):
    unit = db.query(Unit).filter(Unit.id == payload.unit_id).first()
    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")

    # Block a second reading for the same unit in the same month/year
    # (mirrors the old system's one-reading-per-tenant-per-month rule)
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