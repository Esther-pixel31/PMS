"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Receipt, Download, Trash2, MessageCircle, Smartphone } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import { getToken } from "@/lib/auth";
import type { Invoice, Lease, Tenant } from "@/lib/types";

const STATUS_STYLES: Record<string, string> = {
  unpaid: "bg-red-50 text-red-600",
  partially_paid: "bg-amber-50 text-amber-600",
  paid: "bg-green-50 text-green-600",
  overdue: "bg-red-50 text-red-600",
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [leases, setLeases] = useState<Lease[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [messagingStatus, setMessagingStatus] = useState({ whatsapp_enabled: false, sms_enabled: false });

  useEffect(() => {
    Promise.all([
      apiFetch<Invoice[]>("/invoices/"),
      apiFetch<Lease[]>("/leases/"),
      apiFetch<Tenant[]>("/tenants/"),
      apiFetch<{ whatsapp_enabled: boolean; sms_enabled: boolean }>("/invoices/messaging-status"),
    ])
      .then(([i, l, t, status]) => {
        setInvoices(i);
        setLeases(l);
        setTenants(t);
        setMessagingStatus(status);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load invoices"))
      .finally(() => setLoading(false));
  }, []);

  function tenantName(leaseId: string) {
    const lease = leases.find((l) => l.id === leaseId);
    if (!lease) return "-";
    return tenants.find((t) => t.id === lease.tenant_id)?.full_name || "-";
  }

  async function downloadPdf(id: string, invoiceNumber: string) {
    const token = getToken();
    const res = await fetch(`${API_BASE}/invoices/${id}/pdf`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${invoiceNumber}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleSendWhatsApp(id: string) {
    try {
      await apiFetch(`/invoices/${id}/send-whatsapp`, { method: "POST" });
      alert("Invoice sent via WhatsApp");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to send via WhatsApp");
    }
}

async function handleSendSms(id: string) {
    try {
      await apiFetch(`/invoices/${id}/send-sms`, { method: "POST" });
      alert("Invoice sent via SMS");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to send via SMS");
    }
}

  async function handleDelete(id: string, invoiceNumber: string) {
    if (!confirm(`Delete invoice ${invoiceNumber}? This can't be undone.`)) return;
    try {
      await apiFetch(`/invoices/${id}`, { method: "DELETE" });
      setInvoices((prev) => prev.filter((inv) => inv.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete invoice");
    }
  }

  return (
    <div>
      <TopBar />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Invoices" }]} left={<PageGreeting />} />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">All Invoices</h2>
            <p className="text-sm text-gray-500 mt-0.5">{invoices.length} invoices total</p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/invoices/new"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors"
            >
              <Plus size={16} />
              New Invoice
            </Link>
          </div>
        </div>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4 mb-4">{error}</div>}
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && invoices.length === 0 && !error && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <Receipt size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No invoices yet</p>
          </div>
        )}

        {!loading && invoices.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto"><table className="rtable w-full lg:min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-6 py-3 font-medium">Invoice No.</th>
                  <th className="px-6 py-3 font-medium">Tenant</th>
                  <th className="px-6 py-3 font-medium">Period</th>
                  <th className="px-6 py-3 font-medium">Total</th>
                  <th className="px-6 py-3 font-medium">Balance</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                    <td className="px-6 py-4 font-medium text-gray-900">{inv.invoice_number}</td>
                    <td data-label="Tenant" className="px-6 py-4 text-gray-600">{tenantName(inv.lease_id)}</td>
                    <td data-label="Period" className="px-6 py-4 text-gray-600">{inv.billing_period_start.slice(0, 7)}</td>
                    <td data-label="Total" className="px-6 py-4 text-gray-600">KES {inv.total_amount.toLocaleString()}</td>
                    <td data-label="Balance" className="px-6 py-4 text-gray-600">KES {inv.balance.toLocaleString()}</td>
                    <td data-label="Status" className="px-6 py-4">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[inv.status]}`}>
                        {inv.status.replace("_", " ")}
                      </span>
                    </td>
                    <td data-label="Actions" className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => downloadPdf(inv.id, inv.invoice_number)}
                          className="text-gray-400 hover:text-blue-600 p-1.5"
                          title="Download PDF"
                        >
                          <Download size={15} />
                        </button>
                        {messagingStatus.whatsapp_enabled && (
                          <button onClick={() => handleSendWhatsApp(inv.id)} className="text-gray-400 hover:text-green-600 p-1.5" title="Send via WhatsApp">
                            <MessageCircle size={15} />
                          </button>
                        )}
                        {messagingStatus.sms_enabled && (
                          <button onClick={() => handleSendSms(inv.id)} className="text-gray-400 hover:text-blue-600 p-1.5" title="Send via SMS">
                            <Smartphone size={15} />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(inv.id, inv.invoice_number)}
                          className="text-gray-400 hover:text-red-600 p-1.5"
                          title="Delete invoice"
                        >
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