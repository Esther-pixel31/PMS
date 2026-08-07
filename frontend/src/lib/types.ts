export interface RevenuePoint {
  date: string;
  amount: number;
}

export interface LeaseExpiryRow {
  tenant_name: string;
  house_number: string;
  lease_end_date: string | null;
  days_left: number | null;
  status: "upcoming" | "active";
}

export interface PropertyLocationCount {
  location_name: string;
  property_count: number;
}

export interface RecentActivity {
  type: string;
  title: string;
  subtitle: string;
  timestamp: string;
}

export interface DashboardSummary {
  total_properties: number;
  total_units: number;
  occupied_units: number;
  vacant_units: number;
  occupancy_percent: number;
  total_tenants: number;
  monthly_revenue: number;
  revenue_overview: RevenuePoint[];
  lease_expiry_overview: LeaseExpiryRow[];
  properties_by_location: PropertyLocationCount[];
  recent_activities: RecentActivity[];
}

export interface Location {
  id: string;
  location_name: string;
}

export interface Property {
  id: string;
  name: string;
  number_of_rooms: number;
  num_of_bedrooms: number;
  location_id: string;
  organization_id: string;
}

export interface PropertyWithLocation extends Property {
  location_name?: string;
}

export interface Organization {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  logo_url: string | null;
}

export type UnitStatus = "vacant" | "occupied" | "under_maintenance";

export interface Unit {
  id: string;
  house_number: string;
  rent: number;
  garbage_fee: number;
  status: UnitStatus;
  property_id: string;
}

export interface UnitDetailed extends Unit {
  property_name: string;
}

export interface Tenant {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  id_number: string | null;
  profession: string | null;
}

export interface TenantWithLease extends Tenant {
  lease_id: string;
}