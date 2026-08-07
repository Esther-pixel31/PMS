import { Building2, DoorOpen, Users2, User, DollarSign } from "lucide-react";
import StatCard from "./StatCard";
import type { DashboardSummary } from "@/lib/types";

export default function StatCardsRow({ data }: { data: DashboardSummary }) {
  return (
    <div className="flex flex-wrap gap-4">
      <StatCard
        icon={Building2}
        iconBg="bg-blue-600"
        label="Total Properties"
        value={String(data.total_properties)}
        sublabel="All Properties"
      />
      <StatCard
        icon={DoorOpen}
        iconBg="bg-green-600"
        label="Total Units"
        value={String(data.total_units)}
        sublabel="All Units"
      />
      <StatCard
        icon={Users2}
        iconBg="bg-purple-600"
        label="Occupied Units"
        value={String(data.occupied_units)}
        sublabel={`${data.occupancy_percent}% Occupancy`}
        sublabelColor="text-green-600 font-medium"
      />
      <StatCard
        icon={User}
        iconBg="bg-amber-500"
        label="Total Tenants"
        value={String(data.total_tenants)}
        sublabel="Active Tenants"
      />
      <StatCard
        icon={DollarSign}
        iconBg="bg-teal-500"
        label="Monthly Revenue"
        value={`KES ${data.monthly_revenue.toLocaleString()}`}
        sublabel="This Month"
      />
    </div>
  );
}