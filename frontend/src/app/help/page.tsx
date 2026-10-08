"use client";

import { useState } from "react";
import {
  Building2, Users2, Grid3x3, User, FileText, Droplet, Receipt, Wallet,
  BarChart3, LifeBuoy, ChevronDown, ChevronRight, HelpCircle,
} from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";

interface Section {
  id: string;
  icon: typeof Building2;
  title: string;
  content: React.ReactNode;
}

const SECTIONS: Section[] = [
  {
    id: "org",
    icon: Building2,
    title: "2. Set Up Your Organisation",
    content: (
      <>
        <p>Before adding properties, visit <b>Organisation</b> in the sidebar and fill in:</p>
        <ul className="list-disc pl-5 space-y-1 mt-2">
          <li>Organisation name, address, phone, email — appears on every invoice and report</li>
          <li><b>Tax Rate</b> — 7.5% (Individual) or 30% (Company), used to estimate tax on your Monthly Owner Statement. This is an estimate only — confirm with KRA or an accountant.</li>
        </ul>
      </>
    ),
  },
  {
    id: "location",
    icon: Building2,
    title: "3. Add a Location",
    content: <p>Go to <b>Location → New Location</b>. Locations are simple labels (e.g. &quot;Nairobi&quot;) used when creating properties.</p>,
  },
  {
    id: "property",
    icon: Building2,
    title: "4. Add a Property",
    content: (
      <>
        <p>Go to <b>Property → New Property</b>. Fill in:</p>
        <ul className="list-disc pl-5 space-y-1 mt-2">
          <li><b>Property Name</b> and <b>Location</b></li>
          <li><b>Rentable Units</b> — total number of house numbers, used as a fixed cap</li>
          <li><b>Water Rate (KES per unit)</b> — can be updated anytime; past readings keep their original rate</li>
        </ul>
      </>
    ),
  },
  {
    id: "units",
    icon: Grid3x3,
    title: "5. Add Units (House Numbers)",
    content: (
      <>
        <p>Go to <b>Units → Add Unit</b>. Each unit is one house number. Fill in:</p>
        <ul className="list-disc pl-5 space-y-1 mt-2">
          <li>Property, House Number, and <b>Unit Type</b> (Bedsitter, Studio, 1–4+ Bedroom)</li>
          <li>Rent and Garbage Fee — used automatically on every invoice</li>
          <li><b>Deposit Amount</b> — never appears on invoices, tracked separately</li>
          <li>Optional: Parking, Security, Internet, and one custom &quot;Other&quot; charge — leave at 0 if not applicable</li>
          <li>Optional: Late Payment Penalty (per-day rate + grace period)</li>
        </ul>
        <p className="mt-2 text-gray-500 italic">If tenants pay KPLC directly via prepaid tokens, electricity isn&apos;t tracked here.</p>
      </>
    ),
  },
  {
    id: "tenant",
    icon: User,
    title: "6. Admit a Tenant",
    content: (
      <>
        <p>Go to <b>Tenants → New Tenant</b>. This creates the tenant AND assigns them to a unit in one step.</p>
        <ol className="list-decimal pl-5 space-y-1 mt-2">
          <li>Select Property → only vacant units appear in the dropdown</li>
          <li>Fill in tenant details</li>
          <li>Move-in Date — an approximate date is fine for existing tenants you&apos;re onboarding</li>
          <li><b>Opening Balance</b> — enter any amount they already owed before joining the system</li>
        </ol>
      </>
    ),
  },
  {
    id: "water",
    icon: Droplet,
    title: "7. Record Water Readings",
    content: (
      <p>Go to <b>Water Readings → New Reading</b>. Select property and house number — the tenant&apos;s name auto-fills for confirmation. First reading needs a manual starting value; every reading after that auto-carries forward.</p>
    ),
  },
  {
    id: "invoices",
    icon: Receipt,
    title: "8. Generate Invoices",
    content: (
      <>
        <p><b>Single invoice</b>: Invoices → New Invoice — live preview before creating.</p>
        <p className="mt-2"><b>Bulk invoices</b>: Invoices → Generate Invoices — one invoice per active tenant in a property, downloadable as a ZIP.</p>
        <p className="mt-2">Fees are pulled automatically from the unit — nothing entered manually, and fees left at 0 simply don&apos;t appear.</p>
      </>
    ),
  },
  {
    id: "payments",
    icon: Wallet,
    title: "9. Record Payments",
    content: <p>Go to <b>Payments → Record Payment</b>. Select the invoice, enter amount/date/method. Balances update automatically, and partial payments are tracked correctly. You can also send an invoice via SMS from the Invoices list.</p>,
  },
  {
    id: "moveout",
    icon: FileText,
    title: "10. When a Tenant Moves Out",
    content: (
      <>
        <p>Go to <b>Lease</b>:</p>
        <ul className="list-disc pl-5 space-y-1 mt-2">
          <li><b>Give Notice</b> (optional) — record a planned move-out date ahead of time</li>
          <li><b>Move Out</b> — inspect the unit, then choose: Return deposit in full, Partial return (with notes), or Withhold entirely (with notes)</li>
        </ul>
        <p className="mt-2">The unit automatically becomes vacant again.</p>
      </>
    ),
  },
  {
    id: "relocate",
    icon: FileText,
    title: "11. Relocating an Existing Tenant",
    content: <p>If a tenant is moving from one of your units to another, use <b>Lease → Relocate Tenant</b>. This ends the old lease and starts a new one in a single step.</p>,
  },
  {
    id: "reports",
    icon: BarChart3,
    title: "12. Reports & Statements",
    content: (
      <>
        <p><b>Reports</b> — a performance snapshot for one property or tenant.</p>
        <p className="mt-2"><b>Statements</b> — Monthly Owner Statement, Income Statement, Rent Collection, Occupancy, Water Billing, Expense Report. All downloadable as PDF, Excel, or CSV.</p>
      </>
    ),
  },
  {
    id: "expenses",
    icon: Receipt,
    title: "13. Tracking Expenses",
    content: <p>Go to <b>Expenses → Add Expense</b> to log repairs, maintenance, and other costs per property. These feed into your Monthly Owner Statement and tax estimate.</p>,
  },
  {
    id: "support",
    icon: LifeBuoy,
    title: "14. Getting Help",
    content: <p>Go to <b>Support → New Ticket</b>. Describe your issue, set a priority, and submit — replies appear directly in the ticket thread.</p>,
  },
];

const QUICK_REF = [
  { q: "Add a new house number", a: "Units → Add Unit" },
  { q: "Move a new tenant in", a: "Tenants → New Tenant" },
  { q: "Move an existing tenant to a different unit", a: "Lease → Relocate Tenant" },
  { q: "End a tenancy", a: "Lease → Move Out" },
  { q: "Bill everyone in a property at once", a: "Invoices → Generate Invoices" },
  { q: "See how much tax I might owe", a: "Statements → Monthly Owner Statement" },
  { q: "Log a repair cost", a: "Expenses → Add Expense" },
  { q: "Get help", a: "Support → New Ticket" },
];

export default function HelpPage() {
  const [openId, setOpenId] = useState<string | null>("org");

  return (
    <div>
      <TopBar />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Help" }]} left={<PageGreeting />} />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2 max-w-3xl">
        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
              <HelpCircle size={20} className="text-blue-600" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Getting Started Guide</h2>
              <p className="text-sm text-gray-500">Everything you need to set up and run your account</p>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-3">
            New here? Start with Section 2 below and work through each step — from setting up your
            organisation to your first invoice cycle.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden mb-6">
          {SECTIONS.map((section) => {
            const Icon = section.icon;
            const isOpen = openId === section.id;
            return (
              <div key={section.id} className="border-b border-gray-50 last:border-b-0">
                <button
                  onClick={() => setOpenId(isOpen ? null : section.id)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50/50"
                >
                  <span className="flex items-center gap-3">
                    <Icon size={16} className="text-blue-600" />
                    <span className="text-sm font-medium text-gray-900">{section.title}</span>
                  </span>
                  {isOpen ? <ChevronDown size={16} className="text-gray-400" /> : <ChevronRight size={16} className="text-gray-400" />}
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-gray-600 leading-relaxed">
                    {section.content}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50">
            <h3 className="font-bold text-gray-900 text-sm">Quick Reference</h3>
          </div>
          <div className="overflow-x-auto"><table className="rtable w-full lg:min-w-[640px] text-sm">
            <tbody>
              {QUICK_REF.map((row) => (
                <tr key={row.q} className="border-t border-gray-50">
                  <td className="px-6 py-3 text-gray-600">{row.q}</td>
                  <td className="px-6 py-3 font-medium text-gray-900 text-right">{row.a}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </div>
      </main>
    </div>
  );
}