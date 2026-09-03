from fastapi import APIRouter, Query
from app.core.database import DbSession
from app.core.current_org import CurrentOrg
from app.models.tenant import Tenant
from app.models.property import Property
from app.models.unit import Unit
from app.models.invoice import Invoice

router = APIRouter(prefix="/search", tags=["search"])


@router.get("/")
def global_search(q: str, db: DbSession, org: CurrentOrg):
    if len(q.strip()) < 2:
        return {"tenants": [], "properties": [], "units": [], "invoices": []}

    like = f"%{q}%"

    tenants = db.query(Tenant).filter(
        Tenant.organization_id == org.id, Tenant.full_name.ilike(like)
    ).limit(5).all()

    properties = db.query(Property).filter(
        Property.organization_id == org.id, Property.name.ilike(like)
    ).limit(5).all()

    units = db.query(Unit).join(Property).filter(
        Property.organization_id == org.id, Unit.house_number.ilike(like)
    ).limit(5).all()

    invoices = db.query(Invoice).join(Invoice.lease).join(Unit).join(Property).filter(
        Property.organization_id == org.id, Invoice.invoice_number.ilike(like)
    ).limit(5).all()

    return {
        "tenants": [{"id": str(t.id), "label": t.full_name, "link": "/tenants"} for t in tenants],
        "properties": [{"id": str(p.id), "label": p.name, "link": "/properties"} for p in properties],
        "units": [{"id": str(u.id), "label": u.house_number, "link": "/units"} for u in units],
        "invoices": [{"id": str(i.id), "label": i.invoice_number, "link": "/invoices"} for i in invoices],
    }