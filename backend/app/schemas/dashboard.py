import uuid
from datetime import date
from pydantic import BaseModel


class RevenuePoint(BaseModel):
    date: date
    amount: float


class LeaseExpiryRow(BaseModel):
    tenant_name: str
    house_number: str
    lease_end_date: date | None
    days_left: int | None
    status: str  # "upcoming" or "active"


class PropertyLocationCount(BaseModel):
    location_name: str
    property_count: int


class RecentActivity(BaseModel):
    type: str  # "property_added" | "tenant_added" | "lease_created" | "water_reading"
    title: str
    subtitle: str
    timestamp: str


class DashboardSummary(BaseModel):
    total_properties: int
    total_units: int
    occupied_units: int
    vacant_units: int
    occupancy_percent: float
    total_tenants: int
    monthly_revenue: float

    revenue_overview: list[RevenuePoint]
    lease_expiry_overview: list[LeaseExpiryRow]
    properties_by_location: list[PropertyLocationCount]
    recent_activities: list[RecentActivity]