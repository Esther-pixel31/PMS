from pydantic import BaseModel
from app.schemas.base import ReadSchema


class TenantBase(BaseModel):
    full_name: str
    email: str | None = None
    phone: str | None = None
    id_number: str | None = None
    profession: str | None = None


class TenantCreate(TenantBase):
    pass


class TenantUpdate(BaseModel):
    full_name: str | None = None
    email: str | None = None
    phone: str | None = None
    id_number: str | None = None
    profession: str | None = None


class TenantRead(TenantBase, ReadSchema):
    is_archived: bool


class TenantReadDetailed(TenantRead):
    """Matches the old tenantsView - includes their current house via the active lease."""
    house_number: str | None = None
    property_name: str | None = None
    rent: float | None = None
    date_admitted: str | None = None  # the active lease's start_date