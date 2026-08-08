"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Droplet, Home } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import type { WaterReading, UnitDetailed } from "@/lib/types";

export default function WaterReadingsPage() {
  const [readings, setReadings] = useState<WaterReading[]>([]);
  const [units, setUnits] = useState<UnitDetailed[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([apiFetch<WaterReading[]>("/water-readings/"), apiFetch<UnitDetailed[]>("/units/detailed")])
      .then(([r, u]) => {
        setReadings(r);
        setUnits(u);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load readings"))
      .finally(() => setLoading(false));
  }, []);

  function unitInfo(id: string) {
    const u = units.find((u) => u.id === id);
    return u ? `${u.property_name} - ${u.house_number}` : "-";
  }

  return (
    <div>
      <TopBar notificationCount={3} />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Water Readings" }]} left={<PageGreeting />} />

      <main className="px-8 pb-8 pt-2">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">All Water Readings</h2>
            <p className="text-sm text-gray-500 mt-0.5">{readings.length} readings recorded</p>
          </div>
          <Link
            href="/water-readings/new"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors"
          >
            <Plus size={16} />
            New Reading
          </Link>
        </div>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4 mb-4">{error}</div>}
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && readings.length === 0 && !error && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <Droplet size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No water readings yet</p>
          </div>
        )}

        {!loading && readings.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-6 py-3 font-medium">Unit</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Previous</th>
                  <th className="px-6 py-3 font-medium">Current</th>
                  <th className="px-6 py-3 font-medium">Consumed</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {readings.map((r) => (
                  <tr key={r.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 font-medium text-gray-900">
                        <Home size={14} className="text-gray-400" />
                        {unitInfo(r.unit_id)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{r.reading_date}</td>
                    <td className="px-6 py-4 text-gray-600">{r.previous_reading}</td>
                    <td className="px-6 py-4 text-gray-600">{r.current_reading}</td>
                    <td className="px-6 py-4 text-gray-600">{r.consumption}</td>
                    <td className="px-6 py-4 text-gray-900 font-medium">KES {r.amount.toLocaleString()}</td>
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