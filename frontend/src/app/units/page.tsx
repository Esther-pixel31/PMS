"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Grid3x3, Building2, Trash2, Pencil, X } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import ConfirmModal from "@/components/ConfirmModal";
import Toast from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/lib/useToast";
import type { UnitDetailed, Property } from "@/lib/types";

const STATUS_STYLES: Record<string, string> = {
  vacant: "bg-gray-100 text-gray-600",
  occupied: "bg-green-50 text-green-600",
  under_maintenance: "bg-amber-50 text-amber-600",
};

export default function UnitsPage() {
  const [units, setUnits] = useState<UnitDetailed[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingUnit, setEditingUnit] = useState<UnitDetailed | null>(null);
  const [deletingUnit, setDeletingUnit] = useState<UnitDetailed | null>(null);
  const { toast, showToast, clearToast } = useToast();
  const editingProperty = editingUnit
  ? properties.find((property) => property.id === editingUnit.property_id) ?? null
  : null;

  function loadData() {
  setLoading(true);
  setError(null);

  Promise.all([
    apiFetch<UnitDetailed[]>("/units/detailed"),
    apiFetch<Property[]>("/properties/"),
  ])
    .then(([unitsData, propertiesData]) => {
      setUnits(unitsData);
      setProperties(propertiesData);
    })
    .catch((err) =>
      setError(err instanceof Error ? err.message : "Failed to load data")
    )
    .finally(() => setLoading(false));
}

  useEffect(() => { loadData(); }, []);

  async function confirmDelete() {
    if (!deletingUnit) return;
    try {
      await apiFetch(`/units/${deletingUnit.id}`, { method: "DELETE" });
      setUnits((prev) => prev.filter((u) => u.id !== deletingUnit.id));
      showToast("Unit deleted successfully");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to delete unit", "error");
    } finally {
      setDeletingUnit(null);
    }
  }

  function propertyFor(unit: UnitDetailed): Property | undefined {
    return properties.find((p) => p.id === unit.property_id);
  }

  // Only show a service column at all if at least one property in this list
  // currently uses that service — otherwise it's just empty clutter.
  const showGarbageCol = properties.some((p) => p.uses_garbage);
  const showParkingCol = properties.some((p) => p.uses_parking);
  const showSecurityCol = properties.some((p) => p.uses_security);
  const showInternetCol = properties.some((p) => p.uses_internet);
  const showOtherCol = properties.some((p) => p.uses_other_recurring);

  return (
    <div>
      <TopBar />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Units" }]} left={<PageGreeting />} />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">All Units</h2>
            <p className="text-sm text-gray-500 mt-0.5">{units.length} house numbers total</p>
          </div>
          <Link href="/units/new" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors">
            <Plus size={16} /> Add Unit
          </Link>
        </div>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4 mb-4">{error}</div>}
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && units.length === 0 && !error && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <Grid3x3 size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No units yet</p>
            <p className="text-sm text-gray-400 mt-1">Add house numbers under a property to get started.</p>
          </div>
        )}

        {!loading && units.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-x-auto">
            <table className="rtable w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-6 py-3 font-medium">House No.</th>
                  <th className="px-6 py-3 font-medium">Property</th>
                  <th className="px-6 py-3 font-medium">Rent</th>
                  <th className="px-6 py-3 font-medium">Deposit</th>
                  {showGarbageCol && <th className="px-6 py-3 font-medium">Garbage Fee</th>}
                  {showParkingCol && <th className="px-6 py-3 font-medium">Parking Fee</th>}
                  {showSecurityCol && <th className="px-6 py-3 font-medium">Security Fee</th>}
                  {showInternetCol && <th className="px-6 py-3 font-medium">Internet Fee</th>}
                  {showOtherCol && <th className="px-6 py-3 font-medium">Other Fee</th>}
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {units.map((unit) => {
                  const property = propertyFor(unit);
                  return (
                  <tr key={unit.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                          <Grid3x3 size={16} className="text-blue-600" />
                        </div>
                        <span className="font-medium text-gray-900">{unit.house_number}</span>
                      </div>
                    </td>
                    <td data-label="Property" className="px-6 py-4 text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <Building2 size={14} className="text-gray-400" /> {unit.property_name}
                      </div>
                    </td>
                    <td data-label="Rent" className="px-6 py-4 text-gray-600">KES {(unit.rent ?? 0).toLocaleString()}</td>
                    <td data-label="Deposit" className="px-6 py-4 text-gray-600">KES {(unit.deposit_amount ?? 0).toLocaleString()}</td>
                    {showGarbageCol && (
                      <td data-label="Garbage Fee" className="px-6 py-4 text-gray-600">
                        {property?.uses_garbage ? `KES ${(unit.garbage_fee ?? 0).toLocaleString()}` : <span className="text-gray-300">—</span>}
                      </td>
                    )}
                    {showParkingCol && (
                      <td data-label="Parking Fee" className="px-6 py-4 text-gray-600">
                        {property?.uses_parking ? `KES ${(unit.parking_fee ?? 0).toLocaleString()}` : <span className="text-gray-300">—</span>}
                      </td>
                    )}
                    {showSecurityCol && (
                      <td data-label="Security Fee" className="px-6 py-4 text-gray-600">
                        {property?.uses_security ? `KES ${(unit.security_fee ?? 0).toLocaleString()}` : <span className="text-gray-300">—</span>}
                      </td>
                    )}
                    {showInternetCol && (
                      <td data-label="Internet Fee" className="px-6 py-4 text-gray-600">
                        {property?.uses_internet ? `KES ${(unit.internet_fee ?? 0).toLocaleString()}` : <span className="text-gray-300">—</span>}
                      </td>
                    )}
                    {showOtherCol && (
                      <td data-label="Other Fee" className="px-6 py-4 text-gray-600">
                        {property?.uses_other_recurring ? `KES ${(unit.other_recurring_fee ?? 0).toLocaleString()}` : <span className="text-gray-300">—</span>}
                      </td>
                    )}
                    <td data-label="Status" className="px-6 py-4">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[unit.status]}`}>
                        {unit.status.replace("_", " ")}
                      </span>
                    </td>
                    <td data-label="Actions" className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => setEditingUnit(unit)} className="text-gray-400 hover:text-blue-600 p-1.5">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => setDeletingUnit(unit)} className="text-gray-400 hover:text-red-600 p-1.5">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {editingUnit && (
        <EditUnitModal
          unit={editingUnit}
          property={editingProperty}
          onClose={() => setEditingUnit(null)}
          onDone={() => { setEditingUnit(null); loadData(); showToast("Unit updated successfully"); }}
        />
      )}

      {deletingUnit && (
        <ConfirmModal
          title="Delete Unit"
          message={`Are you sure you want to delete house number "${deletingUnit.house_number}"? This can't be undone.`}
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setDeletingUnit(null)}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={clearToast} />}
    </div>
  );
}

function EditUnitModal({
  unit,
  property,
  onClose,
  onDone,
}: {
  unit: UnitDetailed;
  property: Property | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const [houseNumber, setHouseNumber] = useState(unit.house_number);
  const [rent, setRent] = useState(unit.rent.toString());
  const [garbageFee, setGarbageFee] = useState((unit.garbage_fee ?? 0).toString());
  const [depositAmount, setDepositAmount] = useState((unit.deposit_amount ?? 0).toString());
  const [penaltyFee, setPenaltyFee] = useState((unit.penalty_fee ?? 0).toString());
  const [penaltyPeriod, setPenaltyPeriod] = useState<"daily" | "weekly" | "monthly">(unit.penalty_period ?? "daily");
  const [penaltyGraceDays, setPenaltyGraceDays] = useState((unit.penalty_grace_days ?? 0).toString());
  const [parkingFee, setParkingFee] = useState((unit.parking_fee ?? 0).toString());
  const [securityFee, setSecurityFee] = useState((unit.security_fee ?? 0).toString());
  const [internetFee, setInternetFee] = useState((unit.internet_fee ?? 0).toString());
  const [otherRecurringFee, setOtherRecurringFee] = useState((unit.other_recurring_fee ?? 0).toString());
  const [otherRecurringDescription, setOtherRecurringDescription] = useState(
    unit.other_recurring_description ?? ""
  );
  const [status] = useState(unit.status);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Show a charge when the property currently uses it, or when this unit
  // already has a historical non-zero value (grandfather rule).
  const showGarbage =
    property?.uses_garbage === true || Number(unit.garbage_fee ?? 0) > 0;
  const showParking =
    property?.uses_parking === true || Number(unit.parking_fee ?? 0) > 0;
  const showSecurity =
    property?.uses_security === true || Number(unit.security_fee ?? 0) > 0;
  const showInternet =
    property?.uses_internet === true || Number(unit.internet_fee ?? 0) > 0;
  const showOtherRecurring =
    property?.uses_other_recurring === true ||
    Number(unit.other_recurring_fee ?? 0) > 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch(`/units/${unit.id}`, {
        method: "PUT",
        body: JSON.stringify({
        house_number: houseNumber,
        rent: Number(rent),
        garbage_fee: Number(garbageFee),
        deposit_amount: Number(depositAmount),
        penalty_fee: Number(penaltyFee || 0),
        penalty_period: penaltyPeriod,
        penalty_grace_days: Number(penaltyGraceDays || 0),
        parking_fee: Number(parkingFee),
        security_fee: Number(securityFee),
        internet_fee: Number(internetFee),
        other_recurring_fee: Number(otherRecurringFee),
        other_recurring_description: otherRecurringDescription.trim() || null,
      }),
      });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update unit");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h3 className="font-bold text-gray-900">Edit Unit — {unit.property_name}</h3>
          <button onClick={onClose}><X size={18} className="text-gray-400" /></button>
        </div>
        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">House Number</label>
              <input type="text" required value={houseNumber} onChange={(e) => setHouseNumber(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Status
              </label>

              <div className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2.5 text-sm text-gray-600">
                {status === "occupied"
                  ? "Occupied"
                  : status === "under_maintenance"
                    ? "Under Maintenance"
                    : "Vacant"}
              </div>

              <p className="text-xs text-gray-400 mt-1">
                Status is managed automatically by the tenancy.
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Rent (KES)</label>
              <input type="number" min={0} required value={rent} onChange={(e) => setRent(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
            </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Penalty Amount (KES)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={penaltyFee}
                  onChange={(e) => setPenaltyFee(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Enter 0 if this unit does not charge late-payment penalties.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Penalty Charged
                </label>
                <select
                  value={penaltyPeriod}
                  onChange={(e) => setPenaltyPeriod(e.target.value as "daily" | "weekly" | "monthly")}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
                >
                  <option value="daily">Per day</option>
                  <option value="weekly">Per week</option>
                  <option value="monthly">Per month</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Penalty Grace Days
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={penaltyGraceDays}
                  onChange={(e) => setPenaltyGraceDays(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Number of days after the due date before the penalty starts.
                </p>
              </div>
            {showGarbage && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Garbage / Rates (KES)</label>
                <input type="number" min={0} value={garbageFee} onChange={(e) => setGarbageFee(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
              </div>
            )}

            {showParking && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Parking Fee (KES)</label>
                <input type="number" min={0} value={parkingFee} onChange={(e) => setParkingFee(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
              </div>
            )}

            {showSecurity && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Security Fee (KES)</label>
                <input type="number" min={0} value={securityFee} onChange={(e) => setSecurityFee(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
              </div>
            )}

            {showInternet && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Internet Fee (KES)</label>
                <input type="number" min={0} value={internetFee} onChange={(e) => setInternetFee(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
              </div>
            )}

            {showOtherRecurring && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Other Recurring Fee (KES)</label>
                  <input type="number" min={0} value={otherRecurringFee} onChange={(e) => setOtherRecurringFee(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Other Fee Description</label>
                  <input type="text" value={otherRecurringDescription} onChange={(e) => setOtherRecurringDescription(e.target.value)}
                    placeholder="e.g. Cleaning fee"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                </div>
              </>
            )}

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Deposit Amount (KES)</label>
              <input type="number" min={0} value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
            </div>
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