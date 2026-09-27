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
  Menu,
  X,
} from "lucide-react";

interface NavItem {
  label: string;
  href?: string;
  icon: typeof LayoutDashboard;
  children?: { label: string; href: string }[];
  tourId?: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Organisation",
    href: "/organisation",
    icon: Users2,
    tourId: "organisation",
  },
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
  {
    label: "Statements",
    href: "/statements",
    icon: FileBarChart,
    tourId: "statements",
  },
  {
    label: "Location",
    icon: MapPin,
    tourId: "location",
    children: [
      { label: "New Location", href: "/locations/new" },
      { label: "View Locations", href: "/locations" },
    ],
  },
  {
    label: "Support",
    href: "/support",
    icon: LifeBuoy,
    tourId: "support",
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);

  const [openLabel, setOpenLabel] = useState<string | null>(
    NAV_ITEMS.find((item) =>
      item.children?.some((child) => pathname?.startsWith(child.href))
    )?.label ?? null
  );

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation menu"
        className="
          fixed left-4 top-5 z-40
          flex h-10 w-10 items-center justify-center
          rounded-lg bg-[#0b2e6b] text-white shadow-md
          lg:hidden
        "
      >
        <Menu size={22} />
      </button>

      {/* Mobile dark backdrop */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={closeMobileMenu}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 z-50
          flex h-screen w-64 flex-col
          bg-gradient-to-b from-[#0b2e6b] to-[#0d3a8a]
          transition-transform duration-300 ease-in-out

          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}

          lg:translate-x-0
        `}
      >
        {/* Mobile close button */}
        <button
          type="button"
          onClick={closeMobileMenu}
          aria-label="Close navigation menu"
          className="
            absolute right-3 top-3
            flex h-9 w-9 items-center justify-center
            rounded-lg text-white
            hover:bg-white/10
            lg:hidden
          "
        >
          <X size={20} />
        </button>

        {/* Logo */}
        <div className="flex flex-col items-center px-6 pb-6 pt-8">
          <div className="relative mb-2 h-16 w-20">
            <Image
              src="/logo-white.png"
              alt="Nyumbani Homes"
              fill
              className="object-contain"
            />
          </div>

          <span className="text-lg font-bold leading-none tracking-wide text-white">
            NYUMBANI
          </span>

          <span className="mt-1 text-[10px] tracking-[0.3em] text-blue-200">
            HOMES
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;

            /*
             * Simple navigation item
             */
            if (!item.children) {
              const active = pathname === item.href;

              return (
                <Link
                  key={item.label}
                  href={item.href!}
                  data-tour={item.tourId}
                  onClick={closeMobileMenu}
                  className={`
                    flex items-center gap-3
                    rounded-lg px-4 py-2.5
                    text-sm font-medium
                    transition-colors
                    ${
                      active
                        ? "bg-blue-500/90 text-white shadow-sm"
                        : "text-blue-100/80 hover:bg-white/5 hover:text-white"
                    }
                  `}
                >
                  <Icon size={18} strokeWidth={2} />
                  <span>{item.label}</span>
                </Link>
              );
            }

            /*
             * Navigation item with submenu
             */
            const isOpen = openLabel === item.label;

            const hasActiveChild = item.children.some((child) =>
              pathname?.startsWith(child.href)
            );

            return (
              <div key={item.label}>
                <button
                  type="button"
                  onClick={() =>
                    setOpenLabel(isOpen ? null : item.label)
                  }
                  data-tour={item.tourId}
                  className={`
                    flex w-full items-center justify-between gap-3
                    rounded-lg px-4 py-2.5
                    text-sm font-medium
                    transition-colors
                    ${
                      hasActiveChild
                        ? "bg-blue-500/20 text-white"
                        : "text-blue-100/80 hover:bg-white/5 hover:text-white"
                    }
                  `}
                >
                  <span className="flex items-center gap-3">
                    <Icon size={18} strokeWidth={2} />
                    <span>{item.label}</span>
                  </span>

                  <ChevronDown
                    size={15}
                    className={`transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="ml-9 mt-1 space-y-0.5">
                    {item.children.map((child) => {
                      const childActive = pathname === child.href;

                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={closeMobileMenu}
                          className={`
                            block rounded-lg px-4 py-2
                            text-sm transition-colors
                            ${
                              childActive
                                ? "bg-blue-500/90 font-medium text-white"
                                : "text-blue-100/70 hover:bg-white/5 hover:text-white"
                            }
                          `}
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

        {/* Footer */}
        <div className="px-4 pb-4">
          <div className="relative mb-3 h-28 w-full opacity-90">
            <Image
              src="/sidebar-illustration.png"
              alt=""
              fill
              className="object-contain object-bottom"
            />
          </div>

          <p className="text-center text-[11px] leading-tight text-blue-200/70">
            © 2026 Nyumbani Homes
            <br />
            All rights reserved.
          </p>
        </div>
      </aside>
    </>
  );
}