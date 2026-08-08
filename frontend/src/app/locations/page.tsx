"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, MapPin, Trash2 } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import type { Location } from "@/lib/types";

export default function LocationsPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Location[]>("/locations/")
      .then(setLocations)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load locations"))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this location?")) return;
    try {
      await apiFetch(`/locations/${id}`, { method: "DELETE" });
      setLocations((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete location");
    }
  }

  return (
    <div>
      <TopBar notificationCount={3} />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Location" }]} left={<PageGreeting />} />

      <main className="px-8 pb-8 pt-2">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">All Locations</h2>
            <p className="text-sm text-gray-500 mt-0.5">{locations.length} locations total</p>
          </div>
          <Link
            href="/locations/new"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors"
          >
            <Plus size={16} />
            Add Location
          </Link>
        </div>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4 mb-4">{error}</div>}
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && locations.length === 0 && !error && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <MapPin size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No locations yet</p>
          </div>
        )}

        {!loading && locations.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {locations.map((loc) => (
              <div key={loc.id} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center">
                    <MapPin size={16} className="text-blue-600" />
                  </div>
                  <span className="font-medium text-gray-900">{loc.location_name}</span>
                </div>
                <button onClick={() => handleDelete(loc.id)} className="text-gray-400 hover:text-red-600 p-1.5">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}