import uuid
from fastapi import APIRouter, HTTPException

from app.core.database import DbSession, save
from app.core.current_org import CurrentOrg
from app.models.property import Property
from app.models.unit import Unit
from app.models.lease import Lease, LeaseStatus
from app.models.tenant import Tenant
from app.schemas.property import PropertyCreate, PropertyUpdate, PropertyRead
from app.schemas.tenant import TenantRead

router = APIRouter(prefix="/properties", tags=["properties"])


class TenantWithLease(TenantRead):
    lease_id: uuid.UUID


@router.get("/", response_model=list[PropertyRead])
def list_properties(db: DbSession, org: CurrentOrg):
    return db.query(Property).filter(Property.organization_id == org.id).all()


@router.get("/{property_id}", response_model=PropertyRead)
def get_property(property_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    prop = db.query(Property).filter(
        Property.id == property_id,
        Property.organization_id == org.id,
    ).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    return prop


@router.get("/{property_id}/tenants", response_model=list[TenantWithLease])
def list_tenants_for_property(property_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    """Powers the property -> tenant dropdown. Includes each tenant's active lease_id,
    since that's what billing-preview and invoice creation actually need."""
    prop = db.query(Property).filter(
        Property.id == property_id,
        Property.organization_id == org.id,
    ).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    rows = (
        db.query(Tenant, Lease.id.label("lease_id"))
        .join(Lease, Lease.tenant_id == Tenant.id)
        .join(Unit, Lease.unit_id == Unit.id)
        .filter(Unit.property_id == property_id, Lease.status == LeaseStatus.active)
        .all()
    )

    return [
        TenantWithLease(**TenantRead.model_validate(tenant).model_dump(), lease_id=lease_id)
        for tenant, lease_id in rows
    ]


@router.post("/", response_model=PropertyRead, status_code=201)
def create_property(payload: PropertyCreate, db: DbSession, org: CurrentOrg):
    prop = Property(**payload.model_dump(), organization_id=org.id)
    return save(db, prop)


@router.put("/{property_id}", response_model=PropertyRead)
def update_property(property_id: uuid.UUID, payload: PropertyUpdate, db: DbSession, org: CurrentOrg):
    prop = db.query(Property).filter(
        Property.id == property_id,
        Property.organization_id == org.id,
    ).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(prop, field, value)

    return save(db, prop)


@router.delete("/{property_id}", status_code=204)
def delete_property(property_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    prop = db.query(Property).filter(
        Property.id == property_id,
        Property.organization_id == org.id,
    ).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    has_units = db.query(Unit).filter(Unit.property_id == property_id).first()
    if has_units:
        raise HTTPException(status_code=409, detail="Property has units assigned - remove them first")

    db.delete(prop)
    db.commit()