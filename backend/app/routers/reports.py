import uuid
from collections import defaultdict
from datetime import date
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse

from app.core.database import DbSession
from app.core.current_org import CurrentOrg
from app.models.property import Property
from app.models.unit import Unit, UnitStatus
from app.models.lease import Lease
from app.models.tenant import Tenant
from app.models.invoice import Invoice
from app.schemas.report import PropertyReport, MonthlyBreakdown, TenantReport, TenantInvoiceLine
from app.services.report_pdf import generate_property_report_pdf, generate_tenant_report_pdf

router = APIRouter(prefix="/reports", tags=["reports"])


def _build_property_report(property_id: uuid.UUID, db: DbSession, org, start_date: date, end_date: date):
    if end_date < start_date:
        raise HTTPException(status_code=400, detail="end_date must be on or after start_date")

    prop = db.query(Property).filter(
        Property.id == property_id,
        Property.organization_id == org.id,
    ).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    invoices = (
        db.query(Invoice)
        .join(Lease, Invoice.lease_id == Lease.id)
        .join(Unit, Lease.unit_id == Unit.id)
        .filter(
            Unit.property_id == property_id,
            Invoice.billing_period_start >= start_date,
            Invoice.billing_period_start <= end_date,
        )
        .all()
    )

    monthly = defaultdict(lambda: {"invoiced": 0.0, "collected": 0.0, "count": 0})
    for inv in invoices:
        key = inv.billing_period_start.strftime("%Y-%m")
        monthly[key]["invoiced"] += float(inv.total_amount)
        monthly[key]["collected"] += float(inv.amount_paid)
        monthly[key]["count"] += 1

    monthly_breakdown = [
        MonthlyBreakdown(
            month=month,
            invoiced=data["invoiced"],
            collected=data["collected"],
            outstanding=data["invoiced"] - data["collected"],
            invoice_count=data["count"],
        )
        for month, data in sorted(monthly.items())
    ]

    total_invoiced = sum(float(i.total_amount) for i in invoices)
    total_collected = sum(float(i.amount_paid) for i in invoices)

    units = db.query(Unit).filter(Unit.property_id == property_id).all()
    occupied_units = sum(1 for u in units if u.status == UnitStatus.occupied)

    report = PropertyReport(
        property_id=prop.id,
        property_name=prop.name,
        period_start=start_date,
        period_end=end_date,
        total_invoiced=total_invoiced,
        total_collected=total_collected,
        total_outstanding=total_invoiced - total_collected,
        invoice_count=len(invoices),
        occupied_units=occupied_units,
        total_units=len(units),
        monthly_breakdown=monthly_breakdown,
    )
    return report, prop


def _build_tenant_report(tenant_id: uuid.UUID, db: DbSession, org, start_date: date, end_date: date):
    if end_date < start_date:
        raise HTTPException(status_code=400, detail="end_date must be on or after start_date")

    tenant = db.query(Tenant).filter(
        Tenant.id == tenant_id,
        Tenant.organization_id == org.id,
    ).first()
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")

    invoices = (
        db.query(Invoice)
        .join(Lease, Invoice.lease_id == Lease.id)
        .filter(
            Lease.tenant_id == tenant_id,
            Invoice.billing_period_start >= start_date,
            Invoice.billing_period_start <= end_date,
        )
        .order_by(Invoice.billing_period_start)
        .all()
    )

    latest_lease = (
        db.query(Lease)
        .filter(Lease.tenant_id == tenant_id)
        .order_by(Lease.start_date.desc())
        .first()
    )

    total_invoiced = sum(float(i.total_amount) for i in invoices)
    total_collected = sum(float(i.amount_paid) for i in invoices)

    report = TenantReport(
        tenant_id=tenant.id,
        tenant_name=tenant.full_name,
        property_name=latest_lease.unit.property.name if latest_lease else "-",
        house_number=latest_lease.unit.house_number if latest_lease else "-",
        period_start=start_date,
        period_end=end_date,
        total_invoiced=total_invoiced,
        total_collected=total_collected,
        total_outstanding=total_invoiced - total_collected,
        invoices=[
            TenantInvoiceLine(
                invoice_id=inv.id,
                invoice_number=inv.invoice_number,
                billing_period_start=inv.billing_period_start,
                billing_period_end=inv.billing_period_end,
                due_date=inv.due_date,
                total_amount=float(inv.total_amount),
                amount_paid=float(inv.amount_paid),
                balance=float(inv.balance),
                status=inv.status.value,
            )
            for inv in invoices
        ],
    )
    return report, tenant


@router.get("/properties/{property_id}", response_model=PropertyReport)
def get_property_report(
    property_id: uuid.UUID, db: DbSession, org: CurrentOrg,
    start_date: date = Query(...), end_date: date = Query(...),
):
    report, _ = _build_property_report(property_id, db, org, start_date, end_date)
    return report


@router.get("/properties/{property_id}/pdf")
def download_property_report_pdf(
    property_id: uuid.UUID, db: DbSession, org: CurrentOrg,
    start_date: date = Query(...), end_date: date = Query(...),
):
    report, prop = _build_property_report(property_id, db, org, start_date, end_date)
    pdf_buffer = generate_property_report_pdf(report, org)
    filename = f"report_{prop.name.replace(' ', '_')}_{start_date}_to_{end_date}.pdf"
    return StreamingResponse(
        pdf_buffer, media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )

@router.get("/tenants/{tenant_id}", response_model=TenantReport)
def get_tenant_report(
    tenant_id: uuid.UUID, db: DbSession, org: CurrentOrg,
    start_date: date = Query(...), end_date: date = Query(...),
):
    report, _ = _build_tenant_report(tenant_id, db, org, start_date, end_date)
    return report


@router.get("/tenants/{tenant_id}/pdf")
def download_tenant_report_pdf(
    tenant_id: uuid.UUID, db: DbSession, org: CurrentOrg,
    start_date: date = Query(...), end_date: date = Query(...),
):
    report, tenant = _build_tenant_report(tenant_id, db, org, start_date, end_date)
    pdf_buffer = generate_tenant_report_pdf(report, org)
    filename = f"report_{tenant.full_name.replace(' ', '_')}_{start_date}_to_{end_date}.pdf"
    return StreamingResponse(
        pdf_buffer, media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )