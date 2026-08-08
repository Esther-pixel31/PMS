import Link from "next/link";
import Image from "next/image";
import {
  Building2, Users2, Receipt, Droplet, BarChart3, ShieldCheck,
  Zap, FileText, CheckCircle2,
} from "lucide-react";

const FEATURES = [
  { icon: Building2, title: "Properties & Units", desc: "Manage every property and house number in one place, with rent and garbage fees set per unit." },
  { icon: Users2, title: "Tenant Management", desc: "Admit tenants, track leases, and relocate them between units without losing history." },
  { icon: Droplet, title: "Water Readings", desc: "Record monthly meter readings — previous and current readings auto-carry forward." },
  { icon: Receipt, title: "Invoicing", desc: "Auto-generate invoices from rent, garbage, and water charges — one tenant or a whole property at once." },
  { icon: FileText, title: "Payments", desc: "Track partial or full payments by cash, card, M-Pesa, or bank transfer, with running balances." },
  { icon: BarChart3, title: "Reports", desc: "Generate property and tenant reports for any date range, downloadable as PDF." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header className="border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative w-10 h-10">
              <Image src="/Nyumbani_Homes_Logo.png" alt="Nyumbani Homes" fill className="object-contain" />
            </div>
            <span className="font-bold text-gray-900">Nyumbani Homes</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-gray-600 hover:text-gray-900 px-4 py-2"
            >
              Log In
            </Link>
            <Link
              href="/signup"
              className="text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-5 py-2.5 transition-colors"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 text-xs font-medium px-3 py-1.5 rounded-full mb-6">
          <Zap size={13} /> Built for landlords and property managers
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight max-w-3xl mx-auto">
          Manage your rental properties without the spreadsheets
        </h1>
        <p className="text-lg text-gray-500 mt-5 max-w-2xl mx-auto">
          Nyumbani Homes brings properties, tenants, leases, water readings, invoicing, and
          payments into one simple system — so you always know who owes what, and why.
        </p>
        <div className="flex items-center justify-center gap-4 mt-8">
          <Link
            href="/signup"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg px-6 py-3 transition-colors"
          >
            Get Started Free
          </Link>
          <Link
            href="/login"
            className="text-gray-700 hover:text-gray-900 font-medium rounded-lg px-6 py-3 border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            Log In
          </Link>
        </div>
      </section>

      {/* Problem it solves */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">The problem with managing properties manually</h2>
          <p className="text-gray-500 mb-8">
            Tracking rent, garbage fees, and water bills across notebooks, spreadsheets, and text
            messages leads to missed payments, disputes over balances, and hours of manual work
            every month.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {[
              "No clear record of who's paid and who hasn't",
              "Water bills calculated by hand, prone to mistakes",
              "Chasing invoices and receipts across notebooks",
            ].map((problem, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-5">
                <p className="text-sm text-gray-600">{problem}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Everything you need, in one place</h2>
          <p className="text-gray-500">From admitting a tenant to downloading a paid invoice.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white rounded-2xl border border-gray-100 p-6">
              <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                <Icon size={20} className="text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1.5">{title}</h3>
              <p className="text-sm text-gray-500">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust / security */}
      <section className="bg-blue-600 py-16">
        <div className="max-w-3xl mx-auto px-6 text-center text-white">
          <ShieldCheck size={32} className="mx-auto mb-4 text-blue-200" />
          <h2 className="text-2xl font-bold mb-3">Your data, your organisation only</h2>
          <p className="text-blue-100">
            Every landlord's data is fully separated — properties, tenants, and financial records
            are never shared across accounts.
          </p>
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Ready to get organised?</h2>
        <p className="text-gray-500 mb-8">Set up your account and add your first property in minutes.</p>
        <Link
          href="/signup"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg px-6 py-3 transition-colors"
        >
          <CheckCircle2 size={18} /> Create Your Account
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-6 text-center text-sm text-gray-400">
          © 2026 Nyumbani Homes. All rights reserved.
        </div>
      </footer>
    </div>
  );
}