"use client";

import { useEffect, useState, Fragment } from "react";
import Link from "next/link";
import { Plus, Wallet, Trash2, Pencil, TrendingUp, TrendingDown, AlertCircle, X, ChevronDown, ChevronRight } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import ConfirmModal from "@/components/ConfirmModal";
import Toast from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/lib/useToast";
import type { PaymentDetailed, Invoice, PaymentMethod, ChargeType } from "@/lib/types";

const METHOD_LABELS: Record<string, string> = {
  cash: "Cash",
  card: "Card",
  mpesa: "M-Pesa",
  bank_transfer: "Bank Transfer",
};

const CHARGE_TYPE_LABELS: Record<ChargeType, string> = {
  water: "Water",
  electricity: "Electricity",
  garbage: "Garbage",
  parking: "Parking",
  security: "Security",
  internet: "Internet",
  other_recurring: "Other Recurring",
  other_charges: "Other Charges",
  carried_balance: "Carried Balance",
  penalty: "Penalty",
  rent: "Rent",
  deposit: "Deposit",
  overpayment: "Overpayment / Credit",
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentDetailed[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingPayment, setEditingPayment] = useState<PaymentDetailed | null>(null);
  const [deletingPayment, setDeletingPayment] = useState<PaymentDetailed | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { toast, showToast, clearToast } = useToast();

  function loadData() {
    setLoading(true);
    Promise.all([
      apiFetch<PaymentDetailed[]>("/payments/detailed"),
      apiFetch<Invoice[]>("/invoices/"),
    ])
      .then(([p, i]) => {
        setPayments(p);
        setInvoices(i);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load payments"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadData(); }, []);

  async function confirmDelete() {
    if (!deletingPayment) return;
    try {
      await apiFetch(`/payments/${deletingPayment.id}`, { method: "DELETE" });
      loadData();
      showToast("Payment deleted — invoice balance reversed");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to delete payment", "error");
    } finally {
      setDeletingPayment(null);
    }
  }

  function downloadSummaryCsv() {
    const rows = [
      ["Tenant", "House No.", "Invoice No.", "Amount", "Date", "Method", "Reference"],
      ...payments.map((p) => [p.tenant_name, p.house_number, invoiceNumber(p.invoice_id), p.amount.toString(), p.payment_date, METHOD_LABELS[p.method], p.reference || ""]),
    ];
    const csv = rows.map((r) => r.map((cell) => `"${cell}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payments_history_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function invoiceNumber(id: string) {
    return invoices.find((i) => i.id === id)?.invoice_number || "-";
  }

  function toggleExpanded(paymentId: string) {
    setExpandedId((current) => (current === paymentId ? null : paymentId));
  }

  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.total_amount, 0);
  const totalOutstanding = invoices.reduce((sum, inv) => sum + inv.balance, 0);

  return (
    <div>
      <TopBar />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Payments" }]} left={<PageGreeting />} />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">All Payments</h2>
            <p className="text-sm text-gray-500 mt-0.5">{payments.length} payments recorded</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={downloadSummaryCsv}
              disabled={payments.length === 0}
              className="flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 disabled:opacity-50 text-gray-700 text-sm font-medium rounded-lg px-4 py-2.5 transition-colors"
            >
              Download History (CSV)
            </button>
            <Link href="/payments/new" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors">
              <Plus size={16} /> Record Payment
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center gap-2 text-green-600 text-xs font-medium uppercase tracking-wide mb-2">
              <TrendingUp size={14} /> Total Collected
            </div>
            <p className="text-2xl font-bold text-gray-900">KES {totalCollected.toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center gap-2 text-blue-600 text-xs font-medium uppercase tracking-wide mb-2">
              <TrendingDown size={14} /> Total Invoiced
            </div>
            <p className="text-2xl font-bold text-gray-900">KES {totalInvoiced.toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center gap-2 text-red-600 text-xs font-medium uppercase tracking-wide mb-2">
              <AlertCircle size={14} /> Outstanding Balance
            </div>
            <p className="text-2xl font-bold text-gray-900">KES {totalOutstanding.toLocaleString()}</p>
          </div>
        </div>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4 mb-4">{error}</div>}
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && payments.length === 0 && !error && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <Wallet size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No payments yet</p>
          </div>
        )}

        {!loading && payments.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto"><table className="rtable w-full lg:min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-6 py-3 font-medium w-8"></th>
                  <th className="px-6 py-3 font-medium">Tenant</th>
                  <th className="px-6 py-3 font-medium">House No.</th>
                  <th className="px-6 py-3 font-medium">Invoice No.</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Method</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => {
                  const hasAllocations = Boolean(p.allocations && p.allocations.length > 0);
                  const isExpanded = expandedId === p.id;
                  return (
                  <Fragment key={p.id}>
                    <tr className="border-t border-gray-50 hover:bg-gray-50/50">
                      <td data-corner className="px-6 py-4">
                        {hasAllocations && (
                          <button
                            onClick={() => toggleExpanded(p.id)}
                            className="text-gray-400 hover:text-blue-600"
                            aria-label="Show payment breakdown"
                          >
                            {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                          </button>
                        )}
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-900">{p.tenant_name}</td>
                      <td data-label="House No." className="px-6 py-4 text-gray-600">{p.house_number}</td>
                      <td data-label="Invoice No." className="px-6 py-4 text-gray-600">{invoiceNumber(p.invoice_id)}</td>
                      <td data-label="Amount" className="px-6 py-4 text-gray-600">KES {p.amount.toLocaleString()}</td>
                      <td data-label="Date" className="px-6 py-4 text-gray-600">{p.payment_date}</td>
                      <td data-label="Method" className="px-6 py-4 text-gray-600">{METHOD_LABELS[p.method]}</td>
                      <td data-label="Actions" className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => setEditingPayment(p)} className="text-gray-400 hover:text-blue-600 p-1.5">
                            <Pencil size={15} />
                          </button>
                          <button onClick={() => setDeletingPayment(p)} className="text-gray-400 hover:text-red-600 p-1.5">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {isExpanded && hasAllocations && (
                      <tr className="bg-blue-50/40 border-t border-blue-100">
                        <td></td>
                        <td colSpan={7} className="px-6 py-4">
                          <p className="text-xs font-medium uppercase tracking-wide text-blue-600 mb-2">
                            How this payment was allocated
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {p.allocations!.map((a) => (
                              <span
                                key={a.id}
                                className="inline-flex items-center gap-1.5 bg-white border border-blue-100 rounded-full px-3 py-1.5 text-xs text-gray-700"
                              >
                                <span className="font-medium text-gray-900">
                                  {CHARGE_TYPE_LABELS[a.charge_type] || a.charge_type}
                                </span>
                                <span className="text-gray-400">·</span>
                                <span>KES {a.amount.toLocaleString()}</span>
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                  );
                })}
              </tbody>
            </table></div>
          </div>
        )}
      </main>

      {editingPayment && (
        <EditPaymentModal
          payment={editingPayment}
          onClose={() => setEditingPayment(null)}
          onDone={() => { setEditingPayment(null); loadData(); showToast("Payment updated — invoice balance adjusted"); }}
        />
      )}

      {deletingPayment && (
        <ConfirmModal
          title="Delete Payment"
          message={`Delete this KES ${deletingPayment.amount.toLocaleString()} payment from ${deletingPayment.tenant_name}? This will reverse it from the invoice balance.`}
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setDeletingPayment(null)}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={clearToast} />}
    </div>
  );
}

function EditPaymentModal({ payment, onClose, onDone }: { payment: PaymentDetailed; onClose: () => void; onDone: () => void }) {
  const [amount, setAmount] = useState(payment.amount.toString());
  const [paymentDate, setPaymentDate] = useState(payment.payment_date);
  const [method, setMethod] = useState<PaymentMethod>(payment.method);
  const [reference, setReference] = useState(payment.reference || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch(`/payments/${payment.id}`, {
        method: "PUT",
        body: JSON.stringify({
          amount: Number(amount),
          payment_date: paymentDate,
          method,
          reference: reference || null,
        }),
      });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update payment");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h3 className="font-bold text-gray-900">Edit Payment — {payment.tenant_name}</h3>
          <button onClick={onClose}><X size={18} className="text-gray-400" /></button>
        </div>
        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}
        {payment.allocations && payment.allocations.length > 0 && (
          <div className="bg-amber-50 border border-amber-100 rounded-lg px-3 py-2.5 mb-4">
            <p className="text-xs text-amber-700">
              Note: editing the amount here does not re-run the allocation split automatically. If the new
              amount changes how this payment should be divided across charges, you may need to review the
              breakdown on the payments list afterward.
            </p>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount (KES)</label>
            <input type="number" min={0} required value={amount} onChange={(e) => setAmount(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Payment Date</label>
              <input type="date" required value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Method</label>
              <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white">
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="mpesa">M-Pesa</option>
                <option value="bank_transfer">Bank Transfer</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Reference</label>
            <input type="text" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Optional"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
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