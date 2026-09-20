import uuid

from fastapi import APIRouter, HTTPException, Query

from app.core.database import DbSession, save
from app.core.current_org import CurrentOrg
from app.models.unit import Unit
from app.models.property import Property
from app.models.lease import Lease
from app.schemas.unit import (
    UnitCreate,
    UnitUpdate,
    UnitRead,
    UnitReadDetailed,
    UnitBulkCreate,
)


router = APIRouter(prefix="/units", tags=["units"])


@router.get("/", response_model=list[UnitRead])
def list_units(
    db: DbSession,
    org: CurrentOrg,
    property_id: uuid.UUID | None = Query(default=None),
):
    query = (
        db.query(Unit)
        .join(Property)
        .filter(Property.organization_id == org.id)
    )

    if property_id:
        query = query.filter(Unit.property_id == property_id)

    return query.all()


@router.get("/detailed", response_model=list[UnitReadDetailed])
def list_units_detailed(
    db: DbSession,
    org: CurrentOrg,
    property_id: uuid.UUID | None = Query(default=None),
):
    """Return units together with their property name."""

    query = (
        db.query(Unit)
        .join(Property)
        .filter(Property.organization_id == org.id)
    )

    if property_id:
        query = query.filter(Unit.property_id == property_id)

    units = query.all()

    return [
        UnitReadDetailed(
            **UnitRead.model_validate(unit).model_dump(),
            property_name=unit.property.name,
        )
        for unit in units
    ]


# ---------------------------------------------------------
# BULK CREATE
# This MUST remain above /{unit_id}
# ---------------------------------------------------------

@router.post("/bulk", response_model=list[UnitRead], status_code=201)
def create_units_bulk(
    payload: UnitBulkCreate,
    db: DbSession,
    org: CurrentOrg,
):
    """
    Create multiple units for one property in one transaction.

    All units are created successfully or none are created.
    """

    # 1. Confirm property exists and belongs to this organization.
    prop = (
        db.query(Property)
        .filter(
            Property.id == payload.property_id,
            Property.organization_id == org.id,
        )
        .first()
    )

    if not prop:
        raise HTTPException(
            status_code=404,
            detail="Property not found",
        )

    # 2. There must be at least one unit.
    if not payload.units:
        raise HTTPException(
            status_code=400,
            detail="At least one unit is required",
        )

    # 3. Enforce property capacity.
    existing_count = (
        db.query(Unit)
        .filter(Unit.property_id == payload.property_id)
        .count()
    )

    requested_count = len(payload.units)

    capacity = prop.number_of_rooms

    remaining_capacity = capacity - existing_count

    if requested_count > remaining_capacity:
        raise HTTPException(
            status_code=409,
            detail=(
                f"Property capacity exceeded. "
                f"This property allows {capacity} units, "
                f"already has {existing_count}, "
                f"and only {max(remaining_capacity, 0)} more can be created."
            ),
        )

    # 4. Normalize house numbers.
    requested_house_numbers = [
        item.house_number.strip()
        for item in payload.units
    ]

    # 5. Reject blank house numbers.
    if any(not number for number in requested_house_numbers):
        raise HTTPException(
            status_code=400,
            detail="House number cannot be blank",
        )

    # 6. Reject duplicate house numbers inside this request.
    normalized_numbers = [
        number.lower()
        for number in requested_house_numbers
    ]

    if len(normalized_numbers) != len(set(normalized_numbers)):
        raise HTTPException(
            status_code=409,
            detail="Duplicate house numbers found in the units being created",
        )

    # 7. Check existing units in this property.
    existing_units = (
        db.query(Unit)
        .filter(Unit.property_id == payload.property_id)
        .all()
    )

    existing_numbers = {
        unit.house_number.strip().lower()
        for unit in existing_units
    }

    duplicates = [
        number
        for number in requested_house_numbers
        if number.lower() in existing_numbers
    ]

    if duplicates:
        raise HTTPException(
            status_code=409,
            detail=(
                "These house numbers already exist: "
                + ", ".join(duplicates)
            ),
        )

    # 8. Create all units in one transaction.
    created_units = []

    try:
        for item in payload.units:
            data = item.model_dump()

            data["house_number"] = data["house_number"].strip()

            unit = Unit(
                **data,
                property_id=payload.property_id,
            )

            db.add(unit)
            created_units.append(unit)

        db.commit()

        for unit in created_units:
            db.refresh(unit)

        return created_units

    except Exception:
        db.rollback()
        raise


# ---------------------------------------------------------
# SINGLE CREATE
# ---------------------------------------------------------

@router.post("/", response_model=UnitRead, status_code=201)
def create_unit(
    payload: UnitCreate,
    db: DbSession,
    org: CurrentOrg,
):
    # Confirm property exists and belongs to organization.
    prop = (
        db.query(Property)
        .filter(
            Property.id == payload.property_id,
            Property.organization_id == org.id,
        )
        .first()
    )

    if not prop:
        raise HTTPException(
            status_code=404,
            detail="Property not found",
        )

    # Normalize house number.
    house_number = payload.house_number.strip()

    if not house_number:
        raise HTTPException(
            status_code=400,
            detail="House number cannot be blank",
        )

    # Enforce property capacity.
    existing_count = (
        db.query(Unit)
        .filter(Unit.property_id == payload.property_id)
        .count()
    )

    if existing_count >= prop.number_of_rooms:
        raise HTTPException(
            status_code=409,
            detail=(
                f"Property capacity reached. "
                f"This property allows {prop.number_of_rooms} units "
                f"and already has {existing_count}."
            ),
        )

    # Prevent duplicate house number in the same property.
    existing_units = (
        db.query(Unit)
        .filter(Unit.property_id == payload.property_id)
        .all()
    )

    duplicate = any(
        unit.house_number.strip().lower() == house_number.lower()
        for unit in existing_units
    )

    if duplicate:
        raise HTTPException(
            status_code=409,
            detail=f"Unit {house_number} already exists in this property",
        )

    data = payload.model_dump()
    data["house_number"] = house_number

    unit = Unit(**data)

    return save(db, unit)


# ---------------------------------------------------------
# GET ONE
# ---------------------------------------------------------

@router.get("/{unit_id}", response_model=UnitRead)
def get_unit(
    unit_id: uuid.UUID,
    db: DbSession,
    org: CurrentOrg,
):
    unit = (
        db.query(Unit)
        .join(Property)
        .filter(
            Unit.id == unit_id,
            Property.organization_id == org.id,
        )
        .first()
    )

    if not unit:
        raise HTTPException(
            status_code=404,
            detail="Unit not found",
        )

    return unit


# ---------------------------------------------------------
# UPDATE
# ---------------------------------------------------------

@router.put("/{unit_id}", response_model=UnitRead)
def update_unit(
    unit_id: uuid.UUID,
    payload: UnitUpdate,
    db: DbSession,
    org: CurrentOrg,
):
    unit = (
        db.query(Unit)
        .join(Property)
        .filter(
            Unit.id == unit_id,
            Property.organization_id == org.id,
        )
        .first()
    )

    if not unit:
        raise HTTPException(
            status_code=404,
            detail="Unit not found",
        )

    for field, value in payload.model_dump(
        exclude_unset=True
    ).items():
        setattr(unit, field, value)

    return save(db, unit)


# ---------------------------------------------------------
# DELETE
# ---------------------------------------------------------

@router.delete("/{unit_id}", status_code=204)
def delete_unit(
    unit_id: uuid.UUID,
    db: DbSession,
    org: CurrentOrg,
):
    unit = (
        db.query(Unit)
        .join(Property)
        .filter(
            Unit.id == unit_id,
            Property.organization_id == org.id,
        )
        .first()
    )

    if not unit:
        raise HTTPException(
            status_code=404,
            detail="Unit not found",
        )

    has_any_lease = (
        db.query(Lease)
        .filter(Lease.unit_id == unit_id)
        .first()
    )

    if has_any_lease:
        raise HTTPException(
            status_code=409,
            detail=(
                "This unit has lease history and can't be deleted - "
                "this preserves your billing records."
            ),
        )

    db.delete(unit)
    db.commit()