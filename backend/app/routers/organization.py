import uuid
from fastapi import APIRouter, HTTPException, Depends

from app.core.database import DbSession, save
from app.core.current_org import CurrentOrg
from app.core.current_user import CurrentUser, require_role
from app.models.organization import Organization
from app.models.user import UserRole
from app.schemas.organization import OrganizationUpdate, OrganizationRead

# Users can only read/update their own organization. Listing, creating and deleting
# organizations is platform-admin work and lives in the /admin router.
router = APIRouter(prefix="/organizations", tags=["organizations"])


def _get_accessible_org(organization_id: uuid.UUID, db: DbSession, org: Organization, user) -> Organization:
    # The user's own org, or the org a platform admin is currently viewing (X-View-Org-Id).
    if organization_id not in (org.id, user.organization_id):
        raise HTTPException(status_code=404, detail="Organization not found")
    return db.query(Organization).filter(Organization.id == organization_id).first()


@router.get("/{organization_id}", response_model=OrganizationRead)
def get_organization(organization_id: uuid.UUID, db: DbSession, org: CurrentOrg, user: CurrentUser):
    return _get_accessible_org(organization_id, db, org, user)


@router.put(
    "/{organization_id}", response_model=OrganizationRead,
    dependencies=[Depends(require_role(UserRole.landlord))],
)
def update_organization(
    organization_id: uuid.UUID, payload: OrganizationUpdate, db: DbSession, org: CurrentOrg, user: CurrentUser,
):
    target = _get_accessible_org(organization_id, db, org, user)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(target, field, value)
    return save(db, target)
