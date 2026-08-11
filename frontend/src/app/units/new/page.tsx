"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Grid3x3, Building2, DollarSign, Trash, Wallet, Lightbulb } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import type { Property } from "@/lib/types";

export default function NewUnitPage() {
  const router = useRouter();
  const [properties, setProperties] = useState<Property[]>([]);
  const [propertyId, setPropertyId] = useState("");
  const [houseNumber, setHouseNumber] = useState("");
  const [rent, setRent] = useState("");
  const [garbageFee, setGarbageFee] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
          rent: Number(rent),
          garbage_fee: Number(garbageFee || 0),
          deposit_amount: Number(depositAmount || 0),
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
      <TopBar notificationCount={3} />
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
                <div className="flex items-center gap-1.5 text-sm text-blue-100 mb-5">
                  <Building2 size={14} />
                  {selectedProperty?.name || "Property not set"}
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
                admitting a tenant and is never included in invoice totals.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}