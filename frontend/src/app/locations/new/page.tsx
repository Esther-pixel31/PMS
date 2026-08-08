"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";

export default function NewLocationPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiFetch("/locations/", { method: "POST", body: JSON.stringify({ location_name: name }) });
      router.push("/locations");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add location");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <TopBar notificationCount={3} />
      <Breadcrumbs
        items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Location", href: "/locations" }, { label: "New Location" }]}
        left={<PageGreeting />}
      />

      <main className="px-8 pb-8 pt-2 max-w-lg">
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
              <MapPin size={20} className="text-blue-600" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Add a Location</h2>
              <p className="text-sm text-gray-500">Used when adding properties</p>
            </div>
          </div>

          {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Location Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Nairobi"
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-6 py-2.5 transition-colors"
              >
                {submitting ? "Adding..." : "Add Location"}
              </button>
              <button type="button" onClick={() => router.push("/locations")} className="text-gray-500 hover:text-gray-700 text-sm font-medium px-5 py-2.5">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}