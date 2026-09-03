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
  water_rate_per_unit: number;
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

export type UnitType = "bedsitter" | "studio" | "one_bedroom" | "two_bedroom" | "three_bedroom" | "four_plus_bedroom";

export interface Unit {
  id: string;
  house_number: string;
  unit_type: UnitType | null;
  rent: number;
  garbage_fee: number;
  deposit_amount: number;
  penalty_fee_per_day: number;
  parking_fee: number;
  security_fee: number;
  internet_fee: number;
  other_recurring_fee: number;
  other_recurring_description: string | null;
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
  is_archived: boolean;
}

export interface TenantWithLease extends Tenant {
  lease_id: string;
}


export interface WaterReading {
  id: string;
  unit_id: string;
  reading_date: string;
  previous_reading: number;
  current_reading: number;
  rate_per_unit: number;
  consumption: number;
  amount: number;
}

export type InvoiceStatus = "unpaid" | "partially_paid" | "paid" | "overdue";

export interface Invoice {
  id: string;
  lease_id: string;
  invoice_number: string;
  billing_period_start: string;
  billing_period_end: string;
  due_date: string;
  rent_amount: number;
  garbage_amount: number;
  water_amount: number;
  other_charges: number;
  carried_balance: number;
  amount_paid: number;
  status: InvoiceStatus;
  total_amount: number;
  balance: number;
}

export type PaymentMethod = "cash" | "card" | "mpesa" | "bank_transfer";

export interface Payment {
  id: string;
  invoice_id: string;
  lease_id: string;
  amount: number;
  payment_date: string;
  method: PaymentMethod;
  reference: string | null;
}

export interface PaymentDetailed extends Payment {
  tenant_name: string;
  house_number: string;
  property_name: string;
}

export interface InvoiceForPaymentDropdown {
  id: string;
  invoice_number: string;
  tenant_name: string;
  house_number: string;
  total_amount: number;
  amount_paid: number;
  balance: number;
}

export interface BillingPreview {
  lease_id: string;
  unit_id: string;
  house_number: string;
  property_name: string;
  rent_amount: number;
  garbage_amount: number;
  water_reading_id: string | null;
  water_amount: number;
  water_previous_reading: number | null;
  water_current_reading: number | null;
  water_units_consumed: number | null;
  carried_balance: number;
  total_amount: number;
}

export type LeaseStatus = "active" | "notice_given" | "ended" | "terminated";
export type DepositStatus = "held" | "returned" | "partially_returned" | "withheld";

export interface Lease {
  id: string;
  unit_id: string;
  tenant_id: string;
  start_date: string;
  end_date: string | null;
  deposit_amount: number | null;
  status: LeaseStatus;
  notice_given_date: string | null;
  planned_move_out_date: string | null;
  deposit_status: DepositStatus;
  deposit_returned_amount: number | null;
  inspection_notes: string | null;
}

export interface LeaseDocument {
  id: string;
  lease_id: string;
  file_name: string;
  document_type: string | null;
}

export interface Expense {
  id: string;
  property_id: string;
  expense_date: string;
  category: string;
  amount: number;
  description: string | null;
}

export interface Organization {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  logo_url: string | null;
  tax_entity_type: string | null;
  tax_rate_percent: number | null;
}

export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";
export type TicketPriority = "low" | "medium" | "high";

export interface Ticket {
  id: string;
  organization_id: string;
  submitted_by_email: string;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
}

export interface TicketReply {
  id: string;
  author_email: string;
  is_admin_reply: boolean;
  message: string;
  created_at: string;
}

export interface TicketWithReplies extends Ticket {
  organization_name: string;
  replies: TicketReply[];
}

export interface AdminTicketSummary extends Ticket {
  organization_name: string;
  reply_count: number;
}