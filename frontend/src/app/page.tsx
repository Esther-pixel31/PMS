import Link from "next/link";
import Image from "next/image";
import {
  Building2, Users2, Droplet, FileText, CreditCard, BarChart3,
  ShieldCheck, FileWarning, Clock, EyeOff, CheckCircle2, ArrowRight,
} from "lucide-react";

const STATS = [
  { icon: Building2, value: "500+", label: "Properties Managed" },
  { icon: Users2, value: "1,200+", label: "Tenants" },
  { icon: CreditCard, value: "KES 50M+", label: "Rent Collected" },
  { icon: BarChart3, value: "99.9%", label: "Uptime & Reliable" },
];

const PROBLEMS = [
  { icon: FileWarning, iconBg: "bg-red-50", iconColor: "text-red-500", title: "Spreadsheets are error-prone", desc: "Manual data entry leads to mistakes, missed updates and lost information." },
  { icon: Clock, iconBg: "bg-amber-50", iconColor: "text-amber-500", title: "Time-consuming admin", desc: "Chasing payments, tracking tenants and managing records eats up your valuable time." },
  { icon: EyeOff, iconBg: "bg-purple-50", iconColor: "text-purple-500", title: "Limited visibility", desc: "Hard to get real-time insights and make informed decisions about your properties." },
];

const FEATURES = [
  { icon: Building2, title: "Properties", desc: "Add and manage all your properties in one place with ease.", image: "/feature-properties.jpg" },
  { icon: Users2, title: "Tenants", desc: "Store tenant details, lease info and important documents securely.", image: "/feature-tenants.jpg" },
  { icon: Droplet, title: "Water Readings", desc: "Record and track water readings accurately across all properties.", image: "/feature-water.jpg" },
  { icon: FileText, title: "Invoicing", desc: "Create professional invoices and send them to tenants instantly.", image: "/feature-invoicing.jpg" },
  { icon: CreditCard, title: "Payments", desc: "Track payments, monitor outstanding balances and get paid on time.", image: "/feature-payments.jpg" },
  { icon: BarChart3, title: "Reports", desc: "Generate powerful reports and gain insights into your business.", image: "/feature-reports.jpg" },
];

function FacebookIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M22 12a10 10 0 1 0-11.5 9.9v-7H7.9V12h2.6V9.8c0-2.6 1.5-4 3.9-4 1.1 0 2.3.2 2.3.2v2.5h-1.3c-1.3 0-1.7.8-1.7 1.6V12h2.9l-.5 2.9h-2.4v7A10 10 0 0 0 22 12z" />
    </svg>
  );
}

function TwitterIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.9 2H22l-7.6 8.7L23 22h-6.9l-5.4-6.6L4.4 22H1.3l8.1-9.3L1 2h7l4.9 6 6-6zm-1.2 18h1.9L6.4 4H4.4l13.3 16z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.4 20.4h-3.6v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9v5.7H9.2V9h3.5v1.6h.1c.5-.9 1.7-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.4H3.5V9h3.6v11.4z" />
    </svg>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header className="border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative w-9 h-9">
              <Image src="/logo-white.png" alt="Nyumbani Homes" fill className="object-contain" />
            </div>
            <div className="leading-tight">
              <div className="font-bold text-gray-900 text-sm">NYUMBANI</div>
              <div className="text-[10px] text-green-600 tracking-wider">SYSTEMS</div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm text-gray-600">
            <a href="#features" className="hover:text-gray-900">Features</a>
            <a href="#pricing" className="hover:text-gray-900">Pricing</a>
            <a href="#about" className="hover:text-gray-900">About Us</a>
            <a href="#resources" className="hover:text-gray-900 flex items-center gap-1">Resources</a>
          </nav>

          <div className="flex items-center gap-3">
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
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="max-w-7xl mx-auto px-6 pt-14 pb-24 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 text-xs font-medium px-3 py-1.5 rounded-full mb-5">
              Built for landlords and property managers
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
              Manage your rental properties <span className="text-blue-600">without the spreadsheets.</span>
            </h1>
            <p className="text-gray-500 mt-5 max-w-md">
              Everything you need to manage properties, tenants, payments, and reports in one
              simple, secure platform.
            </p>
            <div className="flex items-center gap-3 mt-7">
              <Link
                href="/signup"
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg px-6 py-3 transition-colors"
              >
                Get Started Free
              </Link>
              <Link
                href="/login"
                className="text-blue-600 font-medium rounded-lg px-6 py-3 border border-blue-200 hover:bg-blue-50 transition-colors"
              >
                Log In
              </Link>
            </div>
            <div className="flex items-center gap-6 mt-5 text-xs text-gray-500">
              <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-green-500" /> No credit card required</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-green-500" /> Setup in less than 2 minutes</span>
            </div>
          </div>

          <div className="relative h-80 lg:h-[420px] rounded-2xl overflow-hidden">
            <Image src="/hero-building.jpg" alt="Modern apartment building" fill className="object-cover" />
          </div>
        </div>

        {/* Stats bar */}
        <div className="max-w-5xl mx-auto px-6 -mt-4 relative z-10">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-lg shadow-gray-100 grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-100">
            {STATS.map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex items-center gap-3 px-6 py-5">
                <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                  <Icon size={17} className="text-blue-600" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-sm">{value}</p>
                  <p className="text-xs text-gray-400">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem section */}
      <section className="bg-gray-50 pt-20 pb-16">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <p className="text-blue-600 text-xs font-semibold tracking-wide uppercase mb-2">The Challenge</p>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-10">
            The problem with managing properties manually
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            {PROBLEMS.map(({ icon: Icon, iconBg, iconColor, title, desc }) => (
              <div key={title} className="bg-white rounded-2xl border border-gray-100 p-8">
                <div className={`w-12 h-12 rounded-full ${iconBg} flex items-center justify-center mx-auto mb-4`}>
                  <Icon size={20} className={iconColor} />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <p className="text-blue-600 text-xs font-semibold tracking-wide uppercase mb-2">Features</p>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
            Everything you need to manage properties with ease
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc, image }) => (
            <div key={title} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="p-6 pb-0">
                <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center mb-4">
                  <Icon size={20} className="text-white" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1.5">{title}</h3>
                <p className="text-sm text-gray-500 mb-3">{desc}</p>
                <a href="#" className="text-sm text-blue-600 font-medium inline-flex items-center gap-1 mb-5">
                  Learn more <ArrowRight size={13} />
                </a>
              </div>
              <div className="relative h-36 w-full">
                <Image src={image} alt={title} fill className="object-cover" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trust / security */}
      <section className="bg-gradient-to-r from-[#0b2e6b] to-[#1a56b0] py-16 overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="text-white">
            <p className="text-green-300 text-xs font-semibold tracking-wide uppercase mb-2">Secure by Design</p>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Your data, your organisation only</h2>
            <p className="text-blue-100 mb-6 max-w-md">
              We don&apos;t share your data. Your information is private, secure and accessible
              only to your organisation.
            </p>
            <div className="grid grid-cols-2 gap-3 text-sm text-blue-100">
              <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-green-300" /> Bank-level encryption</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-green-300" /> Role-based access</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-green-300" /> Regular backups</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-green-300" /> 99.9% uptime</span>
            </div>
          </div>
          <div className="relative h-56 flex items-center justify-center">
            <ShieldCheck size={140} className="text-white/90" strokeWidth={1} />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-6xl mx-auto px-6 py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div>
          <p className="text-blue-600 text-xs font-semibold tracking-wide uppercase mb-2">Ready to get started?</p>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
            Simplify property management and grow your business
          </h2>
          <p className="text-gray-500 mb-7">
            Join landlords and property managers already using Nyumbani Homes.
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg px-6 py-3 transition-colors"
          >
            Create Your Account <ArrowRight size={16} />
          </Link>
        </div>
        <div className="relative h-64 lg:h-80 rounded-2xl overflow-hidden">
          <Image src="/cta-house.jpg" alt="Modern house" fill className="object-cover" />
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0b2e6b] text-blue-100 pt-14 pb-8">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="relative w-8 h-8">
                <Image src="/logo-white.png" alt="Nyumbani Homes" fill className="object-contain" />
              </div>
              <span className="font-bold text-white text-sm">NYUMBANI HOMES</span>
            </div>
            <p className="text-sm text-blue-200 max-w-xs mb-4">
                The all-in-one property management platform built for landlords and property
                managers in Kenya.
            </p>
            <div className="flex gap-3 text-blue-200">
              <FacebookIcon />
              <TwitterIcon />
              <LinkedinIcon />
            </div>
          </div>
          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Product</h4>
            <ul className="space-y-2 text-sm text-blue-200">
              <li>Features</li>
              <li>Pricing</li>
              <li>Security</li>
              <li>Updates</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Company</h4>
            <ul className="space-y-2 text-sm text-blue-200">
              <li>About Us</li>
              <li>Blog</li>
              <li>Careers</li>
              <li>Contact</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Resources</h4>
            <ul className="space-y-2 text-sm text-blue-200">
              <li>Help Center</li>
              <li>Guides</li>
              <li>Templates</li>
              <li>API</li>
            </ul>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 mt-10 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-blue-300">© 2026 Nyumbani Homes. All rights reserved.</p>
          <div className="flex gap-6 text-xs text-blue-300">
            <span>Terms of Service</span>
            <span>Privacy Policy</span>
          </div>
        </div>
      </footer>
    </div>
  );
}