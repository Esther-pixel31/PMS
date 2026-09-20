"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, MapPin, DoorOpen, Sparkles, Lightbulb, Droplet, Trash2, Zap, Car, Shield, Wifi, MoreHorizontal } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import type { Location } from "@/lib/types";

const SERVICES = [
  { key: "uses_water", label: "Water", icon: Droplet },
  { key: "uses_garbage", label: "Garbage / Rates", icon: Trash2 },
  { key: "uses_electricity", label: "Electricity", icon: Zap },
  { key: "uses_parking", label: "Parking", icon: Car },
  { key: "uses_security", label: "Security", icon: Shield },
  { key: "uses_internet", label: "Internet", icon: Wifi },
  { key: "uses_other_recurring", label: "Other", icon: MoreHorizontal },
] as const;

type ServiceKey = typeof SERVICES[number]["key"];

export default function NewPropertyPage() {
  const router = useRouter();
  const [locations, setLocations] = useState<Location[]>([]);
  const [name, setName] = useState("");
  const [locationId, setLocationId] = useState("");
  const [numberOfRooms, setNumberOfRooms] = useState("");
  const [waterRate, setWaterRate] = useState("130");
  const [services, setServices] = useState<Record<ServiceKey, boolean>>({
    uses_water: false,
    uses_garbage: false,
    uses_electricity: false,
    uses_parking: false,
    uses_security: false,
    uses_internet: false,
    uses_other_recurring: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<Location[]>("/locations/").then(setLocations).catch(() => {});
  }, []);

  const selectedLocationName = locations.find((l) => l.id === locationId)?.location_name;

  function toggleService(key: ServiceKey) {
    setServices((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const property = await apiFetch<{ id: string }>("/properties/", {
        method: "POST",
        body: JSON.stringify({
          name,
          location_id: locationId,
          number_of_rooms: Number(numberOfRooms),
          water_rate_per_unit: Number(waterRate),
          ...services,
        }),
      });
      router.push(`/units/new?property_id=${property.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create property");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
        <TopBar />
        <Breadcrumbs
            items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Property", href: "/properties" }, { label: "New Property" }]}
            left={<PageGreeting />}
        />
        <main className="px-8 pb-8 pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 h-fit">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
                <Building2 size={20} className="text-blue-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">Add a New Property</h2>
                <p className="text-sm text-gray-500">Fill in the details below</p>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Property Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Santon"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Location</label>
                  <select
                    required
                    value={locationId}
                    onChange={(e) => setLocationId(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
                  >
                    <option value="">Select a location</option>
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.location_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Rentable Units</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={numberOfRooms}
                    onChange={(e) => setNumberOfRooms(e.target.value)}
                    placeholder="e.g. 10"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Water Rate (KES/unit)</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={waterRate}
                  onChange={(e) => setWaterRate(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Used automatically when recording water readings for this property.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Additional Services</label>
                <p className="text-xs text-gray-400 mb-3">
                  Only checked services will show up when setting up units in this property. Rent always applies.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {SERVICES.map(({ key, label, icon: Icon }) => (
                    <label
                      key={key}
                      className={`flex items-center gap-2 border rounded-lg px-3 py-2.5 text-sm cursor-pointer transition-colors ${
                        services[key] ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={services[key]}
                        onChange={() => toggleService(key)}
                        className="rounded border-gray-300"
                      />
                      <Icon size={14} className={services[key] ? "text-blue-600" : "text-gray-400"} />
                      {label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-6 py-2.5 transition-colors"
                >
                  {submitting ? "Adding..." : "Add Property"}
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/properties")}
                  className="text-gray-500 hover:text-gray-700 text-sm font-medium px-5 py-2.5"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>

          <div className="space-y-4">
            <div className="bg-gradient-to-br from-[#0b2e6b] to-[#1a56b0] rounded-2xl p-6 text-white relative overflow-hidden">
              <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/5 rounded-full" />
              <div className="absolute -bottom-10 -left-6 w-24 h-24 bg-white/5 rounded-full" />

              <div className="relative">
                <div className="flex items-center gap-2 text-blue-200 text-xs font-medium uppercase tracking-wide mb-4">
                  <Sparkles size={13} />
                  Live Preview
                </div>

                <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mb-4">
                  <Building2 size={26} className="text-white" />
                </div>

                <h3 className="text-lg font-bold mb-1 min-h-[1.75rem]">
                  {name || <span className="text-blue-200/50">Property name</span>}
                </h3>

                <div className="flex items-center gap-1.5 text-sm text-blue-100 mb-5">
                  <MapPin size={14} />
                  {selectedLocationName || <span className="text-blue-200/50">Location not set</span>}
                </div>

                <div className="space-y-3 pt-4 border-t border-white/10">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-blue-100">
                      <DoorOpen size={15} /> Rentable Units
                    </span>
                    <span className="font-semibold">{numberOfRooms || "—"}</span>
                  </div>
                  <div className="pt-3 border-t border-white/10">
                    <span className="text-xs text-blue-200 uppercase tracking-wide">Services</span>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {SERVICES.filter((s) => services[s.key]).map((s) => (
                        <span key={s.key} className="text-xs bg-white/10 rounded-full px-2.5 py-1">
                          {s.label}
                        </span>
                      ))}
                      {SERVICES.every((s) => !services[s.key]) && (
                        <span className="text-xs text-blue-200/50">None selected</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 text-gray-700 font-semibold text-sm mb-3">
                <Lightbulb size={16} className="text-amber-500" />
                What happens next
              </div>
              <ul className="space-y-3 text-sm text-gray-500">
                <li className="flex gap-2">
                  <span className="text-blue-600 font-semibold">1.</span>
                  Save this property to add it to your portfolio.
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-600 font-semibold">2.</span>
                  You&apos;ll automatically continue to unit setup, where the required unit rows will be prepared for you.
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-600 font-semibold">3.</span>
                  Set house numbers, unit types, rent, deposits, and only the charges you selected above.
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-600 font-semibold">4.</span>
                  Once the units are ready, you can admit tenants and begin billing.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}