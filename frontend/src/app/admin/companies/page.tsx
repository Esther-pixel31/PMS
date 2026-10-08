"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, PauseCircle, PlayCircle, Trash2} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { startViewingOrg } from "@/lib/auth";

interface OrgSummary {
  id: string;
  name: string;
  email: string | null;
  created_at: string;
  property_count: number;
  tenant_count: number;
  unit_count: number;
  user_count: number;
  subscription_plan: string;
  subscription_status: string;
  total_paid_to_platform: number;
}

const STATUS_STYLES: Record<string, string> = {
  active: "bg-green-50 text-green-600",
  trial: "bg-amber-50 text-amber-600",
  cancelled: "bg-red-50 text-red-600",
};

export default function AdminCompaniesPage() {
  const router = useRouter();
  const [orgs, setOrgs] = useState<OrgSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function loadData() {
    setLoading(true);
    apiFetch<OrgSummary[]>("/admin/organizations")
      .then(setOrgs)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadData(); }, []);

  function viewOrganization(org: OrgSummary) {
    startViewingOrg(org.id, org.name);
    router.push("/dashboard");
  }

  async function toggleSuspend(org: OrgSummary) {
    const path = org.subscription_status === "cancelled" ? "reactivate" : "suspend";
    try {
      await apiFetch(`/admin/organizations/${org.id}/${path}`, { method: "PATCH" });
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Action failed");
    }
  }
  async function handleDelete(org: OrgSummary) {
    const confirmed = confirm(
      `Delete "${org.name}" permanently? This cannot be undone. ` +
      `(This will fail if the company still has properties - remove those first.)`
    );
    if (!confirmed) return;

    try {
      await apiFetch(`/admin/organizations/${org.id}`, { method: "DELETE" });
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete company");
    }
  }

  return (
    <div>
      <header className="h-20 flex items-center gap-3 pl-16 pr-4 sm:pr-6 lg:px-8 bg-white border-b border-gray-100">
        <h1 className="text-xl font-bold text-gray-900">Companies</h1>
      </header>

      <main className="p-4 sm:p-6 lg:p-8">
        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4 mb-4">{error}</div>}
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto"><table className="rtable w-full lg:min-w-[640px] text-sm">
              
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-6 py-3 font-medium">Company</th>
                  <th className="px-6 py-3 font-medium">Email</th>
                  <th className="px-6 py-3 font-medium">Properties</th>
                  <th className="px-6 py-3 font-medium">Units</th>
                  <th className="px-6 py-3 font-medium">Tenants</th>
                  <th className="px-6 py-3 font-medium">Users</th>
                  <th className="px-6 py-3 font-medium">Plan</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Paid</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orgs.map((org) => (
                  <tr key={org.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                    <td className="px-6 py-4 font-medium text-gray-900">{org.name}</td>
                    <td data-label="Email" className="px-6 py-4 text-gray-600">{org.email || "-"}</td>
                    <td data-label="Properties" className="px-6 py-4 text-gray-600">{org.property_count}</td>
                    <td data-label="Units" className="px-6 py-4 text-gray-600">{org.unit_count}</td>
                    <td data-label="Tenants" className="px-6 py-4 text-gray-600">{org.tenant_count}</td>
                    <td data-label="Users" className="px-6 py-4 text-gray-600">{org.user_count}</td>
                    <td data-label="Plan" className="px-6 py-4 text-gray-600 capitalize">{org.subscription_plan}</td>
                    <td data-label="Status" className="px-6 py-4">
                      <div className="flex items-center justify-end gap-3">
                        <button onClick={() => viewOrganization(org)} className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium">
                          <Eye size={13} /> View
                        </button>
                        <button onClick={() => toggleSuspend(org)} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 font-medium">
                          {org.subscription_status === "cancelled"
                            ? <><PlayCircle size={13} /> Reactivate</>
                            : <><PauseCircle size={13} /> Suspend</>}
                        </button>
                        <button onClick={() => handleDelete(org)} className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-medium">
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </td>
                    <td data-label="Paid" className="px-6 py-4 text-gray-600">KES {org.total_paid_to_platform.toLocaleString()}</td>
                    <td data-label="Actions" className="px-6 py-4">
                      <div className="flex items-center justify-end gap-3">
                        <button onClick={() => viewOrganization(org)} className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium">
                          <Eye size={13} /> View
                        </button>
                        <button onClick={() => toggleSuspend(org)} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 font-medium">
                          {org.subscription_status === "cancelled"
                            ? <><PlayCircle size={13} /> Reactivate</>
                            : <><PauseCircle size={13} /> Suspend</>}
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