"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, FileText, Home, User, LogOut } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import type { Lease, Tenant, UnitDetailed } from "@/lib/types";

const STATUS_STYLES: Record<string, string> = {
  active: "bg-green-50 text-green-600",
  ended: "bg-gray-100 text-gray-600",
  terminated: "bg-red-50 text-red-600",
};

export default function LeasesPage() {
  const [leases, setLeases] = useState<Lease[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [units, setUnits] = useState<UnitDetailed[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    try {
      const [l, t, u] = await Promise.all([
        apiFetch<Lease[]>("/leases/"),
        apiFetch<Tenant[]>("/tenants/"),
        apiFetch<UnitDetailed[]>("/units/detailed"),
      ]);
      setLeases(l);
      setTenants(t);
      setUnits(u);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load leases");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function tenantName(id: string) {
    return tenants.find((t) => t.id === id)?.full_name || "-";
  }
  function unitInfo(id: string) {
    const u = units.find((u) => u.id === id);
    return u ? `${u.property_name} - ${u.house_number}` : "-";
  }

  async function handleEndLease(id: string) {
    const endDate = prompt("Move-out date (YYYY-MM-DD):", new Date().toISOString().slice(0, 10));
    if (!endDate) return;
    try {
      await apiFetch(`/leases/${id}/end`, {
        method: "PATCH",
        body: JSON.stringify({ end_date: endDate, status: "ended" }),
      });
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to end lease");
    }
  }

  return (
    <div>
      <TopBar notificationCount={3} />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Lease" }]} left={<PageGreeting />} />

      <main className="px-8 pb-8 pt-2">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">All Leases</h2>
            <p className="text-sm text-gray-500 mt-0.5">{leases.length} leases total</p>
          </div>
          <Link
            href="/leases/new"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors"
          >
            <Plus size={16} />
            New Lease
          </Link>
        </div>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4 mb-4">{error}</div>}
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && leases.length === 0 && !error && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <FileText size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No leases yet</p>
          </div>
        )}

        {!loading && leases.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-6 py-3 font-medium">Tenant</th>
                  <th className="px-6 py-3 font-medium">Unit</th>
                  <th className="px-6 py-3 font-medium">Start Date</th>
                  <th className="px-6 py-3 font-medium">End Date</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leases.map((lease) => (
                  <tr key={lease.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 font-medium text-gray-900">
                        <User size={14} className="text-gray-400" />
                        {tenantName(lease.tenant_id)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <Home size={14} className="text-gray-400" />
                        {unitInfo(lease.unit_id)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{lease.start_date}</td>
                    <td className="px-6 py-4 text-gray-600">{lease.end_date || "-"}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[lease.status]}`}>
                        {lease.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {lease.status === "active" && (
                        <button
                          onClick={() => handleEndLease(lease.id)}
                          className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-medium ml-auto"
                        >
                          <LogOut size={13} /> End Lease
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}