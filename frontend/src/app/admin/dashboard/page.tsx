"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Users2, Grid3x3, User, DollarSign, LogOut, ScrollText } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { clearToken } from "@/lib/auth";

interface Stats {
  total_organizations: number;
  active_organizations: number;
  trial_organizations: number;
  cancelled_organizations: number;
  total_properties: number;
  total_units: number;
  total_tenants: number;
  monthly_recurring_revenue: number;
  total_platform_revenue: number;
  total_payments_collected: number;
}

interface ActivityEntry {
  id: string;
  created_at: string;
  action: string;
  description: string;
  actor_email: string | null;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<Stats>("/admin/stats"),
      apiFetch<ActivityEntry[]>("/admin/activity-logs?limit=10"),
    ])
      .then(([s, a]) => { setStats(s); setActivity(a); })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  function handleLogout() {
    clearToken();
    router.push("/login");
  }

  return (
    <div>
      <header className="h-20 flex items-center justify-between gap-3 pl-16 pr-4 sm:pr-6 lg:px-8 bg-white border-b border-gray-100">
        <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
        <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
          <LogOut size={16} /> Log Out
        </button>
      </header>

      <main className="p-4 sm:p-6 lg:p-8 space-y-6">
        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4">{error}</div>}
        {loading && <p className="text-gray-400">Loading...</p>}

        {stats && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { icon: Building2, label: "Total Companies", value: stats.total_organizations, bg: "bg-blue-600" },
                { icon: Building2, label: "Active", value: stats.active_organizations, bg: "bg-green-600" },
                { icon: Building2, label: "Trial", value: stats.trial_organizations, bg: "bg-amber-500" },
                { icon: Building2, label: "Cancelled", value: stats.cancelled_organizations, bg: "bg-red-500" },
                { icon: Grid3x3, label: "Properties", value: stats.total_properties, bg: "bg-purple-600" },
                { icon: Users2, label: "Units", value: stats.total_units, bg: "bg-indigo-500" },
                { icon: User, label: "Tenants", value: stats.total_tenants, bg: "bg-teal-500" },
                { icon: DollarSign, label: "MRR", value: `KES ${stats.monthly_recurring_revenue.toLocaleString()}`, bg: "bg-rose-500" },
              ].map(({ icon: Icon, label, value, bg }) => (
                <div key={label} className="bg-white rounded-2xl border border-gray-100 p-5">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${bg}`}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="text-lg font-bold text-gray-900 mt-0.5">{value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <p className="text-xs text-gray-500 mb-1">Total Platform Revenue (from companies)</p>
                <p className="text-2xl font-bold text-gray-900">KES {stats.total_platform_revenue.toLocaleString()}</p>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <p className="text-xs text-gray-500 mb-1">Tenant → Landlord Volume (platform-wide)</p>
                <p className="text-2xl font-bold text-gray-900">KES {stats.total_payments_collected.toLocaleString()}</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-50 flex items-center gap-2">
                <ScrollText size={16} className="text-gray-400" />
                <h2 className="font-bold text-gray-900">Recent Activity</h2>
              </div>
              <div className="divide-y divide-gray-50">
                {activity.length === 0 && <p className="px-6 py-4 text-sm text-gray-400">No activity yet.</p>}
                {activity.map((a) => (
                  <div key={a.id} className="px-6 py-3 flex items-center justify-between text-sm">
                    <span className="text-gray-700">{a.description}</span>
                    <span className="text-gray-400 text-xs">{new Date(a.created_at).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}