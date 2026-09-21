from pydantic import BaseModel, Field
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


class TenantActiveUnit(BaseModel):
    lease_id: str
    unit_id: str
    house_number: str
    property_name: str
    rent: float
    date_admitted: str


class TenantReadDetailed(TenantRead):
    active_units: list[TenantActiveUnit] = Field(default_factory=list)