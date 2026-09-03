"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Grid3x3, Building2, DollarSign, Trash, Wallet, Lightbulb, Home, Wifi, Car, Shield } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import type { Property } from "@/lib/types";

const UNIT_TYPES = [
  { value: "", label: "Not set" },
  { value: "bedsitter", label: "Bedsitter" },
  { value: "studio", label: "Studio" },
  { value: "one_bedroom", label: "1 Bedroom" },
  { value: "two_bedroom", label: "2 Bedroom" },
  { value: "three_bedroom", label: "3 Bedroom" },
  { value: "four_plus_bedroom", label: "4+ Bedroom" },
];

export default function NewUnitPage() {
  const router = useRouter();
  const [properties, setProperties] = useState<Property[]>([]);
  const [propertyId, setPropertyId] = useState("");
  const [houseNumber, setHouseNumber] = useState("");
  const [unitType, setUnitType] = useState("");
  const [rent, setRent] = useState("");
  const [garbageFee, setGarbageFee] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [parkingFee, setParkingFee] = useState("");
  const [securityFee, setSecurityFee] = useState("");
  const [internetFee, setInternetFee] = useState("");
  const [otherFee, setOtherFee] = useState("");
  const [otherDescription, setOtherDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [penaltyFeePerDay, setPenaltyFeePerDay] = useState("");
  const [penaltyGraceDays, setPenaltyGraceDays] = useState("0");

  useEffect(() => {
    apiFetch<Property[]>("/properties/").then(setProperties).catch(() => {});
  }, []);

  const selectedProperty = properties.find((p) => p.id === propertyId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await apiFetch("/units/", {
        method: "POST",
        body: JSON.stringify({
          property_id: propertyId,
          house_number: houseNumber,
          unit_type: unitType || null,
          rent: Number(rent),
          garbage_fee: Number(garbageFee || 0),
          deposit_amount: Number(depositAmount || 0),
          parking_fee: Number(parkingFee || 0),
          security_fee: Number(securityFee || 0),
          internet_fee: Number(internetFee || 0),
          other_recurring_fee: Number(otherFee || 0),
          other_recurring_description: otherDescription || null,
          penalty_fee_per_day: Number(penaltyFeePerDay || 0),
          penalty_grace_days: Number(penaltyGraceDays || 0),
        }),
      });
      router.push("/units");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create unit");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <TopBar />
      <Breadcrumbs
        items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Units", href: "/units" }, { label: "New Unit" }]}
        left={<PageGreeting />}
      />

      <main className="px-8 pb-8 pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 h-fit">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
                <Grid3x3 size={20} className="text-blue-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">Add a New Unit</h2>
                <p className="text-sm text-gray-500">A house number within a property</p>
              </div>
            </div>

            {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Property</label>
                <select
                  required
                  value={propertyId}
                  onChange={(e) => setPropertyId(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
                >
                  <option value="">Select a property</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">House Number</label>
                  <input
                    type="text"
                    required
                    value={houseNumber}
                    onChange={(e) => setHouseNumber(e.target.value)}
                    placeholder="e.g. 1A"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Unit Type</label>
                  <select
                    value={unitType}
                    onChange={(e) => setUnitType(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
                  >
                    {UNIT_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Rent (KES)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={rent}
                    onChange={(e) => setRent(e.target.value)}
                    placeholder="e.g. 10000"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Garbage Fee (KES)</label>
                  <input
                    type="number"
                    min={0}
                    value={garbageFee}
                    onChange={(e) => setGarbageFee(e.target.value)}
                    placeholder="e.g. 200"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Deposit Amount (KES)</label>
                  <input
                    type="number"
                    min={0}
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    placeholder="e.g. 10000"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="pt-2">
                <p className="text-sm font-medium text-gray-700 mb-1">Optional Utility Charges</p>
                <p className="text-xs text-gray-400 mb-3">
                  Leave blank if not applicable — e.g. leave Electricity out entirely if tenants use
                  prepaid tokens bought directly, not billed through this system.
                </p>
                <div className="pt-2">
                  <p className="text-sm font-medium text-gray-700 mb-1">Late Payment Penalty</p>
                  <p className="text-xs text-gray-400 mb-3">
                    Optional — leave at 0 if you don&apos;t charge a penalty for late rent. Only applied when you
                    manually click &quot;Apply Penalty&quot; on an overdue invoice.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Penalty per Day (KES)</label>
                      <input
                        type="number"
                        min={0}
                        value={penaltyFeePerDay}
                        onChange={(e) => setPenaltyFeePerDay(e.target.value)}
                        placeholder="e.g. 1000"
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Grace Period (days)</label>
                      <input
                        type="number"
                        min={0}
                        value={penaltyGraceDays}
                        onChange={(e) => setPenaltyGraceDays(e.target.value)}
                        placeholder="e.g. 5"
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Parking (KES)</label>
                    <input
                      type="number"
                      min={0}
                      value={parkingFee}
                      onChange={(e) => setParkingFee(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Security (KES)</label>
                    <input
                      type="number"
                      min={0}
                      value={securityFee}
                      onChange={(e) => setSecurityFee(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Internet (KES)</label>
                    <input
                      type="number"
                      min={0}
                      value={internetFee}
                      onChange={(e) => setInternetFee(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Other Recurring Charge (KES)</label>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      min={0}
                      value={otherFee}
                      onChange={(e) => setOtherFee(e.target.value)}
                      placeholder="Amount"
                      className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      value={otherDescription}
                      onChange={(e) => setOtherDescription(e.target.value)}
                      placeholder="What is this for?"
                      className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-6 py-2.5 transition-colors"
                >
                  {submitting ? "Adding..." : "Add Unit"}
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/units")}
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
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mb-4">
                  <Grid3x3 size={26} className="text-white" />
                </div>
                <h3 className="text-lg font-bold mb-1">{houseNumber || "House number"}</h3>
                <div className="flex items-center gap-1.5 text-sm text-blue-100 mb-1">
                  <Building2 size={14} />
                  {selectedProperty?.name || "Property not set"}
                </div>
                <div className="flex items-center gap-1.5 text-sm text-blue-100 mb-5">
                  <Home size={14} />
                  {UNIT_TYPES.find((t) => t.value === unitType)?.label !== "Not set" ? UNIT_TYPES.find((t) => t.value === unitType)?.label : "Unit type not set"}
                </div>
                <div className="space-y-3 pt-4 border-t border-white/10">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-blue-100">
                      <DollarSign size={15} /> Rent
                    </span>
                    <span className="font-semibold">{rent ? `KES ${Number(rent).toLocaleString()}` : "—"}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-blue-100">
                      <Trash size={15} /> Garbage Fee
                    </span>
                    <span className="font-semibold">
                      {garbageFee ? `KES ${Number(garbageFee).toLocaleString()}` : "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-blue-100">
                      <Wallet size={15} /> Deposit
                    </span>
                    <span className="font-semibold">
                      {depositAmount ? `KES ${Number(depositAmount).toLocaleString()}` : "—"}
                    </span>
                  </div>
                  {parkingFee && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-blue-100">
                        <Car size={15} /> Parking
                      </span>
                      <span className="font-semibold">KES {Number(parkingFee).toLocaleString()}</span>
                    </div>
                  )}
                  {securityFee && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-blue-100">
                        <Shield size={15} /> Security
                      </span>
                      <span className="font-semibold">KES {Number(securityFee).toLocaleString()}</span>
                    </div>
                  )}
                  {internetFee && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-blue-100">
                        <Wifi size={15} /> Internet
                      </span>
                      <span className="font-semibold">KES {Number(internetFee).toLocaleString()}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 text-gray-700 font-semibold text-sm mb-3">
                <Lightbulb size={16} className="text-amber-500" />
                Note
              </div>
              <p className="text-sm text-gray-500">
                Rent and garbage fee set here are used automatically when generating this unit&apos;s
                invoices — no need to enter them again later. The deposit amount is used only when
                admitting a tenant and is never included in invoice totals. Electricity is billed
                separately via metered readings, not set here.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}