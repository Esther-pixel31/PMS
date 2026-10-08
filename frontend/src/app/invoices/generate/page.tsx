"use client";

import { useEffect, useState } from "react";
import { Zap, Building2, Download, CheckCircle2 } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import { getToken } from "@/lib/auth";
import type { Property } from "@/lib/types";

interface BulkResult {
  created_count: number;
  skipped_count: number;
  created_invoice_numbers: string[];
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export default function GenerateInvoicesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [propertyId, setPropertyId] = useState("");
  const [billingStart, setBillingStart] = useState(new Date().toISOString().slice(0, 10));
  const [billingEnd, setBillingEnd] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [result, setResult] = useState<BulkResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  

  function validateDates() {
  if (!billingStart || !billingEnd) {
    setError("Please select both the billing start and billing end dates.");
    return false;
  }

  if (billingEnd < billingStart) {
    setError("Billing End cannot be earlier than Billing Start.");
    return false;
  }

  if (dueDate && dueDate < billingEnd) {
    setError("Due Date cannot be earlier than the Billing End date.");
    return false;
  }

  return true;
}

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

  const hasSingleProperty = properties.length === 1;

  async function handleGenerate(e: React.FormEvent) {
  e.preventDefault();
  setError(null);
  setResult(null);

  if (!validateDates()) return;

  setGenerating(true);
    try {
      const res = await apiFetch<BulkResult>("/invoices/generate-monthly", {
        method: "POST",
        body: JSON.stringify({
          property_id: propertyId || null,
          billing_period_start: billingStart,
          billing_period_end: billingEnd,
          due_date: dueDate,
        }),
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate invoices");
    } finally {
      setGenerating(false);
    }
  }

  async function handleDownloadZip() {
  setError(null);

  if (!validateDates()) return;

  setDownloading(true);
    try {
      const token = getToken();
      const params = new URLSearchParams({
        billing_period_start: billingStart,
        billing_period_end: billingEnd,
        ...(propertyId ? { property_id: propertyId } : {}),
      });
      const res = await fetch(`${API_BASE}/invoices/bulk-pdf?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to download ZIP");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoices_${billingStart}_to_${billingEnd}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to download ZIP");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div>
      <TopBar />
      <Breadcrumbs
        items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Invoices", href: "/invoices" }, { label: "Generate Invoices" }]}
        left={<PageGreeting />}
      />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2 max-w-2xl">
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
              <Zap size={20} className="text-blue-600" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Generate Invoices for a Property</h2>
              <p className="text-sm text-gray-500">Creates one invoice per tenant in the property automatically</p>
            </div>
          </div>

          {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

          <form onSubmit={handleGenerate} className="space-y-5">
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
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                  min={billingStart}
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
                  min={billingEnd || billingStart}
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={generating}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-6 py-2.5 transition-colors"
            >
              <Zap size={16} />
              {generating ? "Generating..." : "Generate Invoices"}
            </button>
          </form>

          {result && (
            <div className="mt-6 bg-green-50 rounded-xl p-5">
              <div className="flex items-center gap-2 text-green-700 font-semibold text-sm mb-2">
                <CheckCircle2 size={18} /> Done
              </div>
              <p className="text-sm text-green-700">
                Created {result.created_count} invoice{result.created_count !== 1 ? "s" : ""}
                {result.skipped_count > 0 && ` (skipped ${result.skipped_count} already invoiced this month)`}.
              </p>
              <button
                onClick={handleDownloadZip}
                disabled={downloading}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-5 py-2.5 mt-4 transition-colors"
              >
                <Download size={16} />
                {downloading ? "Preparing ZIP..." : "Download All as ZIP"}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}