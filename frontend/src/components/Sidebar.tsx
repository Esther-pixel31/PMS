"use client";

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
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Property", href: "/properties", icon: Building2 },
  { label: "Organisation", href: "/organisation", icon: Users2 },
  { label: "Units", href: "/units", icon: Grid3x3 },
  { label: "Tenants", href: "/tenants", icon: User },
  { label: "Lease", href: "/leases", icon: FileText },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "Water Readings", href: "/water-readings", icon: Droplet },
  { label: "Location", href: "/locations", icon: MapPin },
];

export default function Sidebar() {
  const pathname = usePathname();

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
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || pathname?.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-blue-500/90 text-white shadow-sm"
                  : "text-blue-100/80 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={18} strokeWidth={2} />
              <span>{label}</span>
            </Link>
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