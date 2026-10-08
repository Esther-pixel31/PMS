"use client";

import { useEffect, useState } from "react";
import { FileBarChart, Download, FileText, FileSpreadsheet, File } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import { getToken } from "@/lib/auth";
import type { Property } from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

type ReportKey =
  | "monthly-owner-statement" | "income-statement" | "rent-collection"
  | "occupancy" | "water-billing" | "expenses";

const REPORTS: { key: ReportKey; label: string; needsProperty: boolean; needsRange: "month" | "dates" | "none" }[] = [
  { key: "monthly-owner-statement", label: "Monthly Owner Statement", needsProperty: true, needsRange: "month" },
  { key: "income-statement", label: "Income Statement", needsProperty: true, needsRange: "dates" },
  { key: "rent-collection", label: "Rent Collection Report", needsProperty: true, needsRange: "dates" },
  { key: "occupancy", label: "Occupancy Report", needsProperty: false, needsRange: "none" },
  { key: "water-billing", label: "Water Billing Report", needsProperty: true, needsRange: "dates" },
  { key: "expenses", label: "Expense Report", needsProperty: true, needsRange: "dates" },
];

export default function StatementsPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [reportKey, setReportKey] = useState<ReportKey>("income-statement");
  const [propertyId, setPropertyId] = useState("");
  const [startDate, setStartDate] = useState(`${new Date().getFullYear()}-01-01`);
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [month, setMonth] = useState((new Date().getMonth() + 1).toString());
  const [generating, setGenerating] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Property[]>("/properties/").then(setProperties).catch(() => {});
  }, []);

  const report = REPORTS.find((r) => r.key === reportKey)!;

  async function handleDownload(fmt: "pdf" | "xlsx" | "csv") {
    setError(null);
    setGenerating(fmt);
    try {
      const token = getToken();
      const params = new URLSearchParams({ format: fmt });
      if (report.needsProperty && propertyId) params.set("property_id", propertyId);
      if (report.needsRange === "dates") {
        params.set("start_date", startDate);
        params.set("end_date", endDate);
      }
      if (report.needsRange === "month") {
        params.set("year", year);
        params.set("month", month);
      }

      const res = await fetch(`${API_BASE}/statements/${reportKey}?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.detail || `Failed to generate report (${res.status})`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${reportKey}.${fmt}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate report");
    } finally {
      setGenerating(null);
    }
  }

  return (
    <div>
      <TopBar />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Statements" }]} left={<PageGreeting />} />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2 max-w-3xl">
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
              <FileBarChart size={20} className="text-blue-600" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Generate a Statement</h2>
              <p className="text-sm text-gray-500">Choose a report type, fill in the filters, and export</p>
            </div>
          </div>

          {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Report Type</label>
              <select
                value={reportKey}
                onChange={(e) => setReportKey(e.target.value as ReportKey)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
              >
                {REPORTS.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
              </select>
            </div>

            {report.needsProperty && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Property</label>
                <select
                  value={propertyId}
                  onChange={(e) => setPropertyId(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
                >
                  <option value="">All properties</option>
                  {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            )}

            {report.needsRange === "dates" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">From</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">To</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}

            {report.needsRange === "month" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Year</label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Month</label>
                  <select
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>{new Date(2000, m - 1).toLocaleString("en-US", { month: "long" })}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => handleDownload("pdf")}
                disabled={!!generating}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-5 py-2.5 transition-colors"
              >
                <FileText size={16} /> {generating === "pdf" ? "Generating..." : "PDF"}
              </button>
              <button
                onClick={() => handleDownload("xlsx")}
                disabled={!!generating}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-5 py-2.5 transition-colors"
              >
                <FileSpreadsheet size={16} /> {generating === "xlsx" ? "Generating..." : "Excel"}
              </button>
              <button
                onClick={() => handleDownload("csv")}
                disabled={!!generating}
                className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-5 py-2.5 transition-colors"
              >
                <File size={16} /> {generating === "csv" ? "Generating..." : "CSV"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}