import uuid
from datetime import date, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query

from app.core.database import DbSession
from app.core.current_user import require_platform_admin
from app.core.activity_log import log_activity
from app.models.organization import Organization
from app.models.property import Property
from app.models.unit import Unit
from app.models.tenant import Tenant
from app.models.user import User
from app.models.invoice import Invoice
from app.models.payment import Payment
from app.models.platform_payment import PlatformPayment
from app.models.activity_log import ActivityLog
from app.models.platform_setting import PlatformSetting
from app.schemas.admin import (
    AdminOrgSummary, AdminPlatformStats, AdminUserRead,
    SubscriptionUpdate, ActivityLogRead, SettingUpdate, SettingRead,
)
from app.schemas.platform_payment import PlatformPaymentCreate, PlatformPaymentRead

router = APIRouter(
    prefix="/admin", tags=["admin"],
    dependencies=[Depends(require_platform_admin)],
)


def _org_platform_revenue(db, org_id):
    return sum(float(p.amount) for p in db.query(PlatformPayment).filter(PlatformPayment.organization_id == org_id).all())


def _org_summary(db, org: Organization) -> AdminOrgSummary:
    return AdminOrgSummary(
        id=org.id, name=org.name, email=org.email, created_at=org.created_at,
        property_count=db.query(Property).filter(Property.organization_id == org.id).count(),
        tenant_count=db.query(Tenant).filter(Tenant.organization_id == org.id).count(),
        unit_count=db.query(Unit).join(Property).filter(Property.organization_id == org.id).count(),
        user_count=db.query(User).filter(User.organization_id == org.id).count(),
        subscription_plan=org.subscription_plan,
        subscription_status=org.subscription_status,
        total_paid_to_platform=_org_platform_revenue(db, org.id),
    )


# ---- Dashboard ----
@router.get("/stats", response_model=AdminPlatformStats)
def get_platform_stats(db: DbSession):
    all_orgs = db.query(Organization).all()
    active = sum(1 for o in all_orgs if o.subscription_status == "active")
    trial = sum(1 for o in all_orgs if o.subscription_status == "trial")
    cancelled = sum(1 for o in all_orgs if o.subscription_status == "cancelled")

    total_platform_revenue = sum(float(p.amount) for p in db.query(PlatformPayment).all())
    total_payments = sum(float(p.amount) for p in db.query(Payment).all())

    thirty_days_ago = date.today() - timedelta(days=30)
    mrr = sum(
        float(p.amount) for p in db.query(PlatformPayment).filter(PlatformPayment.payment_date >= thirty_days_ago).all()
    )

    return AdminPlatformStats(
        total_organizations=len(all_orgs),
        active_organizations=active,
        trial_organizations=trial,
        cancelled_organizations=cancelled,
        total_properties=db.query(Property).count(),
        total_units=db.query(Unit).count(),
        total_tenants=db.query(Tenant).count(),
        monthly_recurring_revenue=mrr,
        total_platform_revenue=total_platform_revenue,
        total_payments_collected=total_payments,
    )


@router.get("/activity-logs", response_model=list[ActivityLogRead])
def get_recent_activity(db: DbSession, limit: int = Query(default=20, le=100)):
    return db.query(ActivityLog).order_by(ActivityLog.created_at.desc()).limit(limit).all()


# ---- Companies (Organizations) ----
@router.get("/organizations", response_model=list[AdminOrgSummary])
def list_all_organizations(db: DbSession):
    orgs = db.query(Organization).order_by(Organization.created_at.desc()).all()
    return [_org_summary(db, org) for org in orgs]


@router.get("/organizations/{org_id}", response_model=AdminOrgSummary)
def get_organization_detail(org_id: uuid.UUID, db: DbSession):
    org = db.query(Organization).filter(Organization.id == org_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    return _org_summary(db, org)


@router.patch("/organizations/{org_id}/suspend", response_model=AdminOrgSummary)
def suspend_organization(org_id: uuid.UUID, db: DbSession, admin: User = Depends(require_platform_admin)):
    org = db.query(Organization).filter(Organization.id == org_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    org.subscription_status = "cancelled"
    db.commit()
    log_activity(db, "company_suspended", f"Suspended {org.name}", actor_email=admin.email, organization_id=org.id)
    return _org_summary(db, org)


@router.patch("/organizations/{org_id}/reactivate", response_model=AdminOrgSummary)
def reactivate_organization(org_id: uuid.UUID, db: DbSession, admin: User = Depends(require_platform_admin)):
    org = db.query(Organization).filter(Organization.id == org_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    org.subscription_status = "active"
    db.commit()
    log_activity(db, "company_reactivated", f"Reactivated {org.name}", actor_email=admin.email, organization_id=org.id)
    return _org_summary(db, org)


@router.delete("/organizations/{org_id}", status_code=204)
def delete_organization(org_id: uuid.UUID, db: DbSession, admin: User = Depends(require_platform_admin)):
    org = db.query(Organization).filter(Organization.id == org_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    has_properties = db.query(Property).filter(Property.organization_id == org_id).first()
    if has_properties:
        raise HTTPException(status_code=409, detail="Organization has properties - remove them first")
    name = org.name
    db.delete(org)
    db.commit()
    log_activity(db, "company_deleted", f"Deleted {name}", actor_email=admin.email)


# ---- Users ----
@router.get("/users", response_model=list[AdminUserRead])
def list_all_users(db: DbSession):
    users = db.query(User).join(Organization, User.organization_id == Organization.id).all()
    return [
        AdminUserRead(
            id=u.id, organization_id=u.organization_id, organization_name=u.organization.name,
            email=u.email, full_name=u.full_name, role=u.role.value, is_platform_admin=u.is_platform_admin,
        )
        for u in users
    ]


# ---- Subscriptions ----
@router.patch("/organizations/{org_id}/subscription", response_model=AdminOrgSummary)
def update_subscription(org_id: uuid.UUID, payload: SubscriptionUpdate, db: DbSession, admin: User = Depends(require_platform_admin)):
    org = db.query(Organization).filter(Organization.id == org_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    org.subscription_plan = payload.subscription_plan
    org.subscription_status = payload.subscription_status
    db.commit()
    log_activity(db, "subscription_changed", f"{org.name} -> {payload.subscription_plan}/{payload.subscription_status}",
                 actor_email=admin.email, organization_id=org.id)
    return _org_summary(db, org)


# ---- Payments (platform revenue) ----
@router.get("/platform-payments", response_model=list[PlatformPaymentRead])
def list_platform_payments(db: DbSession):
    payments = db.query(PlatformPayment).order_by(PlatformPayment.payment_date.desc()).all()
    return [
        PlatformPaymentRead(
            id=p.id, created_at=p.created_at, updated_at=p.updated_at,
            organization_id=p.organization_id, organization_name=p.organization.name,
            amount=float(p.amount), payment_date=p.payment_date, plan=p.plan, method=p.method, reference=p.reference,
        )
        for p in payments
    ]


@router.post("/platform-payments", response_model=PlatformPaymentRead, status_code=201)
def record_platform_payment(payload: PlatformPaymentCreate, db: DbSession, admin: User = Depends(require_platform_admin)):
    org = db.query(Organization).filter(Organization.id == payload.organization_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")

    payment = PlatformPayment(**payload.model_dump())
    db.add(payment)
    org.subscription_status = "active"
    org.subscription_plan = payload.plan
    db.commit()
    db.refresh(payment)

    log_activity(db, "payment_recorded", f"{org.name} paid KES {payload.amount:,.2f} for {payload.plan}",
                 actor_email=admin.email, organization_id=org.id)

    return PlatformPaymentRead(
        id=payment.id, created_at=payment.created_at, updated_at=payment.updated_at,
        organization_id=org.id, organization_name=org.name,
        amount=float(payment.amount), payment_date=payment.payment_date,
        plan=payment.plan, method=payment.method, reference=payment.reference,
    )


# ---- Settings ----
DEFAULT_SETTINGS = {
    "saas_name": "Nyumbani Homes",
    "support_email": "",
    "support_phone": "",
    "trial_days": "14",
}


@router.get("/settings", response_model=list[SettingRead])
def get_settings(db: DbSession):
    existing = {s.key: s.value for s in db.query(PlatformSetting).all()}
    return [SettingRead(key=k, value=existing.get(k, v)) for k, v in DEFAULT_SETTINGS.items()]


@router.put("/settings/{key}", response_model=SettingRead)
def update_setting(key: str, payload: SettingUpdate, db: DbSession, admin: User = Depends(require_platform_admin)):
    setting = db.query(PlatformSetting).filter(PlatformSetting.key == key).first()
    if not setting:
        setting = PlatformSetting(key=key, value=payload.value)
        db.add(setting)
    else:
        setting.value = payload.value
    db.commit()
    log_activity(db, "setting_changed", f"Updated setting '{key}'", actor_email=admin.email)
    return SettingRead(key=key, value=setting.value)