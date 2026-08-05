import uuid
from datetime import date as date_type
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy import extract

from app.core.database import DbSession, save
from app.core.current_org import CurrentOrg
from app.models.invoice import Invoice
from app.models.lease import Lease
from app.models.unit import Unit
from app.models.property import Property
from app.models.water_reading import WaterReading
from app.schemas.invoice import InvoiceCreate, InvoiceUpdate, InvoiceRead
from app.services.invoice_pdf import generate_invoice_pdf

router = APIRouter(prefix="/invoices", tags=["invoices"])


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


@router.get("/", response_model=list[InvoiceRead])
def list_invoices(db: DbSession, org: CurrentOrg, lease_id: uuid.UUID | None = Query(default=None)):
    query = _org_scoped_invoice_query(db, org.id)
    if lease_id:
        query = query.filter(Invoice.lease_id == lease_id)
    return query.order_by(Invoice.billing_period_start.desc()).all()


@router.get("/{invoice_id}", response_model=InvoiceRead)
def get_invoice(invoice_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    invoice = _org_scoped_invoice_query(db, org.id).filter(Invoice.id == invoice_id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return invoice


@router.post("/", response_model=InvoiceRead, status_code=201)
def create_invoice(payload: InvoiceCreate, db: DbSession, org: CurrentOrg):
    lease = (
        db.query(Lease)
        .join(Unit, Lease.unit_id == Unit.id)
        .join(Property, Unit.property_id == Property.id)
        .filter(Lease.id == payload.lease_id, Property.organization_id == org.id)
        .first()
    )
    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")

    duplicate = (
        db.query(Invoice)
        .filter(
            Invoice.lease_id == payload.lease_id,
            extract("month", Invoice.billing_period_start) == payload.billing_period_start.month,
            extract("year", Invoice.billing_period_start) == payload.billing_period_start.year,
        )
        .first()
    )
    if duplicate:
        raise HTTPException(status_code=409, detail="This lease already has an invoice for that month")

    # Rent and garbage ALWAYS come from the unit - never entered manually
    rent_amount = float(lease.unit.rent)
    garbage_amount = float(lease.unit.garbage_fee)

    # Water ALWAYS comes from a linked water reading - never entered manually
    water_amount = 0
    if payload.water_reading_id:
        reading = db.query(WaterReading).filter(WaterReading.id == payload.water_reading_id).first()
        if not reading:
            raise HTTPException(status_code=404, detail="Water reading not found")
        if reading.unit_id != lease.unit_id:
            raise HTTPException(status_code=400, detail="That water reading doesn't belong to this lease's unit")
        water_amount = float(reading.amount)

    last_invoice = (
        db.query(Invoice)
        .filter(Invoice.lease_id == payload.lease_id)
        .order_by(Invoice.billing_period_start.desc())
        .first()
    )
    carried_balance = last_invoice.balance if last_invoice else 0

    invoice = Invoice(
        lease_id=payload.lease_id,
        invoice_number=generate_invoice_number(db),
        billing_period_start=payload.billing_period_start,
        billing_period_end=payload.billing_period_end,
        due_date=payload.due_date,
        rent_amount=rent_amount,
        garbage_amount=garbage_amount,
        water_amount=water_amount,
        other_charges=payload.other_charges,
        water_reading_id=payload.water_reading_id,
        carried_balance=carried_balance,
    )
    return save(db, invoice)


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