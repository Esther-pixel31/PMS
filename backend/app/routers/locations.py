from fastapi import APIRouter, HTTPException
from sqlalchemy.exc import IntegrityError

from app.core.database import DbSession, save
from app.models.location import Location
from app.schemas.location import LocationCreate, LocationRead

router = APIRouter(prefix="/locations", tags=["locations"])


@router.get("/", response_model=list[LocationRead])
def list_locations(db: DbSession):
    return db.query(Location).order_by(Location.location_name).all()


@router.post("/", response_model=LocationRead, status_code=201)
def create_location(payload: LocationCreate, db: DbSession):
    location = Location(location_name=payload.location_name.strip())
    try:
        return save(db, location)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Location already exists")