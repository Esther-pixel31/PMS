"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import {
  LayoutDashboard,
  Building2,
  Users2,
  Grid3x3,
  User,
  FileText,
  BarChart3,
  Droplet,
  MapPin,
  ChevronDown,
  DoorOpen,
  Receipt,
  FileBarChart,
  LifeBuoy,
} from "lucide-react";

interface NavItem {
  label: string;
  href?: string;
  icon: typeof LayoutDashboard;
  children?: { label: string; href: string }[];
  tourId?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Organisation", href: "/organisation", icon: Users2, tourId: "organisation" },
  {
    label: "Property",
    icon: Building2,
    tourId: "property",
    children: [
      { label: "New Property", href: "/properties/new" },
      { label: "View Properties", href: "/properties" },
    ],
  },
  {
    label: "Units",
    icon: Grid3x3,
    tourId: "units",
    children: [
      { label: "New Unit", href: "/units/new" },
      { label: "View Units", href: "/units" },
    ],
  },
  {
    label: "Tenants",
    icon: User,
    tourId: "tenants",
    children: [
      { label: "New Tenant", href: "/tenants/new" },
      { label: "View Tenants", href: "/tenants" },
    ],
  },
  {
    label: "Water Readings",
    icon: Droplet,
    tourId: "water-readings",
    children: [
      { label: "New Reading", href: "/water-readings/new" },
      { label: "View Readings", href: "/water-readings" },
    ],
  },
  {
    label: "Lease",
    icon: FileText,
    tourId: "lease",
    children: [
      { label: "Relocate Tenant", href: "/leases/new" },
      { label: "View Leases", href: "/leases" },
    ],
  },
  {
    label: "Invoices",
    icon: FileText,
    tourId: "invoices",
    children: [
      { label: "Generate Invoices", href: "/invoices/generate" },
      { label: "View Invoices", href: "/invoices" },
    ],
  },
  {
    label: "Payments",
    icon: DoorOpen,
    tourId: "payments",
    children: [
      { label: "Record Payment", href: "/payments/new" },
      { label: "View Payments", href: "/payments" },
    ],
  },
  {
    label: "Reports",
    icon: BarChart3,
    tourId: "reports",
    children: [
      { label: "Generate Report", href: "/reports/new" },
      { label: "View Reports", href: "/reports" },
    ],
  },
  {
    label: "Expenses",
    icon: Receipt,
    tourId: "expenses",
    children: [
      { label: "New Expense", href: "/expenses/new" },
      { label: "View Expenses", href: "/expenses" },
    ],
  },
  { label: "Statements", href: "/statements", icon: FileBarChart, tourId: "statements" },
  {
    label: "Location",
    icon: MapPin,
    tourId: "location",
    children: [
      { label: "New Location", href: "/locations/new" },
      { label: "View Locations", href: "/locations" },
    ],
  },
  { label: "Support", href: "/support", icon: LifeBuoy, tourId: "support" },
  
];

export default function Sidebar() {
  const pathname = usePathname();
  const [openLabel, setOpenLabel] = useState<string | null>(
    NAV_ITEMS.find((item) => item.children?.some((c) => pathname?.startsWith(c.href)))?.label ?? null
  );

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-[#0b2e6b] to-[#0d3a8a] flex flex-col z-40">
      {/* Logo */}
      <div className="flex flex-col items-center pt-8 pb-6 px-6">
        <div className="relative w-20 h-16 mb-2">
          <Image src="/logo-white.png" alt="Nyumbani Homes" fill className="object-contain" />
        </div>
        <span className="text-white font-bold text-lg tracking-wide leading-none">NYUMBANI</span>
        <span className="text-[10px] text-blue-200 tracking-[0.3em] mt-1">HOMES</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;

          // Simple link (no sub-items)
          if (!item.children) {
            const active = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href!}
                data-tour={item.tourId}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-500/90 text-white shadow-sm"
                    : "text-blue-100/80 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={18} strokeWidth={2} />
                <span>{item.label}</span>
              </Link>
            );
          }

          // Expandable item with sub-items
          const isOpen = openLabel === item.label;
          const hasActiveChild = item.children.some((c) => pathname?.startsWith(c.href));

          return (
            <div key={item.label}>
              <button
                onClick={() => setOpenLabel(isOpen ? null : item.label)}
                data-tour={item.tourId}
                className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  hasActiveChild
                    ? "bg-blue-500/20 text-white"
                    : "text-blue-100/80 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon size={18} strokeWidth={2} />
                  <span>{item.label}</span>
                </span>
                <ChevronDown
                  size={15}
                  className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isOpen && (
                <div className="mt-1 ml-9 space-y-0.5">
                  {item.children.map((child) => {
                    const childActive = pathname === child.href;
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={`block px-4 py-2 rounded-lg text-sm transition-colors ${
                          childActive
                            ? "bg-blue-500/90 text-white font-medium"
                            : "text-blue-100/70 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        {child.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer illustration + copyright */}
      <div className="px-4 pb-4">
        <div className="relative w-full h-28 mb-3 opacity-90">
          <Image src="/sidebar-illustration.png" alt="" fill className="object-contain object-bottom" />
        </div>
        <p className="text-center text-[11px] text-blue-200/70 leading-tight">
          © 2026 Nyumbani Homes
          <br />
          All rights reserved.
        </p>
      </div>
    </aside>
  );
}