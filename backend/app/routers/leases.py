import uuid
from fastapi import APIRouter, HTTPException, Query
from datetime import date as date_type

from app.core.database import DbSession, save
from app.core.current_org import CurrentOrg
from app.models.lease import Lease
from app.models.unit import Unit, UnitStatus
from app.models.property import Property
from app.models.tenant import Tenant
from app.schemas.lease import LeaseCreate, LeaseEnd, LeaseRead, LeaseUpdate, LeaseStatus

router = APIRouter(prefix="/leases", tags=["leases"])


def _org_scoped_lease_query(db: DbSession, org_id: uuid.UUID):
    """Leases don't have organization_id directly - reach it via Unit -> Property."""
    return (
        db.query(Lease)
        .join(Unit, Lease.unit_id == Unit.id)
        .join(Property, Unit.property_id == Property.id)
        .filter(Property.organization_id == org_id)
    )


@router.get("/", response_model=list[LeaseRead])
def list_leases(db: DbSession, org: CurrentOrg, unit_id: uuid.UUID | None = Query(default=None)):
    query = _org_scoped_lease_query(db, org.id)
    if unit_id:
        query = query.filter(Lease.unit_id == unit_id)
    return query.all()


@router.get("/{lease_id}", response_model=LeaseRead)
def get_lease(lease_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    lease = _org_scoped_lease_query(db, org.id).filter(Lease.id == lease_id).first()
    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")
    return lease


@router.post("/", response_model=LeaseRead, status_code=201)
def create_lease(payload: LeaseCreate, db: DbSession, org: CurrentOrg):
    unit = (
        db.query(Unit)
        .join(Property)
        .filter(Unit.id == payload.unit_id, Property.organization_id == org.id)
        .first()
    )
    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")

    if unit.status == UnitStatus.occupied:
        raise HTTPException(status_code=409, detail="Unit already has an active lease")

    tenant = db.query(Tenant).filter(
        Tenant.id == payload.tenant_id,
        Tenant.organization_id == org.id,
    ).first()
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")

    lease = Lease(**payload.model_dump())
    saved_lease = save(db, lease)

    unit.status = UnitStatus.occupied
    db.commit()

    return saved_lease


@router.patch("/{lease_id}/end", response_model=LeaseRead)
def end_lease(lease_id: uuid.UUID, payload: LeaseEnd, db: DbSession, org: CurrentOrg):
    """Tenant moves out - close the lease, free up the unit. Nothing gets deleted."""
    lease = _org_scoped_lease_query(db, org.id).filter(Lease.id == lease_id).first()
    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")

    lease.end_date = payload.end_date
    lease.status = payload.status

    unit = db.query(Unit).filter(Unit.id == lease.unit_id).first()
    if unit:
        unit.status = UnitStatus.vacant

    return save(db, lease)


@router.put("/{lease_id}", response_model=LeaseRead)
def update_lease(lease_id: uuid.UUID, payload: LeaseUpdate, db: DbSession, org: CurrentOrg):
    lease = _org_scoped_lease_query(db, org.id).filter(Lease.id == lease_id).first()
    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(lease, field, value)

    return save(db, lease)


@router.delete("/{lease_id}", status_code=204)
def delete_lease(lease_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    lease = _org_scoped_lease_query(db, org.id).filter(Lease.id == lease_id).first()
    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")

    if lease.invoices:
        raise HTTPException(status_code=409, detail="Lease has invoices - can't delete a lease with billing history")

    db.delete(lease)
    db.commit()

@router.post("/relocate", response_model=LeaseRead)
def relocate_tenant(
    db: DbSession, org: CurrentOrg,
    tenant_id: uuid.UUID, new_unit_id: uuid.UUID, move_date: date_type,
):
    """Ends a tenant's current active lease and creates a new one on a different
    unit, in a single transaction - the actual 'move' action."""
    current_lease = (
        db.query(Lease)
        .join(Unit, Lease.unit_id == Unit.id)
        .join(Property, Unit.property_id == Property.id)
        .filter(Lease.tenant_id == tenant_id, Lease.status == LeaseStatus.active, Property.organization_id == org.id)
        .first()
    )
    if not current_lease:
        raise HTTPException(status_code=404, detail="This tenant has no active lease to relocate from")

    new_unit = db.query(Unit).join(Property).filter(
        Unit.id == new_unit_id, Property.organization_id == org.id
    ).first()
    if not new_unit:
        raise HTTPException(status_code=404, detail="New unit not found")
    if new_unit.status == UnitStatus.occupied:
        raise HTTPException(status_code=409, detail="That unit is already occupied")

    # End the current lease
    old_unit = current_lease.unit
    current_lease.end_date = move_date
    current_lease.status = LeaseStatus.ended
    old_unit.status = UnitStatus.vacant

    # Create the new lease
    new_lease = Lease(
        unit_id=new_unit_id,
        tenant_id=tenant_id,
        start_date=move_date,
        status=LeaseStatus.active,
    )
    db.add(new_lease)
    new_unit.status = UnitStatus.occupied

    db.commit()
    db.refresh(new_lease)
    return new_lease