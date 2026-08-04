import uuid
from fastapi import APIRouter, HTTPException, Query

from app.core.database import DbSession, save
from app.models.lease import Lease
from app.models.unit import Unit, UnitStatus
from app.models.tenant import Tenant
from app.schemas.lease import LeaseCreate, LeaseEnd, LeaseRead

router = APIRouter(prefix="/leases", tags=["leases"])


@router.get("/", response_model=list[LeaseRead])
def list_leases(db: DbSession, unit_id: uuid.UUID | None = Query(default=None)):
    query = db.query(Lease)
    if unit_id:
        query = query.filter(Lease.unit_id == unit_id)
    return query.all()


@router.post("/", response_model=LeaseRead, status_code=201)
def create_lease(payload: LeaseCreate, db: DbSession):
    unit = db.query(Unit).filter(Unit.id == payload.unit_id).first()
    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")

    if unit.status == UnitStatus.occupied:
        raise HTTPException(status_code=409, detail="Unit already has an active lease")

    tenant = db.query(Tenant).filter(Tenant.id == payload.tenant_id).first()
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")

    lease = Lease(**payload.model_dump())
    saved_lease = save(db, lease)

    unit.status = UnitStatus.occupied
    db.commit()

    return saved_lease


@router.patch("/{lease_id}/end", response_model=LeaseRead)
def end_lease(lease_id: uuid.UUID, payload: LeaseEnd, db: DbSession):
    """Tenant moves out - close the lease, free up the unit. Nothing gets deleted."""
    lease = db.query(Lease).filter(Lease.id == lease_id).first()
    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")

    lease.end_date = payload.end_date
    lease.status = payload.status

    unit = db.query(Unit).filter(Unit.id == lease.unit_id).first()
    if unit:
        unit.status = UnitStatus.vacant

    return save(db, lease)