"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Building2, MapPin, DoorOpen, Trash2, Pencil, X, Droplet, Trash as TrashIcon, Zap, Car, Shield, Wifi, MoreHorizontal, AlertTriangle } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import ConfirmModal from "@/components/ConfirmModal";
import Toast from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/lib/useToast";
import type { Property, Location, DisabledServiceImpact, PropertyUpdateResult } from "@/lib/types";

const SERVICES = [
  { key: "uses_water", label: "Water", icon: Droplet },
  { key: "uses_garbage", label: "Garbage / Rates", icon: TrashIcon },
  { key: "uses_electricity", label: "Electricity", icon: Zap },
  { key: "uses_parking", label: "Parking", icon: Car },
  { key: "uses_security", label: "Security", icon: Shield },
  { key: "uses_internet", label: "Internet", icon: Wifi },
  { key: "uses_other_recurring", label: "Other", icon: MoreHorizontal },
] as const;

type ServiceKey = typeof SERVICES[number]["key"];

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [deletingProperty, setDeletingProperty] = useState<Property | null>(null);
  const { toast, showToast, clearToast } = useToast();

  async function loadData() {
    setLoading(true);
    try {
      const [props, locs] = await Promise.all([
        apiFetch<Property[]>("/properties/"),
        apiFetch<Location[]>("/locations/"),
      ]);
      setProperties(props);
      setLocations(locs);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load properties");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  function locationName(locationId: string) {
    return locations.find((l) => l.id === locationId)?.location_name || "-";
  }

  async function confirmDelete() {
    if (!deletingProperty) return;
    try {
      await apiFetch(`/properties/${deletingProperty.id}`, { method: "DELETE" });
      setProperties((prev) => prev.filter((p) => p.id !== deletingProperty.id));
      showToast("Property deleted successfully");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to delete property", "error");
    } finally {
      setDeletingProperty(null);
    }
  }

  return (
    <div>
      <TopBar />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Property" }]} left={<PageGreeting />} />

      <main className="px-8 pb-8 pt-2">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">All Properties</h2>
            <p className="text-sm text-gray-500 mt-0.5">{properties.length} properties total</p>
          </div>
          <Link href="/properties/new" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors">
            <Plus size={16} /> Add Property
          </Link>
        </div>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4 mb-4">{error}</div>}
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && properties.length === 0 && !error && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <Building2 size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No properties yet</p>
            <p className="text-sm text-gray-400 mt-1">Add your first property to get started.</p>
          </div>
        )}

        {!loading && properties.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-6 py-3 font-medium">Property Name</th>
                  <th className="px-6 py-3 font-medium">Location</th>
                  <th className="px-6 py-3 font-medium">Rentable Units</th>
                  <th className="px-6 py-3 font-medium">Services</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {properties.map((property) => (
                  <tr key={property.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                          <Building2 size={16} className="text-blue-600" />
                        </div>
                        <span className="font-medium text-gray-900">{property.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <MapPin size={14} className="text-gray-400" /> {locationName(property.location_id)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <DoorOpen size={14} className="text-gray-400" /> {property.number_of_rooms}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {SERVICES.filter((s) => property[s.key]).map((s) => (
                          <span key={s.key} className="text-xs bg-gray-100 text-gray-600 rounded-full px-2 py-0.5">
                            {s.label}
                          </span>
                        ))}
                        {SERVICES.every((s) => !property[s.key]) && (
                          <span className="text-xs text-gray-300">None</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => setEditingProperty(property)} className="text-gray-400 hover:text-blue-600 p-1.5">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => setDeletingProperty(property)} className="text-gray-400 hover:text-red-600 p-1.5">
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

      {editingProperty && (
        <EditPropertyModal
          property={editingProperty}
          locations={locations}
          onClose={() => setEditingProperty(null)}
          onDone={() => { setEditingProperty(null); loadData(); showToast("Property updated successfully"); }}
        />
      )}

      {deletingProperty && (
        <ConfirmModal
          title="Delete Property"
          message={`Are you sure you want to delete "${deletingProperty.name}"? This can't be undone.`}
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setDeletingProperty(null)}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={clearToast} />}
    </div>
  );
}

function EditPropertyModal({
  property, locations, onClose, onDone,
}: { property: Property; locations: Location[]; onClose: () => void; onDone: () => void }) {
  const [name, setName] = useState(property.name);
  const [locationId, setLocationId] = useState(property.location_id);
  const [numberOfRooms, setNumberOfRooms] = useState(property.number_of_rooms.toString());
  const [waterRate, setWaterRate] = useState(property.water_rate_per_unit.toString());
  const [services, setServices] = useState<Record<ServiceKey, boolean>>({
    uses_water: property.uses_water,
    uses_garbage: property.uses_garbage,
    uses_electricity: property.uses_electricity,
    uses_parking: property.uses_parking,
    uses_security: property.uses_security,
    uses_internet: property.uses_internet,
    uses_other_recurring: property.uses_other_recurring,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingDisables, setPendingDisables] = useState<DisabledServiceImpact[] | null>(null);

  function toggleService(key: ServiceKey) {
    setServices((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function buildPayload() {
    return {
      name,
      location_id: locationId,
      number_of_rooms: Number(numberOfRooms),
      water_rate_per_unit: Number(waterRate),
      ...services,
    };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const result = await apiFetch<PropertyUpdateResult>(`/properties/${property.id}`, {
        method: "PUT",
        body: JSON.stringify(buildPayload()),
      });

      if (result.pending_disables.length > 0) {
        // Backend hasn't applied anything yet - show what would be affected
        setPendingDisables(result.pending_disables);
        setSubmitting(false);
        return;
      }

      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update property");
      setSubmitting(false);
    }
  }

  async function handleConfirmDisable() {
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch<PropertyUpdateResult>(`/properties/${property.id}?confirm_disable=true`, {
        method: "PUT",
        body: JSON.stringify(buildPayload()),
      });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update property");
    } finally {
      setSubmitting(false);
      setPendingDisables(null);
    }
  }

  const serviceLabel = (key: string) => SERVICES.find((s) => s.key === key)?.label || key;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-gray-900">Edit Property</h3>
          <button onClick={onClose}><X size={18} className="text-gray-400" /></button>
        </div>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

        {pendingDisables ? (
          <div>
            <div className="bg-amber-50 border border-amber-100 rounded-lg p-4 mb-5">
              <div className="flex items-start gap-2">
                <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
                <div className="text-sm text-amber-800">
                  <p className="font-medium mb-2">This will remove existing charges:</p>
                  <ul className="space-y-1.5">
                    {pendingDisables.map((d) => (
                      <li key={d.service}>
                        <b>{serviceLabel(d.service)}</b> fee will be set to KES 0 for {d.affected_unit_count} unit
                        {d.affected_unit_count !== 1 ? "s" : ""}: {d.unit_house_numbers.join(", ")}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleConfirmDisable}
                disabled={submitting}
                className="bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-5 py-2.5"
              >
                {submitting ? "Applying..." : "Yes, Set to Free"}
              </button>
              <button
                type="button"
                onClick={() => setPendingDisables(null)}
                className="text-gray-500 text-sm font-medium px-5 py-2.5"
              >
                Go Back
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Property Name</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Location</label>
              <select required value={locationId} onChange={(e) => setLocationId(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white">
                {locations.map((loc) => <option key={loc.id} value={loc.id}>{loc.location_name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Rentable Units</label>
                <input type="number" min={1} required value={numberOfRooms} onChange={(e) => setNumberOfRooms(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Water Rate (KES/unit)</label>
                <input
                  type="number" min={0} step="0.01" value={waterRate}
                  onChange={(e) => setWaterRate(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Additional Services</label>
              <div className="grid grid-cols-2 gap-2.5">
                {SERVICES.map(({ key, label, icon: Icon }) => (
                  <label
                    key={key}
                    className={`flex items-center gap-2 border rounded-lg px-3 py-2 text-sm cursor-pointer transition-colors ${
                      services[key] ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <input type="checkbox" checked={services[key]} onChange={() => toggleService(key)} className="rounded border-gray-300" />
                    <Icon size={14} className={services[key] ? "text-blue-600" : "text-gray-400"} />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={submitting} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-5 py-2.5">
                {submitting ? "Saving..." : "Save Changes"}
              </button>
              <button type="button" onClick={onClose} className="text-gray-500 text-sm font-medium px-5 py-2.5">Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}