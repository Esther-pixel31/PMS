"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Receipt, Home, Droplet, Wallet, Lightbulb, Building2 } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import type { Property, TenantWithLease, BillingPreview } from "@/lib/types";

export default function NewInvoicePage() {
  const router = useRouter();
  const [properties, setProperties] = useState<Property[]>([]);
  const [tenants, setTenants] = useState<TenantWithLease[]>([]);
  const [propertyId, setPropertyId] = useState("");
  const [leaseId, setLeaseId] = useState("");
  const [preview, setPreview] = useState<BillingPreview | null>(null);
  const [billingStart, setBillingStart] = useState(new Date().toISOString().slice(0, 10));
  const [billingEnd, setBillingEnd] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<Property[]>("/properties/").then(setProperties).catch(() => {});
  }, []);

  // If the landlord only has one property, there's nothing to choose —
  // select it automatically so they don't have to click through a
  // dropdown of one.
  useEffect(() => {
    if (properties.length === 1 && !propertyId) {
      setPropertyId(properties[0].id);
    }
  }, [properties, propertyId]);

  useEffect(() => {
    if (!propertyId) {
      setTenants([]);
      setLeaseId("");
      return;
    }
    apiFetch<TenantWithLease[]>(`/properties/${propertyId}/tenants`).then(setTenants).catch(() => {});
    setLeaseId("");
    setPreview(null);
  }, [propertyId]);

  useEffect(() => {
    if (!leaseId) {
      setPreview(null);
      return;
    }
    apiFetch<BillingPreview>(`/leases/${leaseId}/billing-preview`).then(setPreview).catch(() => {});
  }, [leaseId]);

  const hasSingleProperty = properties.length === 1;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiFetch("/invoices/", {
        method: "POST",
        body: JSON.stringify({
          lease_id: leaseId,
          billing_period_start: billingStart,
          billing_period_end: billingEnd,
          due_date: dueDate,
          water_reading_id: preview?.water_reading_id || null,
        }),
      });
      router.push("/invoices");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create invoice");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <TopBar />
      <Breadcrumbs
        items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Invoices", href: "/invoices" }, { label: "New Invoice" }]}
        left={<PageGreeting />}
      />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 h-fit">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
                <Receipt size={20} className="text-blue-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">Create an Invoice</h2>
                <p className="text-sm text-gray-500">Rent, garbage, and water are filled automatically</p>
              </div>
            </div>

            {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Property</label>
                  {hasSingleProperty ? (
                    <div className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2.5 text-sm text-gray-600 flex items-center gap-1.5">
                      <Building2 size={14} className="text-gray-400" /> {properties[0].name}
                    </div>
                  ) : (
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
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Tenant</label>
                  <select
                    required
                    value={leaseId}
                    onChange={(e) => setLeaseId(e.target.value)}
                    disabled={!propertyId}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white disabled:bg-gray-50"
                  >
                    <option value="">Select a tenant</option>
                    {tenants.map((t) => (
                      <option key={t.lease_id} value={t.lease_id}>
                        {t.full_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Billing Start</label>
                  <input
                    type="date"
                    required
                    value={billingStart}
                    onChange={(e) => setBillingStart(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Billing End</label>
                  <input
                    type="date"
                    required
                    value={billingEnd}
                    onChange={(e) => setBillingEnd(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Due Date</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting || !preview}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-6 py-2.5 transition-colors"
                >
                  {submitting ? "Creating..." : "Create Invoice"}
                </button>
                <button type="button" onClick={() => router.push("/invoices")} className="text-gray-500 hover:text-gray-700 text-sm font-medium px-5 py-2.5">
                  Cancel
                </button>
              </div>
            </form>
          </div>

          <div className="space-y-4">
            <div className="bg-gradient-to-br from-[#0b2e6b] to-[#1a56b0] rounded-2xl p-6 text-white relative overflow-hidden">
              <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/5 rounded-full" />
              <div className="relative">
                <div className="flex items-center gap-2 text-blue-200 text-xs uppercase tracking-wide mb-4">
                  <Wallet size={13} /> Calculated Total
                </div>
                {!preview ? (
                  <p className="text-blue-200/60 text-sm">Select a tenant to see the calculation</p>
                ) : (
                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between"><span className="text-blue-100">Rent</span><span>KES {preview.rent_amount.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span className="text-blue-100">Garbage</span><span>KES {preview.garbage_amount.toLocaleString()}</span></div>
                    <div className="flex justify-between">
                      <span className="text-blue-100 flex items-center gap-1"><Droplet size={12} /> Water</span>
                      <span>KES {preview.water_amount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between"><span className="text-blue-100">Balance carried</span><span>KES {preview.carried_balance.toLocaleString()}</span></div>
                    <div className="flex justify-between pt-3 border-t border-white/10 text-base font-bold">
                      <span>Total Due</span><span>KES {preview.total_amount.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-blue-200 pt-2">
                      <Home size={12} /> {preview.property_name} - {preview.house_number}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 text-gray-700 font-semibold text-sm mb-3">
                <Lightbulb size={16} className="text-amber-500" /> Note
              </div>
              <p className="text-sm text-gray-500">
                Need to invoice everyone at once? Use "Generate Monthly Invoices" from the invoice list page instead.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}