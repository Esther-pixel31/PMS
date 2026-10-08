"use client";

import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface PlatformPayment {
  id: string;
  organization_id: string;
  organization_name: string;
  amount: number;
  payment_date: string;
  plan: string;
  method: string | null;
  reference: string | null;
}

interface OrgOption { id: string; name: string; }

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PlatformPayment[]>([]);
  const [orgs, setOrgs] = useState<OrgOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  function loadData() {
    setLoading(true);
    Promise.all([
      apiFetch<PlatformPayment[]>("/admin/platform-payments"),
      apiFetch<OrgOption[]>("/admin/organizations"),
    ]).then(([p, o]) => { setPayments(p); setOrgs(o); }).finally(() => setLoading(false));
  }

  useEffect(() => { loadData(); }, []);

  const total = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div>
      <header className="h-20 flex items-center justify-between gap-3 pl-16 pr-4 sm:pr-6 lg:px-8 bg-white border-b border-gray-100">
        <h1 className="text-xl font-bold text-gray-900">Payments</h1>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2.5">
          <Plus size={16} /> Record Payment
        </button>
      </header>

      <main className="p-4 sm:p-6 lg:p-8">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6">
          <p className="text-xs text-gray-500 mb-1">Total Platform Revenue</p>
          <p className="text-2xl font-bold text-gray-900">KES {total.toLocaleString()}</p>
        </div>

        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto"><table className="rtable w-full lg:min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-6 py-3 font-medium">Company</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium">Plan</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Method</th>
                  <th className="px-6 py-3 font-medium">Reference</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                    <td className="px-6 py-4 font-medium text-gray-900">{p.organization_name}</td>
                    <td data-label="Amount" className="px-6 py-4 text-gray-600">KES {p.amount.toLocaleString()}</td>
                    <td data-label="Plan" className="px-6 py-4 text-gray-600 capitalize">{p.plan}</td>
                    <td data-label="Date" className="px-6 py-4 text-gray-600">{p.payment_date}</td>
                    <td data-label="Method" className="px-6 py-4 text-gray-600">{p.method || "-"}</td>
                    <td data-label="Reference" className="px-6 py-4 text-gray-600">{p.reference || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          </div>
        )}
      </main>

      {showModal && (
        <RecordPaymentModal orgs={orgs} onClose={() => setShowModal(false)} onDone={() => { setShowModal(false); loadData(); }} />
      )}
    </div>
  );
}

function RecordPaymentModal({ orgs, onClose, onDone }: { orgs: OrgOption[]; onClose: () => void; onDone: () => void }) {
  const [organizationId, setOrganizationId] = useState("");
  const [amount, setAmount] = useState("");
  const [plan, setPlan] = useState("starter");
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [method, setMethod] = useState("mpesa");
  const [reference, setReference] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch("/admin/platform-payments", {
        method: "POST",
        body: JSON.stringify({
          organization_id: organizationId, amount: Number(amount), payment_date: paymentDate,
          plan, method, reference: reference || null,
        }),
      });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record payment");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h3 className="font-bold text-gray-900">Record Platform Payment</h3>
          <button onClick={onClose}><X size={18} className="text-gray-400" /></button>
        </div>
        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Company</label>
            <select required value={organizationId} onChange={(e) => setOrganizationId(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white">
              <option value="">Select a company</option>
              {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount (KES)</label>
              <input type="number" min={0} required value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Date</label>
              <input type="date" required value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Plan</label>
              <select value={plan} onChange={(e) => setPlan(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white">
                {["free", "starter", "professional", "business"].map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Method</label>
              <select value={method} onChange={(e) => setMethod(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white">
                <option value="mpesa">M-Pesa</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="card">Card</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Reference</label>
            <input type="text" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Optional" className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-5 py-2.5">
              {submitting ? "Saving..." : "Record Payment"}
            </button>
            <button type="button" onClick={onClose} className="text-gray-500 text-sm font-medium px-5 py-2.5">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}