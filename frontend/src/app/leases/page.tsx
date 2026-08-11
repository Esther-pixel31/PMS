"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus, FileText, Home, User, LogOut, Bell, RefreshCw,
  Paperclip, Download, Trash2, X,
} from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import { getToken } from "@/lib/auth";
import type { Lease, Tenant, UnitDetailed, DepositStatus, LeaseDocument } from "@/lib/types";

const STATUS_STYLES: Record<string, string> = {
  active: "bg-green-50 text-green-600",
  notice_given: "bg-amber-50 text-amber-600",
  ended: "bg-gray-100 text-gray-600",
  terminated: "bg-red-50 text-red-600",
};

const STATUS_LABELS: Record<string, string> = {
  active: "Active",
  notice_given: "Notice Given",
  ended: "Ended",
  terminated: "Terminated",
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export default function LeasesPage() {
  const [leases, setLeases] = useState<Lease[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [units, setUnits] = useState<UnitDetailed[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [noticeModalLease, setNoticeModalLease] = useState<Lease | null>(null);
  const [moveOutModalLease, setMoveOutModalLease] = useState<Lease | null>(null);
  const [renewModalLease, setRenewModalLease] = useState<Lease | null>(null);
  const [docsModalLease, setDocsModalLease] = useState<Lease | null>(null);

  async function loadData() {
    setLoading(true);
    try {
      const [l, t, u] = await Promise.all([
        apiFetch<Lease[]>("/leases/"),
        apiFetch<Tenant[]>("/tenants/"),
        apiFetch<UnitDetailed[]>("/units/detailed"),
      ]);
      setLeases(l);
      setTenants(t);
      setUnits(u);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load leases");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function tenantName(id: string) {
    return tenants.find((t) => t.id === id)?.full_name || "-";
  }
  function unitInfo(id: string) {
    const u = units.find((u) => u.id === id);
    return u ? `${u.property_name} - ${u.house_number}` : "-";
  }

  return (
    <div>
      <TopBar notificationCount={3} />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Lease" }]} left={<PageGreeting />} />

      <main className="px-8 pb-8 pt-2">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">All Leases</h2>
            <p className="text-sm text-gray-500 mt-0.5">{leases.length} leases total</p>
          </div>
          <Link
            href="/leases/new"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors"
          >
            <Plus size={16} />
            Relocate Tenant
          </Link>
        </div>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4 mb-4">{error}</div>}
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && leases.length === 0 && !error && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <FileText size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No leases yet</p>
          </div>
        )}

        {!loading && leases.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-6 py-3 font-medium">Tenant</th>
                  <th className="px-6 py-3 font-medium">Unit</th>
                  <th className="px-6 py-3 font-medium">Start Date</th>
                  <th className="px-6 py-3 font-medium">End Date</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leases.map((lease) => (
                  <tr key={lease.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 font-medium text-gray-900">
                        <User size={14} className="text-gray-400" />
                        {tenantName(lease.tenant_id)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <Home size={14} className="text-gray-400" />
                        {unitInfo(lease.unit_id)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{lease.start_date}</td>
                    <td className="px-6 py-4 text-gray-600">
                      {lease.end_date || (lease.planned_move_out_date ? `Planned: ${lease.planned_move_out_date}` : "-")}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[lease.status]}`}>
                        {STATUS_LABELS[lease.status]}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          onClick={() => setDocsModalLease(lease)}
                          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 font-medium"
                        >
                          <Paperclip size={13} /> Documents
                        </button>
                        {lease.status === "active" && lease.end_date && (
                          <button
                            onClick={() => setRenewModalLease(lease)}
                            className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium"
                          >
                            <RefreshCw size={13} /> Renew
                          </button>
                        )}
                        {lease.status === "active" && (
                          <button
                            onClick={() => setNoticeModalLease(lease)}
                            className="flex items-center gap-1.5 text-xs text-amber-600 hover:text-amber-700 font-medium"
                          >
                            <Bell size={13} /> Give Notice
                          </button>
                        )}
                        {(lease.status === "active" || lease.status === "notice_given") && (
                          <button
                            onClick={() => setMoveOutModalLease(lease)}
                            className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-medium"
                          >
                            <LogOut size={13} /> Move Out
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {noticeModalLease && (
        <GiveNoticeModal
          lease={noticeModalLease}
          tenantName={tenantName(noticeModalLease.tenant_id)}
          onClose={() => setNoticeModalLease(null)}
          onDone={() => { setNoticeModalLease(null); loadData(); }}
        />
      )}
      {moveOutModalLease && (
        <MoveOutModal
          lease={moveOutModalLease}
          tenantName={tenantName(moveOutModalLease.tenant_id)}
          depositAmount={moveOutModalLease.deposit_amount}
          onClose={() => setMoveOutModalLease(null)}
          onDone={() => { setMoveOutModalLease(null); loadData(); }}
        />
      )}
      {renewModalLease && (
        <RenewLeaseModal
          lease={renewModalLease}
          tenantName={tenantName(renewModalLease.tenant_id)}
          onClose={() => setRenewModalLease(null)}
          onDone={() => { setRenewModalLease(null); loadData(); }}
        />
      )}
      {docsModalLease && (
        <DocumentsModal
          lease={docsModalLease}
          tenantName={tenantName(docsModalLease.tenant_id)}
          onClose={() => setDocsModalLease(null)}
        />
      )}
    </div>
  );
}

function GiveNoticeModal({
  lease, tenantName, onClose, onDone,
}: { lease: Lease; tenantName: string; onClose: () => void; onDone: () => void }) {
  const [moveOutDate, setMoveOutDate] = useState(new Date().toISOString().slice(0, 10));
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiFetch(`/leases/${lease.id}/give-notice`, {
        method: "PATCH",
        body: JSON.stringify({ planned_move_out_date: moveOutDate }),
      });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record notice");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
        <h3 className="font-bold text-gray-900 mb-1">Give Move-Out Notice</h3>
        <p className="text-sm text-gray-500 mb-5">{tenantName} has informed you they plan to move out.</p>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Planned Move-Out Date</label>
            <input
              type="date"
              required
              value={moveOutDate}
              onChange={(e) => setMoveOutDate(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-5 py-2.5 transition-colors"
            >
              {submitting ? "Saving..." : "Confirm Notice"}
            </button>
            <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-700 text-sm font-medium px-5 py-2.5">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function MoveOutModal({
  lease, tenantName, depositAmount, onClose, onDone,
}: { lease: Lease; tenantName: string; depositAmount: number | null; onClose: () => void; onDone: () => void }) {
  const [endDate, setEndDate] = useState(lease.planned_move_out_date || new Date().toISOString().slice(0, 10));
  const [depositStatus, setDepositStatus] = useState<DepositStatus>("returned");
  const [returnedAmount, setReturnedAmount] = useState(depositAmount?.toString() || "");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const needsAmount = depositStatus === "returned" || depositStatus === "partially_returned";
  const needsNotes = depositStatus === "partially_returned" || depositStatus === "withheld";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiFetch(`/leases/${lease.id}/move-out`, {
        method: "PATCH",
        body: JSON.stringify({
          end_date: endDate,
          deposit_status: depositStatus,
          deposit_returned_amount: needsAmount ? Number(returnedAmount) : null,
          inspection_notes: notes || null,
        }),
      });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record move-out");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <h3 className="font-bold text-gray-900 mb-1">Record Move-Out & Inspection</h3>
        <p className="text-sm text-gray-500 mb-5">
          {tenantName} — deposit on file: {depositAmount ? `KES ${depositAmount.toLocaleString()}` : "none recorded"}
        </p>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Actual Move-Out Date</label>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Deposit Decision</label>
            <select
              value={depositStatus}
              onChange={(e) => setDepositStatus(e.target.value as DepositStatus)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
            >
              <option value="returned">Return in full — no damage found</option>
              <option value="partially_returned">Partial return — some deductions</option>
              <option value="withheld">Withhold entirely — damage exceeds deposit</option>
            </select>
          </div>

          {needsAmount && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount to Return (KES)</label>
              <input
                type="number"
                min={0}
                required
                value={returnedAmount}
                onChange={(e) => setReturnedAmount(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Inspection Notes {needsNotes && <span className="text-red-500">*</span>}
            </label>
            <textarea
              required={needsNotes}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder={needsNotes ? "Describe the damage and reason for deduction — this will be visible to the tenant" : "Optional notes"}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-5 py-2.5 transition-colors"
            >
              {submitting ? "Saving..." : "Confirm Move-Out"}
            </button>
            <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-700 text-sm font-medium px-5 py-2.5">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function RenewLeaseModal({
  lease, tenantName, onClose, onDone,
}: { lease: Lease; tenantName: string; onClose: () => void; onDone: () => void }) {
  const [newEndDate, setNewEndDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiFetch(`/leases/${lease.id}/renew`, {
        method: "PATCH",
        body: JSON.stringify({ new_end_date: newEndDate }),
      });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to renew lease");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
        <h3 className="font-bold text-gray-900 mb-1">Renew Lease</h3>
        <p className="text-sm text-gray-500 mb-5">
          {tenantName} — current end date: {lease.end_date || "not set"}
        </p>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">New End Date</label>
            <input
              type="date"
              required
              value={newEndDate}
              onChange={(e) => setNewEndDate(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-5 py-2.5 transition-colors"
            >
              {submitting ? "Saving..." : "Confirm Renewal"}
            </button>
            <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-700 text-sm font-medium px-5 py-2.5">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DocumentsModal({
  lease, tenantName, onClose,
}: { lease: Lease; tenantName: string; onClose: () => void }) {
  const [documents, setDocuments] = useState<LeaseDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function loadDocs() {
    setLoading(true);
    apiFetch<LeaseDocument[]>(`/leases/${lease.id}/documents`)
      .then(setDocuments)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load documents"))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadDocs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const token = getToken();
      const formData = new FormData();
      formData.append("file", file);
      formData.append("document_type", "contract");

      const res = await fetch(`${API_BASE}/leases/${lease.id}/documents`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.detail || "Upload failed");
      }
      loadDocs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleDownload(doc: LeaseDocument) {
    const token = getToken();
    const res = await fetch(`${API_BASE}/leases/${lease.id}/documents/${doc.id}/download`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = doc.file_name;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleDelete(docId: string) {
    if (!confirm("Delete this document?")) return;
    try {
      await apiFetch(`/leases/${lease.id}/documents/${docId}`, { method: "DELETE" });
      loadDocs();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete document");
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-bold text-gray-900">Lease Documents</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={18} />
          </button>
        </div>
        <p className="text-sm text-gray-500 mb-5">{tenantName}&apos;s signed contract and related files</p>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

        <label className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 rounded-xl py-6 mb-4 cursor-pointer hover:border-blue-300 hover:bg-blue-50/50 transition-colors">
          <Paperclip size={16} className="text-gray-400" />
          <span className="text-sm text-gray-500">
            {uploading ? "Uploading..." : "Click to upload the signed contract"}
          </span>
          <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} accept=".pdf,.jpg,.jpeg,.png" />
        </label>

        {loading && <p className="text-sm text-gray-400 text-center">Loading...</p>}

        {!loading && documents.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-4">No documents uploaded yet.</p>
        )}

        {!loading && documents.length > 0 && (
          <div className="space-y-2">
            {documents.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText size={15} className="text-gray-400 shrink-0" />
                  <span className="text-sm text-gray-700 truncate">{doc.file_name}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => handleDownload(doc)} className="text-gray-400 hover:text-blue-600 p-1">
                    <Download size={14} />
                  </button>
                  <button onClick={() => handleDelete(doc.id)} className="text-gray-400 hover:text-red-600 p-1">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}