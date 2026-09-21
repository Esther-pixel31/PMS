import uuid
from fastapi import APIRouter, HTTPException, Query

from app.core.database import DbSession, save
from app.core.current_org import CurrentOrg
from app.models.payment import Payment
from app.models.invoice import Invoice, InvoiceStatus
from app.models.lease import Lease
from app.models.unit import Unit
from app.models.property import Property
from app.schemas.payment import PaymentCreate, PaymentUpdate, PaymentRead, InvoiceForPaymentDropdown, PaymentReadDetailed
from app.core.notifications import notify
from app.services.payment_allocation_service import (
    allocate_monthly_payment, allocate_move_in_payment,
    reverse_allocations_for_payment, recompute_deposit_status,
)

router = APIRouter(prefix="/payments", tags=["payments"])


def _org_scoped_payment_query(db: DbSession, org_id: uuid.UUID):
    return (
        db.query(Payment)
        .join(Invoice, Payment.invoice_id == Invoice.id)
        .join(Lease, Invoice.lease_id == Lease.id)
        .join(Unit, Lease.unit_id == Unit.id)
        .join(Property, Unit.property_id == Property.id)
        .filter(Property.organization_id == org_id)
    )


def _refresh_invoice_status(invoice: Invoice):
    """Recompute status from amount_paid vs total_amount. Called after any payment change."""
    if invoice.amount_paid <= 0:
        invoice.status = InvoiceStatus.unpaid
    elif invoice.balance > 0:
        invoice.status = InvoiceStatus.partially_paid
    else:
        invoice.status = InvoiceStatus.paid


@router.get("/invoices-for-dropdown", response_model=list[InvoiceForPaymentDropdown])
def list_invoices_for_dropdown(db: DbSession, org: CurrentOrg):
    """Powers the invoice-number dropdown on the payment form - shows unpaid/partial invoices with tenant name attached."""
    invoices = (
        db.query(Invoice)
        .join(Lease, Invoice.lease_id == Lease.id)
        .join(Unit, Lease.unit_id == Unit.id)
        .join(Property, Unit.property_id == Property.id)
        .filter(

            Property.organization_id == org.id,
            Invoice.status != InvoiceStatus.paid,
        )
        .order_by(Invoice.due_date)
        .all()
    )

    return [
        InvoiceForPaymentDropdown(
            id=inv.id,
            invoice_number=inv.invoice_number,
            tenant_name=inv.lease.tenant.full_name,
            house_number=inv.lease.unit.house_number,
            rent_amount=float(inv.rent_amount),
            deposit_amount=float(inv.deposit_amount or 0),
            total_amount=float(inv.total_amount),
            amount_paid=float(inv.amount_paid),
            balance=float(inv.balance),
        )
        for inv in invoices
    ]


@router.get("/", response_model=list[PaymentRead])
def list_payments(db: DbSession, org: CurrentOrg, invoice_id: uuid.UUID | None = Query(default=None)):
    query = _org_scoped_payment_query(db, org.id)
    if invoice_id:
        query = query.filter(Payment.invoice_id == invoice_id)
    return query.order_by(Payment.payment_date.desc()).all()

@router.get("/detailed", response_model=list[PaymentReadDetailed])
def list_payments_detailed(db: DbSession, org: CurrentOrg):
    payments = (
        _org_scoped_payment_query(db, org.id)
        .order_by(Payment.payment_date.desc())
        .all()
    )

    return [
        PaymentReadDetailed(
            **PaymentRead.model_validate(p).model_dump(),
            tenant_name=p.invoice.lease.tenant.full_name,
            house_number=p.invoice.lease.unit.house_number,
            property_name=p.invoice.lease.unit.property.name,
            allocations=p.allocations,
        )
        for p in payments
    ]

@router.get("/{payment_id}", response_model=PaymentRead)
def get_payment(payment_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    payment = _org_scoped_payment_query(db, org.id).filter(Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    return payment


@router.post("/", response_model=PaymentRead, status_code=201)
def create_payment(payload: PaymentCreate, db: DbSession, org: CurrentOrg):
    invoice = (
        db.query(Invoice).join(Lease, Invoice.lease_id == Lease.id)
        .join(Unit, Lease.unit_id == Unit.id).join(Property, Unit.property_id == Property.id)
        .filter(Invoice.id == payload.invoice_id, Property.organization_id == org.id)
        .first()
    )
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")

    payment = Payment(
        invoice_id=payload.invoice_id, lease_id=invoice.lease_id, amount=payload.amount,
        payment_date=payload.payment_date, method=payload.method, reference=payload.reference,
    )
    db.add(payment)
    db.flush()  # so payment.id exists for allocation rows

    is_move_in_invoice = float(invoice.deposit_amount or 0) > 0
    try:
        if is_move_in_invoice:
            allocate_move_in_payment(db, payment, invoice, payload.amount, payload.manual_allocation)
        else:
            allocate_monthly_payment(db, payment, invoice, payload.amount, org)
    except ValueError as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

    invoice.amount_paid = float(invoice.amount_paid) + payload.amount
    _refresh_invoice_status(invoice)

    if is_move_in_invoice:
        recompute_deposit_status(db, invoice.lease)

    db.commit()
    notify(db, org.id, "Payment Received",
           f"KES {payload.amount:,.2f} received from {invoice.lease.tenant.full_name}", link="/payments")
    db.refresh(payment)
    return payment



@router.put("/{payment_id}", response_model=PaymentRead)
def update_payment(payment_id: uuid.UUID, payload: PaymentUpdate, db: DbSession, org: CurrentOrg):
    payment = _org_scoped_payment_query(db, org.id).filter(Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")

    invoice = db.query(Invoice).filter(Invoice.id == payment.invoice_id).first()
    old_amount = float(payment.amount)
    updates = payload.model_dump(exclude_unset=True)
    manual_allocation = updates.pop("manual_allocation", None)

    for field, value in updates.items():
        setattr(payment, field, value)

    if "amount" in updates:
        reverse_allocations_for_payment(db, payment)
        is_move_in_invoice = float(invoice.deposit_amount or 0) > 0
        try:
            if is_move_in_invoice:
                allocate_move_in_payment(db, payment, invoice, payment.amount, manual_allocation)
            else:
                allocate_monthly_payment(db, payment, invoice, payment.amount, org)
        except ValueError as e:
            db.rollback()
            raise HTTPException(status_code=400, detail=str(e))

        invoice.amount_paid = float(invoice.amount_paid) - old_amount + payment.amount
        _refresh_invoice_status(invoice)

        if is_move_in_invoice:
            recompute_deposit_status(db, invoice.lease)

    db.commit()
    db.refresh(payment)
    return payment


@router.delete("/{payment_id}", status_code=204)
def delete_payment(payment_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    payment = _org_scoped_payment_query(db, org.id).filter(Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")

    invoice = db.query(Invoice).filter(Invoice.id == payment.invoice_id).first()
    lease = invoice.lease
    is_move_in_invoice = float(invoice.deposit_amount or 0) > 0

    invoice.amount_paid = float(invoice.amount_paid) - float(payment.amount)
    _refresh_invoice_status(invoice)

    db.delete(payment)  # cascade removes its PaymentAllocation rows automatically
    db.flush()

    if is_move_in_invoice:
        recompute_deposit_status(db, lease)

    db.commit()