import uuid
import zipfile
import math
from io import BytesIO
from datetime import date as date_type
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy import extract

from app.core.database import DbSession, save
from app.core.config import settings
from app.core.current_org import CurrentOrg
from app.models.invoice import Invoice, InvoiceStatus
from app.models.lease import Lease, LeaseStatus
from app.models.lease import LeaseOrigin, DepositBillingStatus
from app.models.unit import Unit
from app.models.property import Property
from app.models.water_reading import WaterReading
from app.schemas.invoice import (
    InvoiceCreate, InvoiceUpdate, InvoiceRead,
    BulkInvoiceGenerate, BulkInvoiceResult,

)
from app.models.payment import Payment

#vfrom app.services.email_service import send_invoice_email # disabled for now 
from app.schemas.invoice import BulkEmailResult
from app.services.invoice_pdf import generate_invoice_pdf


router = APIRouter(prefix="/invoices", tags=["invoices"])


class BillingNotYetStartedError(Exception):
    pass

def _org_scoped_invoice_query(db: DbSession, org_id: uuid.UUID):
    """Invoices don't have organization_id directly - reach it via Lease -> Unit -> Property."""
    return (
        db.query(Invoice)
        .join(Lease, Invoice.lease_id == Lease.id)
        .join(Unit, Lease.unit_id == Unit.id)
        .join(Property, Unit.property_id == Property.id)
        .filter(Property.organization_id == org_id)
    )


def generate_invoice_number(db):
    today_str = date_type.today().strftime("%Y%m%d")
    count_today = db.query(Invoice).filter(Invoice.invoice_number.like(f"INV{today_str}%")).count()
    sequence = str(count_today + 1).zfill(4)
    return f"INV{today_str}{sequence}"


def _create_invoice_for_lease(
    lease: Lease, billing_period_start, billing_period_end, due_date, db: DbSession,
    other_charges: float = 0, water_reading_id: uuid.UUID | None = None,
) -> Invoice | None:
    if lease.billing_start_date and billing_period_start < lease.billing_start_date:
        raise BillingNotYetStartedError(
            f"This lease's billing start date is {lease.billing_start_date}; "
            f"can't generate an invoice for a period before that."
        )

    duplicate = (
        db.query(Invoice)
        .filter(
            Invoice.lease_id == lease.id,
            extract("month", Invoice.billing_period_start) == billing_period_start.month,
            extract("year", Invoice.billing_period_start) == billing_period_start.year,
        )
        .first()
    )
    if duplicate:
        return None

    rent_amount = float(lease.unit.rent)
    garbage_amount = float(lease.unit.garbage_fee)

    water_amount = 0
    resolved_water_reading_id = water_reading_id
    if water_reading_id:
        reading = db.query(WaterReading).filter(WaterReading.id == water_reading_id).first()
        if reading and reading.unit_id == lease.unit_id:
            water_amount = float(reading.amount)
    else:
        used_reading_ids = {
            row[0] for row in db.query(Invoice.water_reading_id)
            .filter(Invoice.lease_id == lease.id, Invoice.water_reading_id.isnot(None))
            .all()
        }
        latest_reading = (
            db.query(WaterReading)
            .filter(WaterReading.unit_id == lease.unit_id)
            .order_by(WaterReading.reading_date.desc())
            .first()
        )
        if latest_reading and latest_reading.id not in used_reading_ids:
            water_amount = float(latest_reading.amount)
            resolved_water_reading_id = latest_reading.id

    last_invoice = (
        db.query(Invoice)
        .filter(Invoice.lease_id == lease.id)
        .order_by(Invoice.billing_period_start.desc())
        .first()
    )
    carried_balance = last_invoice.balance if last_invoice else float(lease.opening_balance or 0)

    is_first_invoice = last_invoice is None
    deposit_amount_for_invoice = 0.0
    if (
        is_first_invoice
        and lease.lease_origin == LeaseOrigin.new_tenancy
        and lease.deposit_billing_status == DepositBillingStatus.pending
    ):
        deposit_amount_for_invoice = float(lease.deposit_outstanding)

    invoice = Invoice(
        lease_id=lease.id,
        invoice_number=generate_invoice_number(db),
        billing_period_start=billing_period_start,
        billing_period_end=billing_period_end,
        due_date=due_date,
        rent_amount=rent_amount,
        deposit_amount=deposit_amount_for_invoice,
        garbage_amount=garbage_amount,
        water_amount=water_amount,
        other_charges=other_charges,
        water_reading_id=resolved_water_reading_id,
        carried_balance=carried_balance,
    )
    db.add(invoice)

    if deposit_amount_for_invoice > 0:
        lease.deposit_billing_status = DepositBillingStatus.invoiced

    return invoice


@router.get("/", response_model=list[InvoiceRead])
def list_invoices(db: DbSession, org: CurrentOrg, lease_id: uuid.UUID | None = Query(default=None)):
    query = _org_scoped_invoice_query(db, org.id)
    if lease_id:
        query = query.filter(Invoice.lease_id == lease_id)
    return query.order_by(Invoice.billing_period_start.desc()).all()

@router.get("/bulk-pdf")
def download_bulk_pdf(
    db: DbSession, org: CurrentOrg,
    billing_period_start: date_type = Query(...),
    billing_period_end: date_type = Query(...),
    property_id: uuid.UUID | None = Query(default=None),
):
    """Downloads a ZIP of every invoice's PDF for the given billing period,
    optionally scoped to a single property."""
    query = _org_scoped_invoice_query(db, org.id).filter(
        Invoice.billing_period_start >= billing_period_start,
        Invoice.billing_period_start <= billing_period_end,
    )
    if property_id:
        query = query.filter(Unit.property_id == property_id)

    invoices = query.all()

    if not invoices:
        raise HTTPException(status_code=404, detail="No invoices found for that period")

    zip_buffer = BytesIO()
    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:
        for invoice in invoices:
            pdf_buffer = generate_invoice_pdf(invoice)
            tenant_name = invoice.lease.tenant.full_name.replace(" ", "_")
            filename = f"{invoice.invoice_number}_{tenant_name}.pdf"
            zip_file.writestr(filename, pdf_buffer.getvalue())

    zip_buffer.seek(0)
    zip_filename = f"invoices_{billing_period_start}_to_{billing_period_end}.zip"

    return StreamingResponse(
        zip_buffer,
        media_type="application/zip",
        headers={"Content-Disposition": f'attachment; filename="{zip_filename}"'},
    )

@router.post("/generate-monthly", response_model=BulkInvoiceResult)
def generate_monthly_invoices(payload: BulkInvoiceGenerate, db: DbSession, org: CurrentOrg):
    """One invoice per active lease - scoped to a single property if given,
    otherwise every active lease across the organization."""
    query = (
        db.query(Lease)
        .join(Unit, Lease.unit_id == Unit.id)
        .join(Property, Unit.property_id == Property.id)
        .filter(Lease.status == LeaseStatus.active, Property.organization_id == org.id)
    )
    if payload.property_id:
        query = query.filter(Unit.property_id == payload.property_id)

    active_leases = query.all()

    created_numbers = []
    skipped_count = 0

    for lease in active_leases:
        try:
            invoice = _create_invoice_for_lease(
                lease=lease,
                billing_period_start=payload.billing_period_start,
                billing_period_end=payload.billing_period_end,
                due_date=payload.due_date,
                db=db,
            )
        except BillingNotYetStartedError:
            skipped_count += 1
            continue

        if invoice is None:
            skipped_count += 1
        else:
            db.flush()
            created_numbers.append(invoice.invoice_number)

    db.commit()

    return BulkInvoiceResult(
        created_count=len(created_numbers),
        skipped_count=skipped_count,
        created_invoice_numbers=created_numbers,
    )

@router.post("/{invoice_id}/apply-penalty", response_model=InvoiceRead)
def apply_penalty(invoice_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    invoice = _org_scoped_invoice_query(db, org.id).filter(Invoice.id == invoice_id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")

    unit = invoice.lease.unit
    if not unit.penalty_fee or float(unit.penalty_fee) <= 0:
        raise HTTPException(status_code=400, detail="This unit has no penalty configured")

    # Use the date the tenant actually paid (earliest payment on this invoice),
    # not today's date - so a landlord who's slow to log a payment never
    # unfairly penalizes a tenant who paid on time.
    earliest_payment = (
        db.query(Payment)
        .filter(Payment.invoice_id == invoice_id)
        .order_by(Payment.payment_date.asc())
        .first()
    )
    cutoff_date = earliest_payment.payment_date if earliest_payment else date_type.today()

    grace_days = unit.penalty_grace_days or 0
    days_late = (cutoff_date - invoice.due_date).days - grace_days

    if days_late <= 0:
        raise HTTPException(status_code=400, detail="This invoice isn't past its grace period yet")

    period_days = {"daily": 1, "weekly": 7, "monthly": 30}[unit.penalty_period.value]
    periods = math.ceil(days_late / period_days)
    invoice.penalty_amount = periods * float(unit.penalty_fee)
    if invoice.balance > 0:
        invoice.status = InvoiceStatus.overdue

    db.commit()
    db.refresh(invoice)
    return invoice
# ---- Email delivery - disabled for now, revisit in a future update ----
@router.get("/messaging-status")
def get_messaging_status(org: CurrentOrg):
    return {
        "whatsapp_enabled": bool(settings.twilio_account_sid and settings.twilio_auth_token),
        "sms_enabled": bool(settings.africastalking_username and settings.africastalking_api_key),
    } 

@router.get("/{invoice_id}", response_model=InvoiceRead)
def get_invoice(invoice_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    invoice = _org_scoped_invoice_query(db, org.id).filter(Invoice.id == invoice_id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return invoice


@router.post("/", response_model=InvoiceRead, status_code=201)
def create_invoice(payload: InvoiceCreate, db: DbSession, org: CurrentOrg):
    if (
        settings.trial_invoice_limit_enabled
        and org.subscription_status == "trial"
        and org.trial_invoice_count >= settings.trial_invoice_limit
    ):
        raise HTTPException(
            status_code=402,
            detail=f"Trial limit reached ({settings.trial_invoice_limit} invoices). Please subscribe to continue.",
        )

    lease = (
        db.query(Lease)
        .join(Unit, Lease.unit_id == Unit.id)
        .join(Property, Unit.property_id == Property.id)
        .filter(Lease.id == payload.lease_id, Property.organization_id == org.id)
        .first()
    )
    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")

    try:
        invoice = _create_invoice_for_lease(
            lease=lease,
            billing_period_start=payload.billing_period_start,
            billing_period_end=payload.billing_period_end,
            due_date=payload.due_date,
            db=db,
            other_charges=payload.other_charges,
            water_reading_id=payload.water_reading_id,
    )
    except BillingNotYetStartedError as e:
        raise HTTPException(status_code=400, detail=str(e))

    if invoice is None:
        raise HTTPException(status_code=409, detail="This lease already has an invoice for that month")

    if org.subscription_status == "trial":
        org.trial_invoice_count += 1

    db.commit()
    db.refresh(invoice)
    return invoice


@router.post("/{invoice_id}/bill-outstanding-deposit", response_model=InvoiceRead)
def bill_outstanding_deposit(invoice_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    """The only way a migrated tenant's historical deposit shortfall gets added
    to an invoice - always an explicit landlord action, never automatic."""
    invoice = _org_scoped_invoice_query(db, org.id).filter(Invoice.id == invoice_id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")

    lease = invoice.lease
    outstanding = lease.deposit_outstanding
    if outstanding <= 0:
        raise HTTPException(status_code=400, detail="This lease has no outstanding deposit to bill")
    if float(invoice.deposit_amount or 0) > 0:
        raise HTTPException(status_code=400, detail="This invoice already has a deposit charge")

    invoice.deposit_amount = outstanding
    lease.deposit_billing_status = DepositBillingStatus.invoiced
    db.commit()
    db.refresh(invoice)
    return invoice


@router.put("/{invoice_id}", response_model=InvoiceRead)
def update_invoice(invoice_id: uuid.UUID, payload: InvoiceUpdate, db: DbSession, org: CurrentOrg):
    invoice = _org_scoped_invoice_query(db, org.id).filter(Invoice.id == invoice_id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(invoice, field, value)

    return save(db, invoice)



@router.delete("/{invoice_id}", status_code=204)
def delete_invoice(invoice_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    invoice = _org_scoped_invoice_query(db, org.id).filter(Invoice.id == invoice_id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")

    if invoice.payments:
        raise HTTPException(status_code=409, detail="Invoice has recorded payments and can't be deleted")

    db.delete(invoice)
    db.commit()


@router.get("/{invoice_id}/pdf")
def download_invoice_pdf(invoice_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    invoice = _org_scoped_invoice_query(db, org.id).filter(Invoice.id == invoice_id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")

    pdf_buffer = generate_invoice_pdf(invoice)
    filename = f"invoice_{invoice.lease.tenant.full_name.replace(' ', '_')}_{invoice.billing_period_start}.pdf"

    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


