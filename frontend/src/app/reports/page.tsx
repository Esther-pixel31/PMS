"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, FileBarChart, Trash2, Download, Building2, User } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import { getToken } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

interface GeneratedReport {
  id: string;
  report_type: "property" | "tenant";
  subject_name: string;
  period_start: string;
  period_end: string;
  created_at: string;
}

export default function ReportsPage() {
  const [reports, setReports] = useState<GeneratedReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<GeneratedReport[]>("/reports/history")
      .then(setReports)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load reports"))
      .finally(() => setLoading(false));
  }, []);

  async function handleDownload(id: string, name: string) {
    const token = getToken();
    const res = await fetch(`${API_BASE}/reports/history/${id}/download`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this report? This can't be undone.")) return;
    try {
      await apiFetch(`/reports/history/${id}`, { method: "DELETE" });
      setReports((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete report");
    }
  }

  return (
    <div>
      <TopBar />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Reports" }]} left={<PageGreeting />} />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Generated Reports</h2>
            <p className="text-sm text-gray-500 mt-0.5">{reports.length} reports generated</p>
          </div>
          <Link
            href="/reports/new"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors"
          >
            <Plus size={16} />
            Generate Report
          </Link>
        </div>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4 mb-4">{error}</div>}
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && reports.length === 0 && !error && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <FileBarChart size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No reports generated yet</p>
            <p className="text-sm text-gray-400 mt-1">Generate your first report to see it here.</p>
          </div>
        )}

        {!loading && reports.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto"><table className="rtable w-full lg:min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-6 py-3 font-medium">Type</th>
                  <th className="px-6 py-3 font-medium">Subject</th>
                  <th className="px-6 py-3 font-medium">Period</th>
                  <th className="px-6 py-3 font-medium">Generated</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-1.5 text-gray-600">
                        {r.report_type === "property" ? <Building2 size={14} /> : <User size={14} />}
                        {r.report_type === "property" ? "Property" : "Tenant"}
                      </span>
                    </td>
                    <td data-label="Subject" className="px-6 py-4 font-medium text-gray-900">{r.subject_name}</td>
                    <td data-label="Period" className="px-6 py-4 text-gray-600">{r.period_start} to {r.period_end}</td>
                    <td data-label="Generated" className="px-6 py-4 text-gray-600">{new Date(r.created_at).toLocaleDateString()}</td>
                    <td data-label="Actions" className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleDownload(r.id, r.subject_name)} className="text-gray-400 hover:text-blue-600 p-1.5">
                          <Download size={15} />
                        </button>
                        <button onClick={() => handleDelete(r.id)} className="text-gray-400 hover:text-red-600 p-1.5">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          </div>
        )}
      </main>
    </div>
  );
}