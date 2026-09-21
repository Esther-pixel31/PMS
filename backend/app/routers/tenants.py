import uuid
from fastapi import APIRouter, HTTPException, Query

from app.core.database import DbSession, save
from app.core.current_org import CurrentOrg
from app.models.tenant import Tenant
from app.models.lease import Lease, LeaseStatus
from app.schemas.tenant import TenantCreate, TenantUpdate, TenantRead, TenantReadDetailed,  TenantActiveUnit

router = APIRouter(prefix="/tenants", tags=["tenants"])


@router.get("/", response_model=list[TenantRead])
def list_tenants(db: DbSession, org: CurrentOrg, include_archived: bool = Query(default=False)):
    query = db.query(Tenant).filter(Tenant.organization_id == org.id)
    if not include_archived:
        query = query.filter(Tenant.is_archived == False)
    return query.all()


@router.get("/detailed", response_model=list[TenantReadDetailed])
def list_tenants_detailed(
    db: DbSession,
    org: CurrentOrg,
    include_archived: bool = Query(default=False),
):
    query = db.query(Tenant).filter(Tenant.organization_id == org.id)

    if not include_archived:
        query = query.filter(Tenant.is_archived == False)

    tenants = query.all()
    result = []

    for tenant in tenants:
        active_units = []

        for lease in tenant.leases:
            if lease.status != LeaseStatus.active:
                continue

            active_units.append(
                TenantActiveUnit(
                    lease_id=str(lease.id),
                    unit_id=str(lease.unit_id),
                    house_number=lease.unit.house_number,
                    property_name=lease.unit.property.name,
                    rent=float(lease.unit.rent),
                    date_admitted=str(lease.start_date),
                )
            )

        result.append(
            TenantReadDetailed(
                **TenantRead.model_validate(tenant).model_dump(),
                active_units=active_units,
            )
        )

    return result


@router.get("/{tenant_id}", response_model=TenantRead)
def get_tenant(tenant_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    tenant = db.query(Tenant).filter(
        Tenant.id == tenant_id,
        Tenant.organization_id == org.id,
    ).first()
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")
    return tenant


@router.post("/", response_model=TenantRead, status_code=201)
def create_tenant(payload: TenantCreate, db: DbSession, org: CurrentOrg):
    tenant = Tenant(**payload.model_dump(), organization_id=org.id)
    return save(db, tenant)


@router.put("/{tenant_id}", response_model=TenantRead)
def update_tenant(tenant_id: uuid.UUID, payload: TenantUpdate, db: DbSession, org: CurrentOrg):
    tenant = db.query(Tenant).filter(
        Tenant.id == tenant_id,
        Tenant.organization_id == org.id,
    ).first()
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(tenant, field, value)

    return save(db, tenant)


@router.patch("/{tenant_id}/archive", response_model=TenantRead)
def archive_tenant(tenant_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    """Hides a tenant from the active list without deleting anything - their
    lease, invoice, and payment history stays fully intact."""
    tenant = db.query(Tenant).filter(
        Tenant.id == tenant_id,
        Tenant.organization_id == org.id,
    ).first()
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")

    has_active_lease = any(l.status == LeaseStatus.active for l in tenant.leases)
    if has_active_lease:
        raise HTTPException(
            status_code=409,
            detail="This tenant has an active lease. End or relocate their lease before archiving.",
        )

    tenant.is_archived = True
    return save(db, tenant)


@router.patch("/{tenant_id}/unarchive", response_model=TenantRead)
def unarchive_tenant(tenant_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    tenant = db.query(Tenant).filter(
        Tenant.id == tenant_id,
        Tenant.organization_id == org.id,
    ).first()
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")

    tenant.is_archived = False
    return save(db, tenant)


@router.delete("/{tenant_id}", status_code=204)
def delete_tenant(tenant_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    """True deletion - only allowed if the tenant has NO lease history at all
    (e.g. added by mistake, never actually leased a unit)."""
    tenant = db.query(Tenant).filter(
        Tenant.id == tenant_id,
        Tenant.organization_id == org.id,
    ).first()
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")

    has_any_lease = db.query(Lease).filter(Lease.tenant_id == tenant_id).first()
    if has_any_lease:
        raise HTTPException(
            status_code=409,
            detail="This tenant has lease history - archive them instead of deleting to preserve records.",
        )

    db.delete(tenant)
    db.commit()