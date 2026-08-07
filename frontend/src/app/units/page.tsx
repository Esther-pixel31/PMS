"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Grid3x3, Building2, Trash2, Pencil } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import type { UnitDetailed } from "@/lib/types";

const STATUS_STYLES: Record<string, string> = {
  vacant: "bg-gray-100 text-gray-600",
  occupied: "bg-green-50 text-green-600",
  under_maintenance: "bg-amber-50 text-amber-600",
};

export default function UnitsPage() {
  const [units, setUnits] = useState<UnitDetailed[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<UnitDetailed[]>("/units/detailed")
      .then(setUnits)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load units"))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this unit? This can't be undone.")) return;
    try {
      await apiFetch(`/units/${id}`, { method: "DELETE" });
      setUnits((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete unit");
    }
  }

  return (
    <div>
      <TopBar notificationCount={3} />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Units" }]} left={<PageGreeting />} />

      <main className="px-8 pb-8 pt-2">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">All Units</h2>
            <p className="text-sm text-gray-500 mt-0.5">{units.length} house numbers total</p>
          </div>
          <Link
            href="/units/new"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors"
          >
            <Plus size={16} />
            Add Unit
          </Link>
        </div>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4 mb-4">{error}</div>}
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && units.length === 0 && !error && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <Grid3x3 size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No units yet</p>
            <p className="text-sm text-gray-400 mt-1">Add house numbers under a property to get started.</p>
          </div>
        )}

        {!loading && units.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-6 py-3 font-medium">House No.</th>
                  <th className="px-6 py-3 font-medium">Property</th>
                  <th className="px-6 py-3 font-medium">Rent</th>
                  <th className="px-6 py-3 font-medium">Garbage Fee</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {units.map((unit) => (
                  <tr key={unit.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                          <Grid3x3 size={16} className="text-blue-600" />
                        </div>
                        <span className="font-medium text-gray-900">{unit.house_number}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <Building2 size={14} className="text-gray-400" />
                        {unit.property_name}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">KES {(unit.rent ?? 0).toLocaleString()}</td>
                    <td className="px-6 py-4 text-gray-600">KES {(unit.garbage_fee ?? 0).toLocaleString()}</td>    
                    <td className="px-6 py-4">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[unit.status]}`}>
                        {unit.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button className="text-gray-400 hover:text-blue-600 p-1.5">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => handleDelete(unit.id)} className="text-gray-400 hover:text-red-600 p-1.5">
                          <Trash2 size={15} />
                        </button>
                      </div>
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