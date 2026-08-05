"""
Seeds the database with baseline data needed for the app to function -
run this once after a fresh migration, instead of manually creating
records through /docs every time the database is reset.

Usage: docker compose exec backend python -m app.seed
"""

from app.core.database import SessionLocal
from app.models.organization import Organization
from app.models.location import Location


def seed():
    db = SessionLocal()
    try:
        # Organization - only seed if none exists yet
        org = db.query(Organization).first()
        if not org:
            org = Organization(
                name="Nyumbani Homes",
                address="Nairobi, Kenya",
                phone="+254 746 932 222",
                email="estherwmmutua@gmail.com",
            )
            db.add(org)
            print(f"Created organization: {org.name}")
        else:
            print(f"Organization already exists: {org.name} - skipping")

        # Locations - only seed the ones that don't already exist
        default_locations = ["Nairobi", "Marsabit", "Mombasa"]
        existing_names = {loc.location_name for loc in db.query(Location).all()}

        for name in default_locations:
            if name not in existing_names:
                db.add(Location(location_name=name))
                print(f"Created location: {name}")
            else:
                print(f"Location already exists: {name} - skipping")

        db.commit()
        print("Seeding complete.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()