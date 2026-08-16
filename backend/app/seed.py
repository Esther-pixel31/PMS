"""
Seeds the database with a full example chain, end to end - so you have real
data to test against instead of manually creating everything through /docs.

Usage: docker compose exec backend python -m app.seed

Safe to re-run - checks for existing data before creating anything new.
"""

from datetime import date
from app.models.user import User, UserRole
from app.core.security import hash_password

from app.core.database import SessionLocal
from app.models.organization import Organization
from app.models.location import Location
from app.models.property import Property
from app.models.unit import Unit, UnitStatus
from app.models.tenant import Tenant
from app.models.lease import Lease, LeaseStatus
from app.models.water_reading import WaterReading
from app.models.invoice import Invoice, InvoiceStatus
from app.models.payment import Payment, PaymentMethod


def seed():
    db = SessionLocal()
    try:
        # ---- Organization ----
        org = db.query(Organization).first()
        if not org:
            org = Organization(
                name="Nyumbani Homes",
                address="Nairobi, Kenya",
                phone="+254 746 932 222",
                email="estherwmmutua@gmail.com",
            )
            db.add(org)
            db.flush()
            print(f"Created organization: {org.name}")
        else:
            print(f"Organization already exists: {org.name} - skipping")
         # ---- User (login) ----
        user = db.query(User).filter(
            User.organization_id == org.id,
            User.email == "esther@nyumbani.com",
        ).first()
        if not user:
            user = User(
                organization_id=org.id,
                email="esther@nyumbani.com",
                hashed_password=hash_password("password123"),
                full_name="Esther Mutua",
                role=UserRole.landlord,
            )
            db.add(user)
            db.flush()
            print(f"Created user: {user.email} (password: password123)")
        else:
            print(f"User already exists: {user.email} - skipping")

        # ---- Location ----
        location = db.query(Location).filter(
            Location.organization_id == org.id,
            Location.location_name == "Nairobi",
        ).first()
        if not location:
            location = Location(location_name="Nairobi", organization_id=org.id)
            db.add(location)
            db.flush()
            print(f"Created location: {location.location_name}")
        else:
            print(f"Location already exists: {location.location_name} - skipping")

        # ---- Property ----
        prop = db.query(Property).filter(
            Property.organization_id == org.id,
            Property.name == "Santon",
        ).first()
        if not prop:
            prop = Property(
                name="Santon",
                number_of_rooms=10,
                num_of_bedrooms=1,
                location_id=location.id,
                organization_id=org.id,
            )
            db.add(prop)
            db.flush()
            print(f"Created property: {prop.name}")
        else:
            print(f"Property already exists: {prop.name} - skipping")

        # ---- Unit ----
        unit = db.query(Unit).filter(
            Unit.property_id == prop.id,
            Unit.house_number == "1A",
        ).first()
        if not unit:
            unit = Unit(
                house_number="1A",
                rent=10000,
                garbage_fee=200,
                status=UnitStatus.vacant,
                property_id=prop.id,
            )
            db.add(unit)
            db.flush()
            print(f"Created unit: {unit.house_number}")
        else:
            print(f"Unit already exists: {unit.house_number} - skipping")

        # ---- Tenant ----
        tenant = db.query(Tenant).filter(
            Tenant.organization_id == org.id,
            Tenant.full_name == "Vincent Olagu",
        ).first()
        if not tenant:
            tenant = Tenant(
                full_name="Vincent Olagu",
                email="vincent.olagu@example.com",
                phone="0712345678",
                id_number="12345678",
                profession="Teacher",
                organization_id=org.id,
            )
            db.add(tenant)
            db.flush()
            print(f"Created tenant: {tenant.full_name}")
        else:
            print(f"Tenant already exists: {tenant.full_name} - skipping")

        # ---- Lease ----
        lease = db.query(Lease).filter(
            Lease.unit_id == unit.id,
            Lease.tenant_id == tenant.id,
        ).first()
        if not lease:
            lease = Lease(
                unit_id=unit.id,
                tenant_id=tenant.id,
                start_date=date(2026, 7, 1),
                deposit_amount=10000,
                status=LeaseStatus.active,
            )
            db.add(lease)
            unit.status = UnitStatus.occupied
            db.flush()
            print(f"Created lease for {tenant.full_name} at {unit.house_number}")
        else:
            print(f"Lease already exists for {tenant.full_name} - skipping")

        # ---- Water Reading ----
        reading = db.query(WaterReading).filter(
            WaterReading.unit_id == unit.id,
            WaterReading.reading_date == date(2026, 7, 31),
        ).first()
        if not reading:
            reading = WaterReading(
                unit_id=unit.id,
                reading_date=date(2026, 7, 31),
                previous_reading=602,
                current_reading=610,
                rate_per_unit=130,
            )
            db.add(reading)
            db.flush()
            print(f"Created water reading: {reading.previous_reading} -> {reading.current_reading}")
        else:
            print("Water reading already exists - skipping")

        # ---- Invoice ----
        invoice = db.query(Invoice).filter(Invoice.lease_id == lease.id).first()
        if not invoice:
            invoice = Invoice(
                lease_id=lease.id,
                invoice_number="INV202607310001",
                water_reading_id=reading.id,
                billing_period_start=date(2026, 7, 1),
                billing_period_end=date(2026, 7, 31),
                due_date=date(2026, 8, 7),
                rent_amount=float(unit.rent),
                garbage_amount=float(unit.garbage_fee),
                water_amount=float(reading.amount),
                other_charges=0,
                carried_balance=0,
                amount_paid=0,
                status=InvoiceStatus.unpaid,
            )
            db.add(invoice)
            db.flush()
            print(f"Created invoice: {invoice.invoice_number} (total: {invoice.total_amount})")
        else:
            print(f"Invoice already exists: {invoice.invoice_number} - skipping")

        # ---- Payment (partial, to demonstrate balance tracking) ----
        existing_payment = db.query(Payment).filter(Payment.invoice_id == invoice.id).first()
        if not existing_payment:
            payment_amount = 8000  # partial payment - leaves a balance on purpose
            payment = Payment(
                invoice_id=invoice.id,
                lease_id=lease.id,
                amount=payment_amount,
                payment_date=date(2026, 8, 3),
                method=PaymentMethod.mpesa,
                reference="QK7X8Y9Z1A",
            )
            db.add(payment)
            invoice.amount_paid = payment_amount
            invoice.status = InvoiceStatus.partially_paid
            db.flush()
            print(f"Created payment: {payment_amount} via M-Pesa (balance remaining: {invoice.balance})")
        else:
            print("Payment already exists - skipping")

        db.commit()
        print("\nSeeding complete. Full chain created:")
        print(f"  Organization: {org.name}")
        print(f"  Location: {location.location_name}")
        print(f"  Property: {prop.name}")
        print(f"  Unit: {unit.house_number} (rent: {unit.rent}, garbage: {unit.garbage_fee})")
        print(f"  Tenant: {tenant.full_name}")
        print(f"  Lease: active since {lease.start_date}")
        print(f"  Water Reading: {reading.previous_reading} -> {reading.current_reading} @ {reading.rate_per_unit}/unit")
        print(f"  Invoice: {invoice.invoice_number} - total {invoice.total_amount}, paid {invoice.amount_paid}, balance {invoice.balance}")
        print(f"  Login: {user.email} / password123")
    finally:
        db.close()


if __name__ == "__main__":
    seed()