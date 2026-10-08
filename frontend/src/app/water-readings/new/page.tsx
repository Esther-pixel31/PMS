"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Droplet, Home, Lightbulb, AlertCircle, Building2 } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import type { Property, UnitDetailed, WaterReading, Lease, Tenant } from "@/lib/types";

export default function NewWaterReadingPage() {
  const router = useRouter();
  const [properties, setProperties] = useState<Property[]>([]);
  const [units, setUnits] = useState<UnitDetailed[]>([]);
  const [propertyId, setPropertyId] = useState("");
  const [unitId, setUnitId] = useState("");
  const [readingDate, setReadingDate] = useState(new Date().toISOString().slice(0, 10));
  const [currentReading, setCurrentReading] = useState("");
  const [previousReadingInput, setPreviousReadingInput] = useState(""); // only used on first reading
  const [lastRecordedReading, setLastRecordedReading] = useState<number | null>(null); // auto-carried value
  const [isFirstReading, setIsFirstReading] = useState<boolean | null>(null); // null = not checked yet
  const [rate, setRate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [tenantName, setTenantName] = useState<string | null>(null);

  useEffect(() => {
  apiFetch<Property[]>("/properties/")
    .then((data) => {
      setProperties(data.filter((property) => property.uses_water));
    })
    .catch((err) =>
      setLoadError(
        err instanceof Error ? err.message : "Failed to load properties"
      )
    );
  }, []);

  // If only one of the landlord's properties uses water billing, there's
  // nothing to choose — select it automatically.
  useEffect(() => {
    if (properties.length === 1 && !propertyId) {
      setPropertyId(properties[0].id);
    }
  }, [properties, propertyId]);

  useEffect(() => {
    if (!propertyId) {
      setRate("");
      return;
    }

    const selectedProperty = properties.find(
      (property) => property.id === propertyId
    );

    if (selectedProperty) {
      setRate(String(selectedProperty.water_rate_per_unit));
    }
  }, [propertyId, properties]);

  useEffect(() => {
    if (!propertyId) {
      setUnits([]);
      setUnitId("");
      return;
    }
    apiFetch<UnitDetailed[]>(`/units/detailed?property_id=${propertyId}`)
      .then(setUnits)
      .catch((err) => setLoadError(err instanceof Error ? err.message : "Failed to load units"));
    setUnitId("");
  }, [propertyId]);

  useEffect(() => {
    if (!unitId) {
      setIsFirstReading(null);
      setLastRecordedReading(null);
      return;
    }
    apiFetch<WaterReading[]>(`/water-readings/?unit_id=${unitId}`)
      .then((existing) => {
        if (existing.length === 0) {
          setIsFirstReading(true);
          setLastRecordedReading(null);
        } else {
          // The list is already sorted newest-first by the backend
          setIsFirstReading(false);
          setLastRecordedReading(existing[0].current_reading);
        }
      })
      .catch((err) => setLoadError(err instanceof Error ? err.message : "Failed to check reading history"));
  }, [unitId]);

  useEffect(() => {
    if (!unitId) {
      setTenantName(null);
      return;
    }
    apiFetch<Lease[]>(`/leases/?unit_id=${unitId}`)
      .then((leases) => {
        const active = leases.find((l) => l.status === "active");
        if (!active) {
          setTenantName(null);
          return;
        }
        apiFetch<Tenant[]>("/tenants/").then((tenants) => {
          const tenant = tenants.find((t) => t.id === active.tenant_id);
          setTenantName(tenant?.full_name || null);
        });
      })
      .catch(() => setTenantName(null));
  }, [unitId]);

  const effectivePreviousReading = isFirstReading
    ? (previousReadingInput ? Number(previousReadingInput) : null)
    : lastRecordedReading;

  const consumption =
    currentReading && effectivePreviousReading !== null
      ? Number(currentReading) - effectivePreviousReading
      : null;
  const amount = consumption !== null ? consumption * Number(rate || 0) : null;
  const hasSingleProperty = properties.length === 1;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rate || Number(rate) <= 0) {
      setError("The selected property does not have a valid water rate.");
      setSubmitting(false);
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch("/water-readings/", {
        method: "POST",
        body: JSON.stringify({
          unit_id: unitId,
          reading_date: readingDate,
          current_reading: Number(currentReading),
          rate_per_unit: Number(rate),
          previous_reading: isFirstReading ? Number(previousReadingInput) : undefined,
        }),
      });
      router.push("/water-readings");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add water reading");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <TopBar />
      <Breadcrumbs
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Water Readings", href: "/water-readings" },
          { label: "New Reading" },
        ]}
        left={<PageGreeting />}
      />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 h-fit">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
                <Droplet size={20} className="text-blue-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">Record a Water Reading</h2>
                <p className="text-sm text-gray-500">Previous reading auto-fills after the first entry</p>
              </div>
            </div>

            {loadError && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{loadError}</div>}
            {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Property</label>
                  {hasSingleProperty ? (
                    <div className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2.5 text-sm text-gray-600 flex items-center gap-1.5">
                      <Building2 size={14} className="text-gray-400" /> {properties[0].name}
                    </div>
                  ) : (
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
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">House Number</label>
                  <select
                    required
                    value={unitId}
                    onChange={(e) => setUnitId(e.target.value)}
                    disabled={!propertyId}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white disabled:bg-gray-50"
                  >
                    <option value="">Select a house number</option>
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>{u.house_number}</option>
                    ))}
                  </select>
                </div>
              </div>

              {unitId && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Tenant</label>
                  <div className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2.5 text-sm text-gray-600">
                    {tenantName || "No active tenant in this unit"}
                  </div>
                </div>
              )}

              {/* Previous Reading - ALWAYS visible once a unit is selected */}
              {unitId && isFirstReading !== null && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Previous Reading {isFirstReading && <span className="text-amber-600">(first reading - enter manually)</span>}
                  </label>
                  {isFirstReading ? (
                    <input
                      type="number"
                      required
                      value={previousReadingInput}
                      onChange={(e) => setPreviousReadingInput(e.target.value)}
                      placeholder="Enter the meter's starting reading"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  ) : (
                    <input
                      type="text"
                      readOnly
                      value={lastRecordedReading ?? ""}
                      className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2.5 text-sm text-gray-600 cursor-not-allowed"
                    />
                  )}
                  {!isFirstReading && (
                    <p className="text-xs text-gray-400 mt-1">
                      Auto-filled from this unit&apos;s last recorded reading — can&apos;t be edited.
                    </p>
                  )}

                  {isFirstReading && (
                    <div className="flex gap-2 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2.5 mt-2">
                      <AlertCircle size={15} className="text-amber-500 shrink-0 mt-0.5" />
                      <p className="text-xs text-amber-700">
                        This is a one-time setup step for this unit. Enter whatever the water
                        meter currently reads — right now, today. From your <em>next</em> reading
                        onward, this field will auto-fill on its own using the number you save
                        here, so you&apos;ll never have to type it again — only the new current
                        reading each month.
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Current Reading</label>
                  <input
                    type="number"
                    required
                    value={currentReading}
                    onChange={(e) => setCurrentReading(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Rate (KES/unit)</label>
                  <input
                    type="text"
                    value={rate ? `KES ${Number(rate).toLocaleString()} / unit` : ""}
                    readOnly
                    placeholder="Select a property"
                    className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2.5 text-sm text-gray-600 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Reading Date</label>
                  <input
                    type="date"
                    required
                    value={readingDate}
                    onChange={(e) => setReadingDate(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-6 py-2.5 transition-colors"
                >
                  {submitting ? "Saving..." : "Save Reading"}
                </button>
                <button type="button" onClick={() => router.push("/water-readings")} className="text-gray-500 hover:text-gray-700 text-sm font-medium px-5 py-2.5">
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
                  <Droplet size={26} className="text-white" />
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-blue-100">Previous</span>
                    <span className="font-semibold">{effectivePreviousReading ?? "—"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-blue-100">Current</span>
                    <span className="font-semibold">{currentReading || "—"}</span>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-white/10">
                    <span className="text-blue-100">Consumption</span>
                    <span className="font-semibold">{consumption !== null ? `${consumption} units` : "—"}</span>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-white/10">
                    <span className="text-blue-100">Amount</span>
                    <span className="font-bold text-lg">{amount !== null ? `KES ${amount.toLocaleString()}` : "—"}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 text-gray-700 font-semibold text-sm mb-3">
                <Lightbulb size={16} className="text-amber-500" /> Note
              </div>
              <p className="text-sm text-gray-500">Only one reading per unit is allowed per month.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}