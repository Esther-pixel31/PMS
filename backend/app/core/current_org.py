import uuid
from typing import Annotated
from fastapi import Depends, HTTPException, Header

from app.core.database import DbSession
from app.core.current_user import CurrentUser
from app.models.organization import Organization


def get_current_organization(
    db: DbSession,
    current_user: CurrentUser,
    x_view_org_id: str | None = Header(default=None),
) -> Organization:
    org_id = current_user.organization_id

    if x_view_org_id and current_user.is_platform_admin:
        try:
            org_id = uuid.UUID(x_view_org_id)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid organization id")

    org = db.query(Organization).filter(Organization.id == org_id).first()
    if not org:
        raise HTTPException(status_code=400, detail="Organization could not be found")
    return org


CurrentOrg = Annotated[Organization, Depends(get_current_organization)]