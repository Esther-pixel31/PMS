"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Repeat, Home, User as UserIcon, Building2, Lightbulb } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import type { Property, UnitDetailed, Tenant, Lease } from "@/lib/types";

interface ActiveTenantOption {
  tenant_id: string;
  tenant_name: string;
  current_unit: string;
  current_property: string;
}

export default function RelocateTenantPage() {
  const router = useRouter();
  const [activeTenants, setActiveTenants] = useState<ActiveTenantOption[]>([]);
  const [tenantId, setTenantId] = useState("");

  const [properties, setProperties] = useState<Property[]>([]);
  const [units, setUnits] = useState<UnitDetailed[]>([]);
  const [propertyId, setPropertyId] = useState("");
  const [unitId, setUnitId] = useState("");
  const [openingBalance, setOpeningBalance] = useState("");

  const [moveDate, setMoveDate] = useState(new Date().toISOString().slice(0, 10));
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<Property[]>("/properties/").then(setProperties).catch(() => {});

    Promise.all([
      apiFetch<Tenant[]>("/tenants/"),
      apiFetch<Lease[]>("/leases/"),
      apiFetch<UnitDetailed[]>("/units/detailed"),
    ]).then(([allTenants, allLeases, allUnits]) => {
      const options: ActiveTenantOption[] = [];
      allLeases
        .filter((l) => l.status === "active")
        .forEach((lease) => {
          const tenant = allTenants.find((t) => t.id === lease.tenant_id);
          const unit = allUnits.find((u) => u.id === lease.unit_id);
          if (tenant && unit) {
            options.push({
              tenant_id: tenant.id,
              tenant_name: tenant.full_name,
              current_unit: unit.house_number,
              current_property: unit.property_name,
            });
          }
        });
      setActiveTenants(options);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!propertyId) {
      setUnits([]);
      setUnitId("");
      return;
    }
    apiFetch<UnitDetailed[]>(`/units/detailed?property_id=${propertyId}`)
      .then((all) => setUnits(all.filter((u) => u.status === "vacant")))
      .catch(() => {});
    setUnitId("");
  }, [propertyId]);

  const selectedTenant = activeTenants.find((t) => t.tenant_id === tenantId);
  const selectedUnit = units.find((u) => u.id === unitId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const params = new URLSearchParams({
        tenant_id: tenantId,
        new_unit_id: unitId,
        move_date: moveDate,
        opening_balance: openingBalance || "0",
      });
      await apiFetch(`/leases/relocate?${params.toString()}`, { method: "POST" });
      router.push("/leases");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to relocate tenant");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <TopBar notificationCount={3} />
      <Breadcrumbs
        items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Lease", href: "/leases" }, { label: "Relocate Tenant" }]}
        left={<PageGreeting />}
      />

      <main className="px-8 pb-8 pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 h-fit">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
                <Repeat size={20} className="text-blue-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">Relocate a Tenant</h2>
                <p className="text-sm text-gray-500">Ends their current lease and starts a new one, in one step</p>
              </div>
            </div>

            {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Tenant to Relocate</label>
                <select
                  required
                  value={tenantId}
                  onChange={(e) => setTenantId(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
                >
                  <option value="">Select a tenant</option>
                  {activeTenants.map((t) => (
                    <option key={t.tenant_id} value={t.tenant_id}>
                      {t.tenant_name} — currently at {t.current_property} / {t.current_unit}
                    </option>
                  ))}
                </select>
                {activeTenants.length === 0 && (
                  <p className="text-xs text-gray-400 mt-1">No tenants with an active lease found.</p>
                )}
              </div>

              <hr className="border-gray-100" />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">New Property</label>
                  <select
                    required
                    value={propertyId}
                    onChange={(e) => setPropertyId(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
                  >
                    <option value="">Select a property</option>
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">New House Number</label>
                  <select
                    required
                    value={unitId}
                    onChange={(e) => setUnitId(e.target.value)}
                    disabled={!propertyId}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white disabled:bg-gray-50"
                  >
                    <option value="">{units.length ? "Select a house number" : "No vacant units"}</option>
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>{u.house_number} — KES {u.rent.toLocaleString()}/mo</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Opening Balance (KES) <span className="text-gray-400 font-normal">— optional</span>
                </label>
                <input
                  type="number"
                  min={0}
                  value={openingBalance}
                  onChange={(e) => setOpeningBalance(e.target.value)}
                  placeholder="0"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-400 mt-1">
                  If this tenant already owed rent, water, or other charges before you started using this
                  system, enter the amount here — it will show as carried balance on their first invoice.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Move Date</label>
                <input
                  type="date"
                  required
                  value={moveDate}
                  onChange={(e) => setMoveDate(e.target.value)}
                  className="w-full md:w-1/2 border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-6 py-2.5 transition-colors"
                >
                  {submitting ? "Relocating..." : "Relocate Tenant"}
                </button>
                <button type="button" onClick={() => router.push("/leases")} className="text-gray-500 hover:text-gray-700 text-sm font-medium px-5 py-2.5">
                  Cancel
                </button>
              </div>
            </form>
          </div>

          <div className="space-y-4">
            <div className="bg-gradient-to-br from-[#0b2e6b] to-[#1a56b0] rounded-2xl p-6 text-white relative overflow-hidden">
              <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/5 rounded-full" />
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mb-4">
                  <UserIcon size={26} className="text-white" />
                </div>
                <h3 className="text-lg font-bold mb-3">{selectedTenant?.tenant_name || "Tenant"}</h3>
                <div className="space-y-2 text-sm">
                  <p className="text-blue-200 text-xs uppercase tracking-wide">From</p>
                  <div className="flex items-center gap-1.5 text-blue-100">
                    <Building2 size={14} /> {selectedTenant?.current_property || "—"} / {selectedTenant?.current_unit || "—"}
                  </div>
                  <p className="text-blue-200 text-xs uppercase tracking-wide pt-2">To</p>
                  <div className="flex items-center gap-1.5 text-blue-100">
                    <Home size={14} /> {properties.find((p) => p.id === propertyId)?.name || "—"} / {selectedUnit?.house_number || "—"}
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 text-gray-700 font-semibold text-sm mb-3">
                <Lightbulb size={16} className="text-amber-500" /> Note
              </div>
              <p className="text-sm text-gray-500">
                Their old unit becomes vacant automatically, and the new one becomes occupied — no separate
                "End Lease" step needed.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}