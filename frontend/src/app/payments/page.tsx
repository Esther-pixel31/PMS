"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Wallet, Trash2, TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import type { Payment, Invoice } from "@/lib/types";

const METHOD_LABELS: Record<string, string> = {
  cash: "Cash",
  card: "Card",
  mpesa: "M-Pesa",
  bank_transfer: "Bank Transfer",
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  function loadData() {
    setLoading(true);
    Promise.all([apiFetch<Payment[]>("/payments/"), apiFetch<Invoice[]>("/invoices/")])
      .then(([p, i]) => {
        setPayments(p);
        setInvoices(i);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load payments"))
      .finally(() => setLoading(false));
  }

  function invoiceNumber(id: string) {
    return invoices.find((i) => i.id === id)?.invoice_number || "-";
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this payment? This will reverse it from the invoice's balance.")) return;
    try {
      await apiFetch(`/payments/${id}`, { method: "DELETE" });
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete payment");
    }
  }

  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.total_amount, 0);
  const totalOutstanding = invoices.reduce((sum, inv) => sum + inv.balance, 0);

  function downloadSummaryCsv() {
    const rows = [
      ["Invoice No.", "Amount", "Date", "Method", "Reference"],
      ...payments.map((p) => [invoiceNumber(p.invoice_id), p.amount.toString(), p.payment_date, METHOD_LABELS[p.method], p.reference || ""]),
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

  return (
    <div>
      <TopBar notificationCount={3} />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Payments" }]} left={<PageGreeting />} />

      <main className="px-8 pb-8 pt-2">
        <div className="flex items-center justify-between mb-6">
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
            <Link
              href="/payments/new"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors"
            >
              <Plus size={16} />
              Record Payment
            </Link>
          </div>
        </div>

        {/* Summary cards */}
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
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-6 py-3 font-medium">Invoice No.</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Method</th>
                  <th className="px-6 py-3 font-medium">Reference</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                    <td className="px-6 py-4 font-medium text-gray-900">{invoiceNumber(p.invoice_id)}</td>
                    <td className="px-6 py-4 text-gray-600">KES {p.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-gray-600">{p.payment_date}</td>
                    <td className="px-6 py-4 text-gray-600">{METHOD_LABELS[p.method]}</td>
                    <td className="px-6 py-4 text-gray-600">{p.reference || "-"}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleDelete(p.id)} className="text-gray-400 hover:text-red-600 p-1.5">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}