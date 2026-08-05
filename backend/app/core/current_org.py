from typing import Annotated
from fastapi import Depends, HTTPException

from app.core.database import DbSession
from app.models.organization import Organization


def get_current_organization(db: DbSession) -> Organization:
    """
    Returns the organization the current request should operate under.

    TEMPORARY: until authentication exists, this returns the first
    organization found in the database. Once login/auth is built, this
    is the ONLY function that needs to change - it will read the org
    from the logged-in user's session/token instead.
    """
    org = db.query(Organization).order_by(Organization.created_at).first()
    if not org:
        raise HTTPException(
            status_code=400,
            detail="No organization has been set up yet. Create one via POST /api/v1/organizations/ first.",
        )
    return org


# Reusable dependency alias - import this instead of repeating
# `org = get_current_organization(db)` in every endpoint
CurrentOrg = Annotated[Organization, Depends(get_current_organization)]