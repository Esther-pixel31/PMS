"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, User, Mail, Phone, Archive, ArchiveRestore, Pencil, X, Home } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import ConfirmModal from "@/components/ConfirmModal";
import Toast from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/lib/useToast";
import type { Tenant, TenantDetailed } from "@/lib/types";

export default function TenantsPage() {
  const [tenants, setTenants] = useState<TenantDetailed[]>([]);
  const [showArchived, setShowArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [archivingTenant, setArchivingTenant] = useState<Tenant | null>(null);
  const { toast, showToast, clearToast } = useToast();

  function loadData() {
    setLoading(true);
    apiFetch<TenantDetailed[]>(`/tenants/detailed?include_archived=${showArchived}`)
      .then(setTenants)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load tenants"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadData(); }, [showArchived]);

  async function confirmArchive() {
    if (!archivingTenant) return;
    try {
      await apiFetch(`/tenants/${archivingTenant.id}/archive`, { method: "PATCH" });
      loadData();
      showToast("Tenant archived");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to archive tenant", "error");
    } finally {
      setArchivingTenant(null);
    }
  }

  async function handleUnarchive(tenant: Tenant) {
    try {
      await apiFetch(`/tenants/${tenant.id}/unarchive`, { method: "PATCH" });
      loadData();
      showToast("Tenant restored");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to restore tenant", "error");
    }
  }

  const visibleTenants = showArchived ? tenants : tenants.filter((t) => !t.is_archived);

  function renderActions(tenant: TenantDetailed) {
    return (
      <>
        {!tenant.is_archived && (
          <Link
            href={`/tenants/new?existing_tenant_id=${tenant.id}`}
            className="text-gray-400 hover:text-green-600 p-1.5"
            title="Assign another unit"
          >
            <Home size={15} />
          </Link>
        )}
        {!tenant.is_archived && (
          <button onClick={() => setEditingTenant(tenant)} className="text-gray-400 hover:text-blue-600 p-1.5" title="Edit tenant">
            <Pencil size={15} />
          </button>
        )}
        {tenant.is_archived ? (
          <button onClick={() => handleUnarchive(tenant)} className="text-gray-400 hover:text-green-600 p-1.5" title="Restore tenant">
            <ArchiveRestore size={15} />
          </button>
        ) : (
          <button onClick={() => setArchivingTenant(tenant)} className="text-gray-400 hover:text-amber-600 p-1.5" title="Archive tenant">
            <Archive size={15} />
          </button>
        )}
      </>
    );
  }

  return (
    <div>
      <TopBar />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Tenants" }]} left={<PageGreeting />} />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">All Tenants</h2>
            <p className="text-sm text-gray-500 mt-0.5">{visibleTenants.length} tenants total</p>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-gray-500">
              <input
                type="checkbox"
                checked={showArchived}
                onChange={(e) => setShowArchived(e.target.checked)}
                className="rounded border-gray-300"
              />
              Show archived
            </label>
            <Link href="/tenants/new" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors">
              <Plus size={16} /> Add Tenant
            </Link>
          </div>
        </div>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4 mb-4">{error}</div>}
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && visibleTenants.length === 0 && !error && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <User size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No tenants yet</p>
            <p className="text-sm text-gray-400 mt-1">Add your first tenant to get started.</p>
          </div>
        )}

        {!loading && visibleTenants.length > 0 && (
          <>
          {/* Phones & tablets: one card per tenant so every detail is visible without side-scrolling */}
          <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-3">
            {visibleTenants.map((tenant) => (
              <div key={tenant.id} className={`bg-white rounded-2xl border border-gray-100 p-4 ${tenant.is_archived ? "opacity-60" : ""}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                      <User size={18} className="text-blue-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 break-words">{tenant.full_name}</p>
                      {tenant.profession && <p className="text-xs text-gray-400 break-words">{tenant.profession}</p>}
                    </div>
                  </div>
                  <TenantStatusBadge tenant={tenant} />
                </div>

                <div className="mt-3 space-y-1.5 text-sm text-gray-600">
                  <div className="flex items-center gap-2 min-w-0">
                    <Mail size={14} className="text-gray-400 shrink-0" />
                    <span className="break-all">{tenant.email || <span className="text-gray-300">No email</span>}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone size={14} className="text-gray-400 shrink-0" />
                    {tenant.phone ? (
                      <a href={`tel:${tenant.phone}`} className="text-blue-600">{tenant.phone}</a>
                    ) : <span className="text-gray-300">No phone</span>}
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-gray-50 px-3 py-2.5 text-sm">
                  {tenant.active_units.length > 0 ? (
                    <div className="space-y-1.5">
                      {tenant.active_units.map((unit) => (
                        <div key={unit.lease_id} className="flex items-start justify-between gap-3">
                          <span className="flex items-center gap-1.5 font-medium text-gray-700 min-w-0">
                            <Home size={14} className="text-gray-400 shrink-0" />
                            <span className="break-words">{unit.property_name} / {unit.house_number}</span>
                          </span>
                          <span className="text-xs text-gray-500 shrink-0">KES {unit.rent.toLocaleString()}/mo</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-gray-400">No active unit</span>
                  )}
                </div>

                <div className="mt-3 pt-3 border-t border-gray-50 flex items-center justify-end gap-2">
                  {renderActions(tenant)}
                </div>
              </div>
            ))}
          </div>

          <div className="hidden lg:block bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-4 xl:px-6 py-3 font-medium">Name</th>
                  <th className="px-4 xl:px-6 py-3 font-medium">Email</th>
                  <th className="px-4 xl:px-6 py-3 font-medium">Active Units</th>
                  <th className="px-4 xl:px-6 py-3 font-medium">Phone</th>
                  <th className="px-4 xl:px-6 py-3 font-medium">Profession</th>
                  <th className="px-4 xl:px-6 py-3 font-medium">Status</th>
                  <th className="px-4 xl:px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleTenants.map((tenant) => (
                  <tr key={tenant.id} className={`border-t border-gray-50 hover:bg-gray-50/50 ${tenant.is_archived ? "opacity-60" : ""}`}>
                    <td className="px-4 xl:px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                          <User size={16} className="text-blue-600" />
                        </div>
                        <span className="font-medium text-gray-900">{tenant.full_name}</span>
                      </div>
                    </td>
                    <td className="px-4 xl:px-6 py-4 text-gray-600">
                      {tenant.email ? (
                        <div className="flex items-center gap-1.5 break-all"><Mail size={14} className="text-gray-400 shrink-0" /> {tenant.email}</div>
                      ) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 xl:px-6 py-4">
                      {tenant.active_units.length > 0 ? (
                        <div className="space-y-2">
                          {tenant.active_units.map((unit) => (
                            <div key={unit.lease_id}>
                              <div className="font-medium text-gray-700">
                                {unit.property_name} / {unit.house_number}
                              </div>
                              <div className="text-xs text-gray-400">
                                KES {unit.rent.toLocaleString()}/month
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-300">No active unit</span>
                      )}
                    </td>
                    <td className="px-4 xl:px-6 py-4 text-gray-600">
                      {tenant.phone ? (
                        <div className="flex items-center gap-1.5"><Phone size={14} className="text-gray-400" /> {tenant.phone}</div>
                      ) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 xl:px-6 py-4 text-gray-600">{tenant.profession || "—"}</td>
                    <td className="px-4 xl:px-6 py-4"><TenantStatusBadge tenant={tenant} /></td>
                    <td className="px-4 xl:px-6 py-4">
                      <div className="flex items-center justify-end gap-2">{renderActions(tenant)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </main>

      {editingTenant && (
        <EditTenantModal
          tenant={editingTenant}
          onClose={() => setEditingTenant(null)}
          onDone={() => { setEditingTenant(null); loadData(); showToast("Tenant updated successfully"); }}
        />
      )}

      {archivingTenant && (
        <ConfirmModal
          title="Archive Tenant"
          message={`Archive "${archivingTenant.full_name}"? They'll be hidden from your active list, but all their lease and payment history stays intact. You can restore them anytime.`}
          confirmLabel="Archive"
          danger={false}
          onConfirm={confirmArchive}
          onCancel={() => setArchivingTenant(null)}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={clearToast} />}
    </div>
  );
}

function TenantStatusBadge({ tenant }: { tenant: TenantDetailed }) {
  if (tenant.is_archived) {
    return <span className="shrink-0 whitespace-nowrap text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-500">Archived</span>;
  }
  if (tenant.active_units.length > 0) {
    return <span className="shrink-0 whitespace-nowrap text-xs font-medium px-2.5 py-1 rounded-full bg-green-50 text-green-600">Active</span>;
  }
  return <span className="shrink-0 whitespace-nowrap text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-600">No Active Unit</span>;
}

function EditTenantModal({ tenant, onClose, onDone }: { tenant: Tenant; onClose: () => void; onDone: () => void }) {
  const [fullName, setFullName] = useState(tenant.full_name);
  const [email, setEmail] = useState(tenant.email || "");
  const [phone, setPhone] = useState(tenant.phone || "");
  const [idNumber, setIdNumber] = useState(tenant.id_number || "");
  const [profession, setProfession] = useState(tenant.profession || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch(`/tenants/${tenant.id}`, {
        method: "PUT",
        body: JSON.stringify({
          full_name: fullName,
          email: email || null,
          phone: phone || null,
          id_number: idNumber || null,
          profession: profession || null,
        }),
      });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update tenant");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h3 className="font-bold text-gray-900">Edit Tenant</h3>
          <button onClick={onClose}><X size={18} className="text-gray-400" /></button>
        </div>
        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
            <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">ID Number</label>
              <input type="text" value={idNumber} onChange={(e) => setIdNumber(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Profession</label>
              <input type="text" value={profession} onChange={(e) => setProfession(e.target.value)}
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