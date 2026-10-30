"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import {
  LayoutDashboard, Building2, Users2, CreditCard, Wallet,
  ScrollText, Settings, ShieldCheck, LifeBuoy, Menu, X,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Companies", href: "/admin/companies", icon: Building2 },
  { label: "Users", href: "/admin/users", icon: Users2 },
  { label: "Subscriptions", href: "/admin/subscriptions", icon: CreditCard },
  { label: "Payments", href: "/admin/payments", icon: Wallet },
  { label: "Activity Logs", href: "/admin/activity", icon: ScrollText },
  { label: "Settings", href: "/admin/settings", icon: Settings },
  { label: "Support", href: "/admin/support", icon: LifeBuoy },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation menu"
        className="fixed left-4 top-5 z-40 flex h-10 w-10 items-center justify-center rounded-lg bg-[#0b2e6b] text-white shadow-md lg:hidden"
      >
        <Menu size={22} />
      </button>

      {/* Mobile dark backdrop */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-[#0b2e6b] to-[#0d3a8a] flex flex-col z-50 transition-transform duration-300 ease-in-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Mobile close button */}
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg text-white hover:bg-white/10 lg:hidden"
        >
          <X size={20} />
        </button>

        <div className="flex flex-col items-center pt-8 pb-6 px-6">
          <div className="relative w-16 h-16 mb-2">
            <Image src="/logo-white.png" alt="Nyumbani Homes" fill sizes="64px" className="object-contain" />
          </div>
          <div className="flex items-center gap-1.5 text-white">
            <ShieldCheck size={14} />
            <span className="font-bold text-sm tracking-wide">PLATFORM ADMIN</span>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
            const active = pathname === href || pathname?.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active ? "bg-blue-500/90 text-white shadow-sm" : "text-blue-100/80 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={18} strokeWidth={2} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="px-4 pb-4">
          <p className="text-center text-[11px] text-blue-200/70">© 2026 Nyumbani Homes</p>
        </div>
      </aside>
    </>
  );
}
