"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Wallet, User, Home, AlertCircle } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import type { InvoiceForPaymentDropdown, PaymentMethod } from "@/lib/types";

export default function NewPaymentPage() {
  const router = useRouter();
  const [invoices, setInvoices] = useState<InvoiceForPaymentDropdown[]>([]);
  const [invoiceId, setInvoiceId] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [reference, setReference] = useState("");
  const [splitRent, setSplitRent] = useState("");
  const [splitDeposit, setSplitDeposit] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<InvoiceForPaymentDropdown[]>("/payments/invoices-for-dropdown").then(setInvoices).catch(() => {});
  }, []);

  const selected = invoices.find((i) => i.id === invoiceId);
  const isMoveInInvoice = Boolean(selected && selected.deposit_amount > 0);
  const enteredAmount = Number(amount || 0);

  // Full settlement threshold - if the payment covers the full remaining
  // balance, the backend auto-splits rent/deposit exactly, no manual input
  // needed. If it's less, the landlord must specify the split themselves.
  const needsManualSplit = isMoveInInvoice && selected && enteredAmount > 0 && enteredAmount < selected.balance;

  const splitTotal = Number(splitRent || 0) + Number(splitDeposit || 0);
  const splitMismatch = needsManualSplit && Math.abs(splitTotal - enteredAmount) > 0.01;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (needsManualSplit && splitMismatch) {
      setError(`Rent + Deposit must add up to exactly KES ${enteredAmount.toLocaleString()}`);
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch("/payments/", {
        method: "POST",
        body: JSON.stringify({
          invoice_id: invoiceId,
          amount: enteredAmount,
          payment_date: paymentDate,
          method,
          reference: reference || null,
          manual_allocation: needsManualSplit
            ? { rent: Number(splitRent || 0), deposit: Number(splitDeposit || 0) }
            : null,
        }),
      });
      router.push("/payments");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record payment");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <TopBar />
      <Breadcrumbs
        items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Payments", href: "/payments" }, { label: "Record Payment" }]}
        left={<PageGreeting />}
      />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 h-fit">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
                <Wallet size={20} className="text-blue-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">Record a Payment</h2>
                <p className="text-sm text-gray-500">Only unpaid or partially paid invoices are listed</p>
              </div>
            </div>

            {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Invoice</label>
                <select
                  required
                  value={invoiceId}
                  onChange={(e) => { setInvoiceId(e.target.value); setSplitRent(""); setSplitDeposit(""); }}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
                >
                  <option value="">Select an invoice</option>
                  {invoices.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.invoice_number} — {i.tenant_name} (Balance: KES {i.balance.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              {selected && (
                <div className="bg-gray-50 rounded-lg px-4 py-3 flex items-center gap-6 text-sm">
                  <span className="flex items-center gap-1.5 text-gray-600">
                    <User size={14} className="text-gray-400" /> {selected.tenant_name}
                  </span>
                  <span className="flex items-center gap-1.5 text-gray-600">
                    <Home size={14} className="text-gray-400" /> {selected.house_number}
                  </span>
                  {isMoveInInvoice && (
                    <span className="text-xs bg-blue-100 text-blue-700 rounded-full px-2.5 py-1 font-medium">
                      Move-in invoice
                    </span>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount (KES)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Payment Date</label>
                  <input
                    type="date"
                    required
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Payment Method</label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="mpesa">M-Pesa</option>
                    <option value="bank_transfer">Bank Transfer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirmation Code</label>
                  <input
                    type="text"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="Optional"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              {needsManualSplit && (
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 space-y-3">
                  <div className="flex items-start gap-2">
                    <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                    <p className="text-sm text-amber-800">
                      This payment doesn't cover the full rent + deposit owed on this invoice. Specify how
                      to split the KES {enteredAmount.toLocaleString()} between the two.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Toward Rent (KES)</label>
                      <input
                        type="number" min={0} value={splitRent}
                        onChange={(e) => setSplitRent(e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Toward Deposit (KES)</label>
                      <input
                        type="number" min={0} value={splitDeposit}
                        onChange={(e) => setSplitDeposit(e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  {splitMismatch && (
                    <p className="text-xs text-red-600">
                      These must add up to exactly KES {enteredAmount.toLocaleString()} (currently {splitTotal.toLocaleString()})
                    </p>
                  )}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting || (needsManualSplit && splitMismatch)}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-6 py-2.5 transition-colors"
                >
                  {submitting ? "Saving..." : "Record Payment"}
                </button>
                <button type="button" onClick={() => router.push("/payments")} className="text-gray-500 hover:text-gray-700 text-sm font-medium px-5 py-2.5">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}