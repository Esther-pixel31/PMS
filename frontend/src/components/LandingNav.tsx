"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";

const LINKS = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "About Us", href: "#about" },
  { label: "Resources", href: "#resources" },
];

export default function LandingNav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 md:h-20 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="relative w-9 h-9">
            <Image src="/logo-white.png" alt="Nyumbani Homes" fill sizes="36px" className="object-contain" />
          </div>
          <div className="leading-tight">
            <div className="font-bold text-gray-900 text-sm">NYUMBANI</div>
            <div className="text-[10px] text-green-600 tracking-wider">HOMES</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm text-gray-600">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-gray-900">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link href="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 px-2">
            Log In
          </Link>
          <Link
            href="/signup"
            className="text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-5 py-2.5 transition-colors"
          >
            Sign Up
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="md:hidden flex h-10 w-10 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 pb-5 pt-2">
          <nav className="flex flex-col">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="py-3 text-sm font-medium text-gray-700 border-b border-gray-50"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="grid grid-cols-2 gap-3 mt-4">
            <Link
              href="/login"
              className="text-center text-sm font-medium text-blue-600 border border-blue-200 rounded-lg py-2.5"
            >
              Log In
            </Link>
            <Link
              href="/signup"
              className="text-center text-sm font-medium bg-blue-600 text-white rounded-lg py-2.5"
            >
              Sign Up
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
