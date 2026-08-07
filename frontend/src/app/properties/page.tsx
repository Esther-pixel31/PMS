"use client";

import { useEffect, useState } from "react";
import { Plus, Building2, MapPin, DoorOpen, Trash2, Pencil } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import { apiFetch } from "@/lib/api";
import type { Property, Location } from "@/lib/types";
import PageGreeting from "@/components/PageGreeting";
import Link from "next/link"

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  useEffect(() => {
    loadData();
  }, []);

  function locationName(locationId: string) {
    return locations.find((l) => l.id === locationId)?.location_name || "-";
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this property? This can't be undone.")) return;
    try {
      await apiFetch(`/properties/${id}`, { method: "DELETE" });
      setProperties((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete property");
    }
  }

  return (
    <div>
      <TopBar notificationCount={3} />
      <Breadcrumbs
        items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Property" }]}
        left={<PageGreeting />}
      />      
      <main className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">All Properties</h2>
            <p className="text-sm text-gray-500 mt-0.5">{properties.length} properties total</p>
          </div>
          <Link href="/properties/new" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors">
            <Plus size={16} />
            Add Property
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4 mb-4">{error}</div>
        )}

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
                  <th className="px-6 py-3 font-medium">Rooms</th>
                  <th className="px-6 py-3 font-medium">Bedrooms per Unit</th>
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
                        <MapPin size={14} className="text-gray-400" />
                        {locationName(property.location_id)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <DoorOpen size={14} className="text-gray-400" />
                        {property.number_of_rooms}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{property.num_of_bedrooms}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button className="text-gray-400 hover:text-blue-600 p-1.5">
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(property.id)}
                          className="text-gray-400 hover:text-red-600 p-1.5"
                        >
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