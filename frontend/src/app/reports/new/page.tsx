"use client";

import { useEffect, useState } from "react";
import { BarChart3, Building2, User, Download } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import { getToken } from "@/lib/auth";
import type { Property, Tenant } from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export default function NewReportPage() {
  const [tab, setTab] = useState<"property" | "tenant">("property");
  const [properties, setProperties] = useState<Property[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [subjectId, setSubjectId] = useState("");
  const [startDate, setStartDate] = useState(`${new Date().getFullYear()}-01-01`);
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Property[]>("/properties/").then(setProperties).catch(() => {});
    apiFetch<Tenant[]>("/tenants/").then(setTenants).catch(() => {});
  }, []);

  async function handleDownload() {
    if (!subjectId) return;
    setError(null);
    setGenerating(true);
    try {
      const token = getToken();
      const path = tab === "property" ? `/reports/properties/${subjectId}/pdf` : `/reports/tenants/${subjectId}/pdf`;
      const res = await fetch(`${API_BASE}${path}?start_date=${startDate}&end_date=${endDate}`, {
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
      a.download = `report_${startDate}_to_${endDate}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate report");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div>
      <TopBar />
      <Breadcrumbs
        items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Reports", href: "/reports" }, { label: "New Report" }]}
        left={<PageGreeting />}
      />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2 max-w-2xl">
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
              <BarChart3 size={20} className="text-blue-600" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Generate a Report</h2>
              <p className="text-sm text-gray-500">Choose a property or tenant and a date range</p>
            </div>
          </div>

          {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

          <div className="flex gap-2 mb-6">
            <button
              onClick={() => { setTab("property"); setSubjectId(""); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${tab === "property" ? "bg-blue-600 text-white" : "bg-gray-50 text-gray-600"}`}
            >
              <Building2 size={15} /> Property
            </button>
            <button
              onClick={() => { setTab("tenant"); setSubjectId(""); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${tab === "tenant" ? "bg-blue-600 text-white" : "bg-gray-50 text-gray-600"}`}
            >
              <User size={15} /> Tenant
            </button>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{tab === "property" ? "Property" : "Tenant"}</label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
              >
                <option value="">Select {tab === "property" ? "a property" : "a tenant"}</option>
                {tab === "property"
                  ? properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)
                  : tenants.map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
              </select>
            </div>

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

            <button
              onClick={handleDownload}
              disabled={!subjectId || generating}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-6 py-2.5 transition-colors"
            >
              <Download size={16} />
              {generating ? "Generating..." : "Download Report"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}