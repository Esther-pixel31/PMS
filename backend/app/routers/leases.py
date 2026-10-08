import uuid
from fastapi import APIRouter, HTTPException, Query
from datetime import date as date_type

from app.core.database import DbSession, save
from app.core.current_org import CurrentOrg
from app.models.lease import Lease, LeaseStatus, DepositBillingStatus, DepositCustodyStatus, LeaseOrigin
from app.models.unit import Unit, UnitStatus
from app.models.property import Property
from app.models.tenant import Tenant
from app.schemas.lease import LeaseCreate, LeaseEnd, LeaseRead, LeaseUpdate, GiveNoticeRequest, MoveOutRequest, RenewLeaseRequest
from app.models.invoice import Invoice, InvoiceStatus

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
        db.query(Unit).join(Property)
        .filter(Unit.id == payload.unit_id, Property.organization_id == org.id)
        .first()
    )
    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")
    if unit.status == UnitStatus.occupied:
        raise HTTPException(status_code=409, detail="Unit already has an active lease")

    tenant = db.query(Tenant).filter(
        Tenant.id == payload.tenant_id, Tenant.organization_id == org.id,
    ).first()
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")

    lease_data = payload.model_dump()

    if lease_data.get("deposit_amount") is None:
        lease_data["deposit_amount"] = float(unit.deposit_amount)
    deposit_amount = float(lease_data.get("deposit_amount") or 0)

    if lease_data["lease_origin"] == LeaseOrigin.migrated_existing:
        # Existing tenants paid their deposit when the tenancy began, so it's
        # recorded as fully held (never billed) and can be refunded on move-out.
        lease_data["deposit_held_amount"] = deposit_amount
        if deposit_amount <= 0:
            deposit_billing_status = DepositBillingStatus.not_required
            deposit_custody_status = DepositCustodyStatus.not_held
        else:
            deposit_billing_status = DepositBillingStatus.paid
            deposit_custody_status = DepositCustodyStatus.held
    else:
        deposit_billing_status = DepositBillingStatus.not_required if deposit_amount <= 0 else DepositBillingStatus.pending
        deposit_custody_status = DepositCustodyStatus.not_held

    lease = Lease(
        **lease_data,
        deposit_billing_status=deposit_billing_status,
        deposit_custody_status=deposit_custody_status,
    )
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

@router.patch("/{lease_id}/give-notice", response_model=LeaseRead)
def give_notice(lease_id: uuid.UUID, payload: GiveNoticeRequest, db: DbSession, org: CurrentOrg):
    """Tenant has told the landlord they're planning to move out on a future date.
    The lease stays billable until the actual move-out happens."""
    lease = _org_scoped_lease_query(db, org.id).filter(Lease.id == lease_id).first()
    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")

    if lease.status != LeaseStatus.active:
        raise HTTPException(status_code=400, detail="Only an active lease can have notice given")

    lease.notice_given_date = date_type.today()
    lease.planned_move_out_date = payload.planned_move_out_date
    lease.status = LeaseStatus.notice_given

    return save(db, lease)


@router.patch("/{lease_id}/move-out", response_model=LeaseRead)
def move_out(lease_id: uuid.UUID, payload: MoveOutRequest, db: DbSession, org: CurrentOrg):
    lease = _org_scoped_lease_query(db, org.id).filter(Lease.id == lease_id).first()
    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")
    if lease.status not in (LeaseStatus.active, LeaseStatus.notice_given):
        raise HTTPException(status_code=400, detail="This lease has already been closed")

    if lease.deposit_custody_status != DepositCustodyStatus.held:
        raise HTTPException(
            status_code=400,
            detail="This lease's deposit isn't marked as held - nothing to return, partially return, or withhold.",
        )

    if payload.deposit_custody_status in (DepositCustodyStatus.partially_returned, DepositCustodyStatus.withheld) and not payload.inspection_notes:
        raise HTTPException(status_code=400, detail="Inspection notes are required when withholding or partially returning the deposit")
    if payload.deposit_custody_status in (DepositCustodyStatus.returned, DepositCustodyStatus.partially_returned) and payload.deposit_returned_amount is None:
        raise HTTPException(status_code=400, detail="deposit_returned_amount is required for a return or partial return")

    lease.end_date = payload.end_date
    lease.status = LeaseStatus.ended
    lease.deposit_custody_status = payload.deposit_custody_status
    lease.deposit_returned_amount = payload.deposit_returned_amount
    lease.inspection_notes = payload.inspection_notes

    lease.unit.status = UnitStatus.vacant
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
    db: DbSession,
    org: CurrentOrg,
    lease_id: uuid.UUID,
    new_unit_id: uuid.UUID,
    move_date: date_type,
):
    """Ends a tenant's current active lease and creates a new one on a different
    unit, in a single transaction. Everything the tenant carries forward - their
    deposit, its billing/custody status, and their real outstanding balance -
    transfers automatically. Nothing is recomputed or re-billed as if this
    were a new tenancy."""
    current_lease = (
        db.query(Lease)
        .join(Unit, Lease.unit_id == Unit.id)
        .join(Property, Unit.property_id == Property.id)
        .filter(
            Lease.id == lease_id,
            Lease.status == LeaseStatus.active,
            Property.organization_id == org.id,
        )
        .first()
    )

    if not current_lease:
        raise HTTPException(
            status_code=404,
            detail="Active lease not found"
        )
    new_unit = db.query(Unit).join(Property).filter(
        Unit.id == new_unit_id, Property.organization_id == org.id
    ).first()
    if not new_unit:
        raise HTTPException(status_code=404, detail="New unit not found")
    if new_unit.status == UnitStatus.occupied:
        raise HTTPException(status_code=409, detail="That unit is already occupied")

    # Real outstanding balance = sum of every unpaid/partial invoice's balance
    # on the old lease. Invoice.balance already accounts for amount_paid, so
    # this reflects exactly what the tenant genuinely still owes - not a
    # manually guessed figure.
    outstanding_balance = sum(
        max(invoice.balance, 0) for invoice in current_lease.invoices
        if invoice.status != InvoiceStatus.paid
    )

    old_unit = current_lease.unit
    current_lease.end_date = move_date
    current_lease.status = LeaseStatus.ended
    old_unit.status = UnitStatus.vacant

    new_lease = Lease(
        unit_id=new_unit_id,
        tenant_id=current_lease.tenant_id,
        start_date=move_date,
        status=LeaseStatus.active,

        # Everything below is carried forward unchanged/computed from the old
        # lease - relocating is not a new tenancy, so nothing here is
        # re-billed or reset.
        opening_balance=outstanding_balance,
        deposit_amount=current_lease.deposit_amount,
        deposit_held_amount=current_lease.deposit_held_amount,
        deposit_billing_status=current_lease.deposit_billing_status,
        deposit_custody_status=current_lease.deposit_custody_status,
        lease_origin=current_lease.lease_origin,
        billing_start_date=current_lease.billing_start_date,
    )
    db.add(new_lease)
    new_unit.status = UnitStatus.occupied

    db.commit()
    db.refresh(new_lease)
    return new_lease

@router.patch("/{lease_id}/renew", response_model=LeaseRead)
def renew_lease(lease_id: uuid.UUID, payload: RenewLeaseRequest, db: DbSession, org: CurrentOrg):
    """For fixed-term leases (e.g. annual) that need explicit renewal - extends
    the same lease's end_date rather than creating a new lease record, so billing
    history and the tenant's original start_date stay intact."""
    lease = _org_scoped_lease_query(db, org.id).filter(Lease.id == lease_id).first()
    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")

    if lease.status not in (LeaseStatus.active, LeaseStatus.notice_given):
        raise HTTPException(status_code=400, detail="Only an active lease can be renewed")

    if payload.new_end_date <= (lease.end_date or date_type.today()):
        raise HTTPException(status_code=400, detail="New end date must be after the current end date")

    lease.end_date = payload.new_end_date
    # If they'd previously given notice to leave, renewing cancels that intent
    lease.status = LeaseStatus.active
    lease.notice_given_date = None
    lease.planned_move_out_date = None

    return save(db, lease)