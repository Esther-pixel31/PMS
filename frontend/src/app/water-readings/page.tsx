"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Droplet, Home, Pencil, X } from "lucide-react";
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
  const [editingReading, setEditingReading] = useState<WaterReading | null>(null);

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

  function isLatestReading(reading: WaterReading) {
  const unitReadings = readings.filter(
    (r) => r.unit_id === reading.unit_id
  );

  if (unitReadings.length === 0) return false;

  const latest = unitReadings.reduce((latest, current) =>
    new Date(current.reading_date) > new Date(latest.reading_date)
      ? current
      : latest
  );

  return latest.id === reading.id;
}

  return (
    <div>
      <TopBar />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Water Readings" }]} left={<PageGreeting />} />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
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
            <div className="overflow-x-auto"><table className="rtable w-full lg:min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-6 py-3 font-medium">Unit</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Previous</th>
                  <th className="px-6 py-3 font-medium">Current</th>
                  <th className="px-6 py-3 font-medium">Consumed</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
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
                    <td data-label="Date" className="px-6 py-4 text-gray-600">{r.reading_date}</td>
                    <td data-label="Previous" className="px-6 py-4 text-gray-600">{r.previous_reading}</td>
                    <td data-label="Current" className="px-6 py-4 text-gray-600">{r.current_reading}</td>
                    <td data-label="Consumed" className="px-6 py-4 text-gray-600">{r.consumption}</td>
                    <td data-label="Amount" className="px-6 py-4 text-gray-900 font-medium">KES {r.amount.toLocaleString()}</td>
                    <td data-label="Actions" className="px-6 py-4 text-right">
                      {isLatestReading(r) ? (
                        <button
                          type="button"
                          onClick={() => setEditingReading(r)}
                          className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-medium"
                          title="Edit latest reading"
                        >
                          <Pencil size={15} />
                          Edit
                        </button>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          </div>
        )}
      </main>
        {editingReading && (
          <EditWaterReadingModal
            reading={editingReading}
            unitName={unitInfo(editingReading.unit_id)}
            onClose={() => setEditingReading(null)}
            onSaved={(updatedReading) => {
              setReadings((current) =>
                current.map((reading) =>
                  reading.id === updatedReading.id
                    ? updatedReading
                    : reading
                )
              );
              setEditingReading(null);
            }}
          />
        )}
      </div>
    
  );
}

function EditWaterReadingModal({
  reading,
  unitName,
  onClose,
  onSaved,
}: {
  reading: WaterReading;
  unitName: string;
  onClose: () => void;
  onSaved: (reading: WaterReading) => void;
}) {
  const [currentReading, setCurrentReading] = useState(
    String(reading.current_reading)
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const newCurrent = Number(currentReading);
  const previous = Number(reading.previous_reading);
  const consumption =
    Number.isFinite(newCurrent) && newCurrent >= previous
      ? newCurrent - previous
      : 0;

  const amount = consumption * Number(reading.rate_per_unit);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!Number.isFinite(newCurrent)) {
      setError("Enter a valid current reading.");
      return;
    }

    if (newCurrent < previous) {
      setError(
        `Current reading cannot be less than the previous reading (${previous}).`
      );
      return;
    }

    setSubmitting(true);

    try {
      const updated = await apiFetch<WaterReading>(
        `/water-readings/${reading.id}`,
        {
          method: "PUT",
          body: JSON.stringify({
            current_reading: newCurrent,
          }),
        }
      );

      onSaved(updated);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update water reading"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              Edit Water Reading
            </h3>
            <p className="mt-1 text-sm text-gray-500">{unitName}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Reading Date
            </label>
            <input
              value={reading.reading_date}
              disabled
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Previous Reading
            </label>
            <input
              value={reading.previous_reading}
              disabled
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Current Reading
            </label>
            <input
              type="number"
              step="any"
              min={reading.previous_reading}
              value={currentReading}
              onChange={(e) => setCurrentReading(e.target.value)}
              required
              autoFocus
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Rate Per Unit
            </label>
            <input
              value={`KES ${reading.rate_per_unit}`}
              disabled
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-500"
            />
          </div>

          <div className="rounded-xl bg-gray-50 p-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">New Consumption</span>
              <span className="font-medium text-gray-900">
                {consumption}
              </span>
            </div>

            <div className="mt-2 flex justify-between text-sm">
              <span className="text-gray-500">New Amount</span>
              <span className="font-semibold text-gray-900">
                KES {amount.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}