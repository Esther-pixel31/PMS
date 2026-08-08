from typing import Annotated
from fastapi import Depends, HTTPException

from app.core.database import DbSession
from app.core.current_user import CurrentUser
from app.models.organization import Organization


def get_current_organization(db: DbSession, current_user: CurrentUser) -> Organization:
    """Every request now resolves the organization from the logged-in user's
    own organization_id - no more 'whichever org exists first'. Different
    users now correctly see only their own organization's data."""
    org = db.query(Organization).filter(Organization.id == current_user.organization_id).first()
    if not org:
        raise HTTPException(status_code=400, detail="Your account's organization could not be found")
    return org


CurrentOrg = Annotated[Organization, Depends(get_current_organization)]