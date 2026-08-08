import uuid
from fastapi import APIRouter, HTTPException, Query

from app.core.database import DbSession
from app.core.current_org import CurrentOrg
from app.models.lease import Lease
from app.models.unit import Unit
from app.models.property import Property
from app.models.water_reading import WaterReading
from app.models.invoice import Invoice
from app.schemas.billing_preview import BillingPreview

router = APIRouter(prefix="/leases", tags=["billing"])


@router.get("/{lease_id}/billing-preview", response_model=BillingPreview)
def get_billing_preview(
    lease_id: uuid.UUID,
    db: DbSession,
    org: CurrentOrg,
    water_reading_id: uuid.UUID | None = Query(default=None),
):
    """
    Everything needed to show a tenant's full billing picture before creating an
    invoice: rent, garbage, latest water reading, and outstanding balance - with
    the total pre-calculated. This is a read-only preview; it saves nothing.
    """
    lease = (
        db.query(Lease)
        .join(Unit, Lease.unit_id == Unit.id)
        .join(Property, Unit.property_id == Property.id)
        .filter(Lease.id == lease_id, Property.organization_id == org.id)
        .first()
    )
    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")

    unit = lease.unit
    rent_amount = float(unit.rent)
    garbage_amount = float(unit.garbage_fee)

    reading = None
    if water_reading_id:
        reading = db.query(WaterReading).filter(
            WaterReading.id == water_reading_id,
            WaterReading.unit_id == unit.id,
        ).first()
        if not reading:
            raise HTTPException(status_code=404, detail="Water reading not found for this unit")
    else:
        used_reading_ids = {
            row[0] for row in db.query(Invoice.water_reading_id)
            .filter(Invoice.lease_id == lease_id, Invoice.water_reading_id.isnot(None))
            .all()
        }
        latest_reading = (
            db.query(WaterReading)
            .filter(WaterReading.unit_id == unit.id)
            .order_by(WaterReading.reading_date.desc())
            .first()
        )
        if latest_reading and latest_reading.id not in used_reading_ids:
            reading = latest_reading

    water_amount = float(reading.amount) if reading else 0

    last_invoice = (
        db.query(Invoice)
        .filter(Invoice.lease_id == lease_id)
        .order_by(Invoice.billing_period_start.desc())
        .first()
    )
    carried_balance = float(last_invoice.balance) if last_invoice else 0

    total_amount = rent_amount + garbage_amount + water_amount + carried_balance

    return BillingPreview(
        lease_id=lease.id,
        unit_id=unit.id,
        house_number=unit.house_number,
        property_name=unit.property.name,
        rent_amount=rent_amount,
        garbage_amount=garbage_amount,
        water_reading_id=reading.id if reading else None,
        water_amount=water_amount,
        water_previous_reading=float(reading.previous_reading) if reading else None,
        water_current_reading=float(reading.current_reading) if reading else None,
        water_units_consumed=float(reading.consumption) if reading else None,
        carried_balance=carried_balance,
        total_amount=total_amount,
    )