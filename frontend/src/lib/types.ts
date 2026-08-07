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