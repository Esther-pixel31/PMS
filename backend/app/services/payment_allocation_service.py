from sqlalchemy import func
from app.core.database import DbSession
from app.models.payment import Payment
from app.models.invoice import Invoice
from app.models.lease import Lease, DepositBillingStatus, DepositCustodyStatus, LeaseOrigin
from app.models.payment_allocation import PaymentAllocation, ChargeType

CHARGE_FIELD_MAP = {
    ChargeType.water: "water_amount",
    ChargeType.electricity: "electricity_amount",
    ChargeType.garbage: "garbage_amount",
    ChargeType.parking: "parking_amount",
    ChargeType.security: "security_amount",
    ChargeType.internet: "internet_amount",
    ChargeType.other_recurring: "other_recurring_amount",
    ChargeType.other_charges: "other_charges",
    ChargeType.carried_balance: "carried_balance",
    ChargeType.penalty: "penalty_amount",
    ChargeType.rent: "rent_amount",
    ChargeType.deposit: "deposit_amount",
}

DEFAULT_MONTHLY_PRIORITY = [
    ChargeType.water,
    ChargeType.electricity,
    ChargeType.garbage,
    ChargeType.parking,
    ChargeType.security,
    ChargeType.internet,
    ChargeType.other_recurring,
    ChargeType.rent,
    ChargeType.penalty,
    ChargeType.other_charges,
    ChargeType.carried_balance,
]


def get_monthly_priority_order(org) -> list[ChargeType]:
    configured = getattr(org, "monthly_charge_priority", None)
    if configured:
        return [ChargeType(c) for c in configured]
    return DEFAULT_MONTHLY_PRIORITY


def _remaining_for_charge(db: DbSession, invoice: Invoice, charge_type: ChargeType) -> float:
    total_charge = float(getattr(invoice, CHARGE_FIELD_MAP[charge_type]) or 0)
    already = db.query(func.coalesce(func.sum(PaymentAllocation.amount), 0)).filter(
        PaymentAllocation.invoice_id == invoice.id,
        PaymentAllocation.charge_type == charge_type,
    ).scalar()
    return max(total_charge - float(already), 0.0)


def _add_allocation(db: DbSession, payment: Payment, invoice: Invoice, charge_type: ChargeType, amount: float):
    if amount <= 0:
        return
    db.add(PaymentAllocation(payment_id=payment.id, invoice_id=invoice.id, charge_type=charge_type, amount=amount))


def allocate_monthly_payment(db: DbSession, payment: Payment, invoice: Invoice, amount: float, org):
    remaining = amount
    for charge_type in get_monthly_priority_order(org):
        if remaining <= 0:
            break
        take = min(remaining, _remaining_for_charge(db, invoice, charge_type))
        _add_allocation(db, payment, invoice, charge_type, take)
        remaining -= take
    if remaining > 0:
        _add_allocation(db, payment, invoice, ChargeType.overpayment, remaining)


def allocate_move_in_payment(db: DbSession, payment: Payment, invoice: Invoice, amount: float,
                              manual_allocation: dict[str, float] | None = None):
    rent_remaining = _remaining_for_charge(db, invoice, ChargeType.rent)
    deposit_remaining = _remaining_for_charge(db, invoice, ChargeType.deposit)
    move_in_total = rent_remaining + deposit_remaining

    if amount >= move_in_total:
        _add_allocation(db, payment, invoice, ChargeType.rent, rent_remaining)
        _add_allocation(db, payment, invoice, ChargeType.deposit, deposit_remaining)
        leftover = amount - move_in_total
        if leftover > 0:
            org = invoice.lease.unit.property.organization
            remaining = leftover
            for charge_type in get_monthly_priority_order(org):
                if charge_type in (ChargeType.rent,):
                    continue
                if remaining <= 0:
                    break
                take = min(remaining, _remaining_for_charge(db, invoice, charge_type))
                _add_allocation(db, payment, invoice, charge_type, take)
                remaining -= take
            if remaining > 0:
                _add_allocation(db, payment, invoice, ChargeType.overpayment, remaining)
        return

    if not manual_allocation:
        raise ValueError(
            "This payment doesn't cover the full move-in amount (rent + deposit). "
            "Please specify how to split it, e.g. {\"rent\": 8000, \"deposit\": 2000}."
        )

    allowed_keys = {"rent", "deposit"}
    if not set(manual_allocation.keys()).issubset(allowed_keys):
        raise ValueError("manual_allocation for a move-in payment may only contain 'rent' and 'deposit'")

    total_specified = sum(manual_allocation.values())
    if abs(total_specified - amount) > 0.01:
        raise ValueError("manual_allocation amounts must sum to the payment amount")

    for key, value in manual_allocation.items():
        charge_type = ChargeType.rent if key == "rent" else ChargeType.deposit
        cap = rent_remaining if charge_type == ChargeType.rent else deposit_remaining
        if value > cap + 0.01:
            raise ValueError(f"Allocated {key} amount exceeds what's actually owed on this invoice")
        _add_allocation(db, payment, invoice, charge_type, value)


def reverse_allocations_for_payment(db: DbSession, payment: Payment):
    db.query(PaymentAllocation).filter(PaymentAllocation.payment_id == payment.id).delete()


def recompute_deposit_status(db: DbSession, lease: Lease):
    deposit_invoice = (
        db.query(Invoice)
        .filter(Invoice.lease_id == lease.id, Invoice.deposit_amount > 0)
        .first()
    )
    if not deposit_invoice:
        return

    paid = db.query(func.coalesce(func.sum(PaymentAllocation.amount), 0)).filter(
        PaymentAllocation.invoice_id == deposit_invoice.id,
        PaymentAllocation.charge_type == ChargeType.deposit,
    ).scalar()
    paid = float(paid)
    required = float(deposit_invoice.deposit_amount or 0)

    if paid <= 0:
        lease.deposit_billing_status = DepositBillingStatus.invoiced
        lease.deposit_custody_status = DepositCustodyStatus.not_held
        lease.deposit_held_amount = 0
    elif paid < required:
        lease.deposit_billing_status = DepositBillingStatus.invoiced
        lease.deposit_custody_status = DepositCustodyStatus.not_held
        lease.deposit_held_amount = 0
    else:
        lease.deposit_billing_status = DepositBillingStatus.paid
        lease.deposit_custody_status = DepositCustodyStatus.held
        lease.deposit_held_amount = required