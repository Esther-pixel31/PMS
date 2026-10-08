"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, MapPin, Trash2, Pencil, X } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import ConfirmModal from "@/components/ConfirmModal";
import Toast from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/lib/useToast";
import type { Location } from "@/lib/types";

export default function LocationsPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [deletingLocation, setDeletingLocation] = useState<Location | null>(null);
  const { toast, showToast, clearToast } = useToast();

  function loadData() {
    setLoading(true);
    apiFetch<Location[]>("/locations/")
      .then(setLocations)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load locations"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadData(); }, []);

  async function confirmDelete() {
    if (!deletingLocation) return;
    try {
      await apiFetch(`/locations/${deletingLocation.id}`, { method: "DELETE" });
      setLocations((prev) => prev.filter((l) => l.id !== deletingLocation.id));
      showToast("Location deleted successfully");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to delete location", "error");
    } finally {
      setDeletingLocation(null);
    }
  }

  return (
    <div>
      <TopBar />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Location" }]} left={<PageGreeting />} />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">All Locations</h2>
            <p className="text-sm text-gray-500 mt-0.5">{locations.length} locations total</p>
          </div>
          <Link href="/locations/new" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors">
            <Plus size={16} /> Add Location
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
                <div className="flex items-center gap-2">
                  <button onClick={() => setEditingLocation(loc)} className="text-gray-400 hover:text-blue-600 p-1.5">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => setDeletingLocation(loc)} className="text-gray-400 hover:text-red-600 p-1.5">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {editingLocation && (
        <EditLocationModal
          location={editingLocation}
          onClose={() => setEditingLocation(null)}
          onDone={() => { setEditingLocation(null); loadData(); showToast("Location updated successfully"); }}
        />
      )}

      {deletingLocation && (
        <ConfirmModal
          title="Delete Location"
          message={`Are you sure you want to delete "${deletingLocation.location_name}"? This can't be undone.`}
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setDeletingLocation(null)}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={clearToast} />}
    </div>
  );
}

function EditLocationModal({ location, onClose, onDone }: { location: Location; onClose: () => void; onDone: () => void }) {
  const [name, setName] = useState(location.location_name);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch(`/locations/${location.id}`, {
        method: "PUT",
        body: JSON.stringify({ location_name: name }),
      });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update location");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h3 className="font-bold text-gray-900">Edit Location</h3>
          <button onClick={onClose}><X size={18} className="text-gray-400" /></button>
        </div>
        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Location Name</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-5 py-2.5">
              {submitting ? "Saving..." : "Save Changes"}
            </button>
            <button type="button" onClick={onClose} className="text-gray-500 text-sm font-medium px-5 py-2.5">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}