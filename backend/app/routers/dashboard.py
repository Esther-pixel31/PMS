from datetime import date, timedelta
from fastapi import APIRouter

from app.core.database import DbSession
from app.core.current_org import CurrentOrg
from app.models.property import Property
from app.models.unit import Unit, UnitStatus
from app.models.tenant import Tenant
from app.models.lease import Lease, LeaseStatus
from app.models.invoice import Invoice
from app.models.location import Location
from app.models.water_reading import WaterReading
from app.schemas.dashboard import (
    DashboardSummary, RevenuePoint, LeaseExpiryRow,
    PropertyLocationCount, RecentActivity,
)
from app.core.notifications import Notification
from app.core.notifications import notify
from datetime import date, timedelta

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary(db: DbSession, org: CurrentOrg):
    today = date.today()
    month_start = today.replace(day=1)

    properties = db.query(Property).filter(Property.organization_id == org.id).all()
    property_ids = [p.id for p in properties]

    units = db.query(Unit).filter(Unit.property_id.in_(property_ids)).all() if property_ids else []
    occupied = sum(1 for u in units if u.status == UnitStatus.occupied)
    vacant = len(units) - occupied

    total_tenants = db.query(Tenant).filter(Tenant.organization_id == org.id).count()

    # Monthly revenue = sum of payments made this month, org-scoped
    from app.models.payment import Payment
    payments_this_month = (
        db.query(Payment)
        .join(Invoice, Payment.invoice_id == Invoice.id)
        .join(Lease, Invoice.lease_id == Lease.id)
        .join(Unit, Lease.unit_id == Unit.id)
        .filter(Unit.property_id.in_(property_ids), Payment.payment_date >= month_start)
        .all() if property_ids else []
    )
    monthly_revenue = sum(float(p.amount) for p in payments_this_month)

    # Revenue overview - last 30 days, daily totals
    thirty_days_ago = today - timedelta(days=30)
    all_recent_payments = (
        db.query(Payment)
        .join(Invoice, Payment.invoice_id == Invoice.id)
        .join(Lease, Invoice.lease_id == Lease.id)
        .join(Unit, Lease.unit_id == Unit.id)
        .filter(Unit.property_id.in_(property_ids), Payment.payment_date >= thirty_days_ago)
        .all() if property_ids else []
    )
    daily_totals: dict[date, float] = {}
    for p in all_recent_payments:
        daily_totals[p.payment_date] = daily_totals.get(p.payment_date, 0) + float(p.amount)
    revenue_overview = [
        RevenuePoint(date=d, amount=amt) for d, amt in sorted(daily_totals.items())
    ]

    # Lease expiry overview - active leases with an end_date, soonest first
    active_leases = (
        db.query(Lease)
        .join(Unit, Lease.unit_id == Unit.id)
        .filter(Unit.property_id.in_(property_ids), Lease.status == LeaseStatus.active) if property_ids else db.query(Lease).filter(False)
    )
    lease_expiry_overview = []
    for lease in active_leases.order_by(Lease.end_date).limit(10).all():
        days_left = (lease.end_date - today).days if lease.end_date else None
        status = "upcoming" if days_left is not None and days_left <= 30 else "active"
        lease_expiry_overview.append(LeaseExpiryRow(
            tenant_name=lease.tenant.full_name,
            house_number=lease.unit.house_number,
            lease_end_date=lease.end_date,
            days_left=days_left,
            status=status,
        ))

        # Properties by county
    county_counts: dict[str, int] = {}
    for p in properties:
        county_name = p.county or "Not set"
        county_counts[county_name] = county_counts.get(county_name, 0) + 1
    properties_by_location = [
        PropertyLocationCount(location_name=name, property_count=count)
        for name, count in sorted(county_counts.items(), key=lambda x: -x[1])
    ]

    # Recent activities - simple recency feed from a few tables
    activities = []
    for p in sorted(properties, key=lambda x: x.created_at, reverse=True)[:3]:
        activities.append(RecentActivity(
            type="property_added", title="New Property Added",
            subtitle=p.name, timestamp=p.created_at.isoformat(),
        ))
    recent_tenants = (
        db.query(Tenant).filter(Tenant.organization_id == org.id)
        .order_by(Tenant.created_at.desc()).limit(3).all()
    )
    for t in recent_tenants:
        lease = next((l for l in t.leases if l.status == LeaseStatus.active), None)
        activities.append(RecentActivity(
            type="tenant_added", title="New Tenant Added",
            subtitle=f"{t.full_name} - Unit {lease.unit.house_number}" if lease else t.full_name,
            timestamp=t.created_at.isoformat(),
        ))
    recent_readings = (
        db.query(WaterReading)
        .join(Unit, WaterReading.unit_id == Unit.id)
        .filter(Unit.property_id.in_(property_ids)) if property_ids else db.query(WaterReading).filter(False)
    )
    for r in recent_readings.order_by(WaterReading.created_at.desc()).limit(3).all():
        activities.append(RecentActivity(
            type="water_reading", title="Water Reading Recorded",
            subtitle=f"Unit {r.unit.house_number} - {r.consumption:.0f} L",
            timestamp=r.created_at.isoformat(),
        ))
    activities.sort(key=lambda a: a.timestamp, reverse=True)
    recent_activities = activities[:6]

    return DashboardSummary(
        total_properties=len(properties),
        total_units=len(units),
        occupied_units=occupied,
        vacant_units=vacant,
        occupancy_percent=round((occupied / len(units) * 100) if units else 0, 1),
        total_tenants=total_tenants,
        monthly_revenue=monthly_revenue,
        revenue_overview=revenue_overview,
        lease_expiry_overview=lease_expiry_overview,
        properties_by_location=properties_by_location,
        recent_activities=recent_activities,
    )

def _check_and_notify_expiring_leases(db, org):
    soon = date.today() + timedelta(days=30)
    expiring = db.query(Lease).join(Unit).join(Property).filter(
        Property.organization_id == org.id, Lease.status == "active",
        Lease.end_date.isnot(None), Lease.end_date <= soon, Lease.end_date >= date.today(),
    ).all()
    for lease in expiring:
        existing = db.query(Notification).filter(
            Notification.organization_id == org.id,
            Notification.message.like(f"%{lease.tenant.full_name}%lease ends%"),
        ).first()
        if not existing:
            notify(db, org.id, "Lease Expiring Soon",
                   f"{lease.tenant.full_name}'s lease ends on {lease.end_date}", link="/leases")