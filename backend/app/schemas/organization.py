import uuid
from pydantic import BaseModel
from app.schemas.base import ReadSchema


class OrganizationCreate(BaseModel):
    name: str
    address: str | None = None
    phone: str | None = None
    email: str | None = None
    logo_url: str | None = None
    tax_entity_type: str | None = None
    tax_rate_percent: float | None = None


class OrganizationUpdate(BaseModel):
    name: str | None = None
    address: str | None = None
    phone: str | None = None
    email: str | None = None
    logo_url: str | None = None
    tax_entity_type: str | None = None
    tax_rate_percent: float | None = None


class OrganizationRead(ReadSchema):
    name: str
    address: str | None
    phone: str | None
    email: str | None
    logo_url: str | None
    tax_entity_type: str | None = None
    tax_rate_percent: float | None = None
