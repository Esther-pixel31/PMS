import uuid
from datetime import date
from calendar import monthrange
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse

from app.core.database import DbSession
from app.core.current_org import CurrentOrg
from app.models.property import Property
from app.models.unit import Unit, UnitStatus
from app.models.lease import Lease
from app.models.invoice import Invoice
from app.models.payment import Payment
from app.models.expense import Expense
from app.models.water_reading import WaterReading
from app.services.report_export import export_to_csv, export_to_excel, export_to_pdf

router = APIRouter(prefix="/statements", tags=["statements"])

MEDIA_TYPES = {
    "csv": "text/csv",
    "xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "pdf": "application/pdf",
}
EXTENSIONS = {"csv": "csv", "xlsx": "xlsx", "pdf": "pdf"}


def _respond(fmt: str, filename: str, title: str, org, headers: list[str], rows: list[list], summary: list[str]):
    if fmt not in MEDIA_TYPES:
        raise HTTPException(status_code=400, detail="format must be one of: csv, xlsx, pdf")
    if fmt == "csv":
        buffer = export_to_csv(headers, rows, summary)
    elif fmt == "xlsx":
        buffer = export_to_excel(title, headers, rows, summary)
    else:
        buffer = export_to_pdf(title, org, headers, rows, summary)
    return StreamingResponse(
        buffer, media_type=MEDIA_TYPES[fmt],
        headers={"Content-Disposition": f'attachment; filename="{filename}.{EXTENSIONS[fmt]}"'},
    )


def _property_ids_for_org(db, org_id, property_id=None):
    q = db.query(Property).filter(Property.organization_id == org_id)
    if property_id:
        q = q.filter(Property.id == property_id)
    return [p.id for p in q.all()]


# ---- 1. Monthly Owner Statement ----
@router.get("/monthly-owner-statement")
def monthly_owner_statement(
    db: DbSession, org: CurrentOrg, fmt: str = Query("pdf", alias="format"),
    property_id: uuid.UUID | None = Query(default=None),
    year: int = Query(...), month: int = Query(...),
):
    prop_ids = _property_ids_for_org(db, org.id, property_id)
    period_start = date(year, month, 1)
    period_end = date(year, month, monthrange(year, month)[1])

    payments = (
        db.query(Payment).join(Invoice, Payment.invoice_id == Invoice.id)
        .join(Lease, Invoice.lease_id == Lease.id).join(Unit, Lease.unit_id == Unit.id)
        .filter(Unit.property_id.in_(prop_ids), Payment.payment_date >= period_start, Payment.payment_date <= period_end)
        .all()
    )
    expenses = db.query(Expense).filter(
        Expense.organization_id == org.id, Expense.property_id.in_(prop_ids),
        Expense.expense_date >= period_start, Expense.expense_date <= period_end,
    ).all()

    total_income = sum(float(p.amount) for p in payments)
    total_expenses = sum(float(e.amount) for e in expenses)
    net_income = total_income - total_expenses

    rows = [["Income", "", f"{total_income:,.2f}"]]
    rows += [["Expense", e.category, f"{float(e.amount):,.2f}"] for e in expenses]

    tax_line = []
    if org.tax_entity_type and org.tax_rate_percent:
        rate = float(org.tax_rate_percent) / 100
        if org.tax_entity_type == "individual":
            tax_due = total_income * rate  # gross income
            tax_line = [
                f"Tax Basis: Gross Income (Individual, {org.tax_rate_percent}%)",
                f"Estimated Tax Due: KES {tax_due:,.2f}",
            ]
        else:
            tax_due = max(net_income, 0) * rate  # net income
            tax_line = [
                f"Tax Basis: Net Income (Company, {org.tax_rate_percent}%)",
                f"Estimated Tax Due: KES {tax_due:,.2f}",
            ]

    summary = [
        f"Period: {period_start} to {period_end}",
        f"Gross Income: KES {total_income:,.2f}",
        f"Total Expenses: KES {total_expenses:,.2f}",
        f"Net Income: KES {net_income:,.2f}",
    ] + tax_line + ["Note: Tax estimate only - confirm with KRA or a licensed accountant before filing."]

    return _respond(fmt, f"owner_statement_{year}_{month}", "Monthly Owner Statement", org,
                     ["Type", "Category", "Amount (KES)"], rows, summary)

# ---- 2. Income Statement ----
@router.get("/income-statement")
def income_statement(
    db: DbSession, org: CurrentOrg, fmt: str = Query("pdf", alias="format"),
    property_id: uuid.UUID | None = Query(default=None),
    start_date: date = Query(...), end_date: date = Query(...),
):
    prop_ids = _property_ids_for_org(db, org.id, property_id)
    invoices = (
        db.query(Invoice).join(Lease, Invoice.lease_id == Lease.id).join(Unit, Lease.unit_id == Unit.id)
        .filter(Unit.property_id.in_(prop_ids), Invoice.billing_period_start >= start_date, Invoice.billing_period_start <= end_date)
        .all()
    )
    total_rent = sum(float(i.rent_amount) for i in invoices)
    total_garbage = sum(float(i.garbage_amount) for i in invoices)
    total_water = sum(float(i.water_amount) for i in invoices)
    total_other = sum(float(i.other_charges) for i in invoices)
    total_income = total_rent + total_garbage + total_water + total_other

    rows = [
        ["Rent", f"{total_rent:,.2f}"],
        ["Garbage Fees", f"{total_garbage:,.2f}"],
        ["Water Charges", f"{total_water:,.2f}"],
        ["Other Charges", f"{total_other:,.2f}"],
        ["Total Income", f"{total_income:,.2f}"],
    ]
    summary = [f"Period: {start_date} to {end_date}", f"Total Income: KES {total_income:,.2f}"]
    return _respond(fmt, f"income_statement_{start_date}_{end_date}", "Income Statement", org,
                     ["Category", "Amount (KES)"], rows, summary)


# ---- 3. Rent Collection Report ----
@router.get("/rent-collection")
def rent_collection_report(
    db: DbSession, org: CurrentOrg, fmt: str = Query("pdf", alias="format"),
    property_id: uuid.UUID | None = Query(default=None),
    start_date: date = Query(...), end_date: date = Query(...),
):
    prop_ids = _property_ids_for_org(db, org.id, property_id)
    invoices = (
        db.query(Invoice).join(Lease, Invoice.lease_id == Lease.id).join(Unit, Lease.unit_id == Unit.id)
        .filter(Unit.property_id.in_(prop_ids), Invoice.billing_period_start >= start_date, Invoice.billing_period_start <= end_date)
        .all()
    )
    rows, total_due, total_collected = [], 0.0, 0.0
    for inv in invoices:
        due, paid = float(inv.rent_amount), min(float(inv.rent_amount), float(inv.amount_paid))
        total_due += due
        total_collected += paid
        rows.append([
            inv.lease.tenant.full_name, inv.lease.unit.house_number, inv.invoice_number,
            f"{due:,.2f}", f"{paid:,.2f}", f"{due - paid:,.2f}",
        ])
    summary = [f"Period: {start_date} to {end_date}", f"Total Rent Due: KES {total_due:,.2f}",
               f"Total Collected: KES {total_collected:,.2f}", f"Outstanding: KES {total_due - total_collected:,.2f}"]
    return _respond(fmt, f"rent_collection_{start_date}_{end_date}", "Rent Collection Report", org,
                     ["Tenant", "Unit", "Invoice No.", "Rent Due", "Collected", "Outstanding"], rows, summary)


# ---- 4. Occupancy Report ----
@router.get("/occupancy")
def occupancy_report(db: DbSession, org: CurrentOrg, fmt: str = Query("pdf", alias="format")):
    properties = db.query(Property).filter(Property.organization_id == org.id).all()
    rows, total_units, total_occupied = [], 0, 0
    for prop in properties:
        units = db.query(Unit).filter(Unit.property_id == prop.id).all()
        occupied = sum(1 for u in units if u.status == UnitStatus.occupied)
        pct = round((occupied / len(units) * 100) if units else 0, 1)
        total_units += len(units)
        total_occupied += occupied
        rows.append([prop.name, len(units), occupied, len(units) - occupied, f"{pct}%"])
    overall_pct = round((total_occupied / total_units * 100) if total_units else 0, 1)
    summary = [f"Total Units: {total_units}", f"Occupied: {total_occupied}", f"Overall Occupancy: {overall_pct}%"]
    return _respond(fmt, "occupancy_report", "Occupancy Report", org,
                     ["Property", "Total Units", "Occupied", "Vacant", "Occupancy %"], rows, summary)


# ---- 5. Water Billing Report ----
@router.get("/water-billing")
def water_billing_report(
    db: DbSession, org: CurrentOrg, fmt: str = Query("pdf", alias="format"),
    property_id: uuid.UUID | None = Query(default=None),
    start_date: date = Query(...), end_date: date = Query(...),
):
    prop_ids = _property_ids_for_org(db, org.id, property_id)
    readings = (
        db.query(WaterReading).join(Unit, WaterReading.unit_id == Unit.id)
        .filter(Unit.property_id.in_(prop_ids), WaterReading.reading_date >= start_date, WaterReading.reading_date <= end_date)
        .all()
    )
    rows = [[
        r.unit.property.name, r.unit.house_number, str(r.reading_date),
        f"{r.previous_reading:.0f}", f"{r.current_reading:.0f}", f"{r.consumption:.0f}", f"{r.amount:,.2f}",
    ] for r in readings]
    total_consumed = sum(r.consumption for r in readings)
    total_billed = sum(float(r.amount) for r in readings)
    summary = [f"Period: {start_date} to {end_date}", f"Total Units Consumed: {total_consumed:.0f}",
               f"Total Billed: KES {total_billed:,.2f}"]
    return _respond(fmt, f"water_billing_{start_date}_{end_date}", "Water Billing Report", org,
                     ["Property", "Unit", "Date", "Previous", "Current", "Consumed", "Amount (KES)"], rows, summary)


# ---- 6. Expense Report ----
@router.get("/expenses")
def expense_report(
    db: DbSession, org: CurrentOrg, fmt: str = Query("pdf", alias="format"),
    property_id: uuid.UUID | None = Query(default=None),
    start_date: date = Query(...), end_date: date = Query(...),
):
    prop_ids = _property_ids_for_org(db, org.id, property_id)
    expenses = db.query(Expense).filter(
        Expense.organization_id == org.id, Expense.property_id.in_(prop_ids),
        Expense.expense_date >= start_date, Expense.expense_date <= end_date,
    ).order_by(Expense.expense_date).all()

    rows = [[
        str(e.expense_date), db.query(Property).filter(Property.id == e.property_id).first().name,
        e.category, e.description or "-", f"{float(e.amount):,.2f}",
    ] for e in expenses]
    total = sum(float(e.amount) for e in expenses)
    summary = [f"Period: {start_date} to {end_date}", f"Total Expenses: KES {total:,.2f}"]
    return _respond(fmt, f"expense_report_{start_date}_{end_date}", "Expense Report", org,
                     ["Date", "Property", "Category", "Description", "Amount (KES)"], rows, summary)