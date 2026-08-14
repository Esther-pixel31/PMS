import uuid
from datetime import datetime
from pydantic import BaseModel


class AdminOrgSummary(BaseModel):
    id: uuid.UUID
    name: str
    email: str | None
    created_at: datetime
    property_count: int
    tenant_count: int
    unit_count: int
    user_count: int
    subscription_plan: str
    subscription_status: str
    total_paid_to_platform: float


class AdminPlatformStats(BaseModel):
    total_organizations: int
    active_organizations: int
    trial_organizations: int
    cancelled_organizations: int
    total_properties: int
    total_units: int
    total_tenants: int
    monthly_recurring_revenue: float
    total_platform_revenue: float
    total_payments_collected: float  # tenant -> landlord volume, platform-wide


class AdminUserRead(BaseModel):
    model_config = {"from_attributes": True}

    id: uuid.UUID
    organization_id: uuid.UUID
    organization_name: str
    email: str
    full_name: str
    role: str
    is_platform_admin: bool


class SubscriptionUpdate(BaseModel):
    subscription_plan: str
    subscription_status: str


class ActivityLogRead(BaseModel):
    model_config = {"from_attributes": True}

    id: uuid.UUID
    created_at: datetime
    organization_id: uuid.UUID | None
    actor_email: str | None
    action: str
    description: str


class SettingUpdate(BaseModel):
    value: str


class SettingRead(BaseModel):
    key: str
    value: str | None