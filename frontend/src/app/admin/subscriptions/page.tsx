"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface OrgSummary {
  id: string;
  name: string;
  subscription_plan: string;
  subscription_status: string;
  total_paid_to_platform: number;
}

const PLANS = ["free", "starter", "professional", "business"];
const STATUSES = ["trial", "active", "cancelled"];

export default function AdminSubscriptionsPage() {
  const [orgs, setOrgs] = useState<OrgSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingOrg, setEditingOrg] = useState<OrgSummary | null>(null);

  function loadData() {
    setLoading(true);
    apiFetch<OrgSummary[]>("/admin/organizations").then(setOrgs).finally(() => setLoading(false));
  }

  useEffect(() => { loadData(); }, []);

  return (
    <div>
      <header className="h-20 flex items-center gap-3 pl-16 pr-4 sm:pr-6 lg:px-8 bg-white border-b border-gray-100">
        <h1 className="text-xl font-bold text-gray-900">Subscriptions</h1>
      </header>

      <main className="p-4 sm:p-6 lg:p-8">
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto"><table className="rtable w-full lg:min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-6 py-3 font-medium">Company</th>
                  <th className="px-6 py-3 font-medium">Plan</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Total Paid</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orgs.map((org) => (
                  <tr key={org.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                    <td className="px-6 py-4 font-medium text-gray-900">{org.name}</td>
                    <td data-label="Plan" className="px-6 py-4 text-gray-600 capitalize">{org.subscription_plan}</td>
                    <td data-label="Status" className="px-6 py-4 text-gray-600 capitalize">{org.subscription_status}</td>
                    <td data-label="Total Paid" className="px-6 py-4 text-gray-600">KES {org.total_paid_to_platform.toLocaleString()}</td>
                    <td data-label="Actions" className="px-6 py-4 text-right">
                      <button onClick={() => setEditingOrg(org)} className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          </div>
        )}
      </main>

      {editingOrg && (
        <EditSubscriptionModal org={editingOrg} onClose={() => setEditingOrg(null)} onDone={() => { setEditingOrg(null); loadData(); }} />
      )}
    </div>
  );
}

function EditSubscriptionModal({ org, onClose, onDone }: { org: OrgSummary; onClose: () => void; onDone: () => void }) {
  const [plan, setPlan] = useState(org.subscription_plan);
  const [status, setStatus] = useState(org.subscription_status);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch(`/admin/organizations/${org.id}/subscription`, {
        method: "PATCH",
        body: JSON.stringify({ subscription_plan: plan, subscription_status: status }),
      });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h3 className="font-bold text-gray-900">Edit Subscription — {org.name}</h3>
          <button onClick={onClose}><X size={18} className="text-gray-400" /></button>
        </div>
        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Plan</label>
            <select value={plan} onChange={(e) => setPlan(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white">
              {PLANS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white">
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-5 py-2.5">
              {submitting ? "Saving..." : "Save"}
            </button>
            <button type="button" onClick={onClose} className="text-gray-500 text-sm font-medium px-5 py-2.5">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}