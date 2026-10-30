import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  Building2, Users2, Droplet, FileText, CreditCard, BarChart3,
  ShieldCheck, FileWarning, Clock, EyeOff, CheckCircle2, ArrowRight,
  Target, HeartHandshake, MapPin, BookOpen, PlayCircle, LifeBuoy, ChevronDown, Smartphone,
} from "lucide-react";
import LandingNav from "@/components/LandingNav";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_KE",
    url: "/",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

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

const PLANS = [
  {
    name: "Free",
    price: "KES 0",
    period: "forever",
    desc: "For landlords getting started with a few units.",
    features: ["Up to 5 units", "Tenant records", "Invoicing & payments", "Basic reports"],
    cta: "Start for free",
    highlighted: false,
  },
  {
    name: "Starter",
    price: "KES 1,500",
    period: "per month",
    desc: "For small landlords growing their portfolio.",
    features: ["Up to 30 units", "Everything in Free", "Water readings & billing", "M-Pesa payment tracking"],
    cta: "Start 14-day free trial",
    highlighted: false,
  },
  {
    name: "Professional",
    price: "KES 3,500",
    period: "per month",
    desc: "For property managers running multiple buildings.",
    features: ["Up to 150 units", "Everything in Starter", "Statements & expense tracking", "Advanced reports (PDF)", "Priority support"],
    cta: "Start 14-day free trial",
    highlighted: true,
  },
  {
    name: "Business",
    price: "Custom",
    period: "tailored to you",
    desc: "For agencies managing large portfolios.",
    features: ["Unlimited units", "Everything in Professional", "Multiple team members & roles", "Dedicated onboarding"],
    cta: "Talk to us",
    highlighted: false,
  },
];

const VALUES = [
  { icon: Target, title: "Our mission", desc: "Give every Kenyan landlord simple, reliable tools to run their rentals professionally, without spreadsheets or paperwork." },
  { icon: HeartHandshake, title: "Built with landlords", desc: "Every feature, from water billing to deposit tracking, comes from real conversations with landlords and caretakers." },
  { icon: MapPin, title: "Made for Kenya", desc: "KES by default, M-Pesa payments, county-based locations and the billing realities of the local rental market." },
];

const GUIDES = [
  { icon: PlayCircle, title: "Getting started", desc: "Create your organisation, add your first property and set up units in minutes.", steps: ["Sign up and name your organisation", "Add a property and its location", "Create units with their monthly rent"] },
  { icon: Users2, title: "Onboarding tenants", desc: "Add new or existing tenants, record deposits and opening balances.", steps: ["Add the tenant's contact details", "Assign them to a vacant unit", "Record deposit and any opening balance"] },
  { icon: FileText, title: "Billing & payments", desc: "Generate monthly invoices, record payments and track arrears.", steps: ["Record water readings for the month", "Generate invoices for all units", "Record payments as tenants pay"] },
];

const FAQS = [
  { q: "Do I need a credit card to sign up?", a: "No. You can create an account and start using Nyumbani Homes immediately. Paid plans come with a 14-day free trial." },
  { q: "How do tenants pay rent?", a: "Tenants keep paying the way they already do, for example via M-Pesa or bank. You record each payment and it is automatically allocated against their outstanding invoices." },
  { q: "Can I bill tenants for water?", a: "Yes. Record meter readings per unit and the water charge is calculated and added to the tenant's invoice." },
  { q: "Is my data shared with anyone?", a: "Never. Each organisation's data is isolated and only accessible to the people you invite into your organisation." },
  { q: "Can I use it on my phone?", a: "Yes. Nyumbani Homes works in any modern browser on phones, tablets and computers, with nothing to install." },
];

const FOOTER_LINKS = [
  { heading: "Product", links: [
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "Security", href: "#security" },
    { label: "Sign Up", href: "/signup" },
  ] },
  { heading: "Company", links: [
    { label: "About Us", href: "#about" },
    { label: "Contact", href: "#contact" },
    { label: "Terms & Privacy", href: "/terms" },
    { label: "Log In", href: "/login" },
  ] },
  { heading: "Resources", links: [
    { label: "Guides", href: "#resources" },
    { label: "FAQs", href: "#resources" },
    { label: "Help Center", href: "/help" },
    { label: "Support", href: "/support" },
  ] },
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

// Structured data so Google understands the product, publisher and plans.
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/icon.png`,
      areaServed: "KE",
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en-KE",
    },
    {
      "@type": "SoftwareApplication",
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      publisher: { "@id": `${SITE_URL}/#organization` },
      offers: PLANS.filter((plan) => plan.price.startsWith("KES")).map((plan) => ({
        "@type": "Offer",
        name: plan.name,
        price: plan.price.replace(/[^0-9]/g, ""),
        priceCurrency: "KES",
        description: plan.desc,
      })),
    },
  ],
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }}
      />
      <LandingNav />

      {/* Hero */}
      <section className="relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 md:pt-14 pb-16 md:pb-24 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 text-xs font-medium px-3 py-1.5 rounded-full mb-5">
              Built for landlords and property managers
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
              Manage your rental properties <span className="text-blue-600">without the spreadsheets.</span>
            </h1>
            <p className="text-gray-500 mt-5 max-w-md">
              Everything you need to manage properties, tenants, payments, and reports in one
              simple, secure platform.
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-7">
              <Link
                href="/signup"
                className="text-center bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg px-6 py-3 transition-colors"
              >
                Get Started Free
              </Link>
              <Link
                href="/login"
                className="text-center text-blue-600 font-medium rounded-lg px-6 py-3 border border-blue-200 hover:bg-blue-50 transition-colors"
              >
                Log In
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-5 text-xs text-gray-500">
              <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-green-500" /> No credit card required</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-green-500" /> Setup in less than 2 minutes</span>
            </div>
          </div>

          <div className="relative h-56 sm:h-80 lg:h-[420px] rounded-2xl overflow-hidden">
            <Image src="/hero-building.jpg" alt="Modern apartment building" fill preload sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>

        {/* Stats bar */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-4 relative z-10">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-lg shadow-gray-100 grid grid-cols-2 md:grid-cols-4 [&>*]:border-gray-100 [&>*:nth-child(odd)]:border-r [&>*:nth-child(-n+2)]:border-b md:[&>*]:border-b-0 md:[&>*:not(:last-child)]:border-r">
            {STATS.map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex items-center gap-3 px-4 sm:px-6 py-4 sm:py-5">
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
      <section className="bg-gray-50 pt-16 md:pt-20 pb-12 md:pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-blue-600 text-xs font-semibold tracking-wide uppercase mb-2">The Challenge</p>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-10">
            The problem with managing properties manually
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            {PROBLEMS.map(({ icon: Icon, iconBg, iconColor, title, desc }) => (
              <div key={title} className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8">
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
      <section id="features" className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-20">
        <div className="text-center mb-12">
          <p className="text-blue-600 text-xs font-semibold tracking-wide uppercase mb-2">Features</p>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
            Everything you need to manage properties with ease
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc, image }) => (
            <div key={title} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="p-6 pb-0">
                <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center mb-4">
                  <Icon size={20} className="text-white" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1.5">{title}</h3>
                <p className="text-sm text-gray-500 mb-3">{desc}</p>
                <a href="#resources" className="text-sm text-blue-600 font-medium inline-flex items-center gap-1 mb-5">
                  Learn more <ArrowRight size={13} />
                </a>
              </div>
              <div className="relative h-36 w-full">
                <Image src={image} alt={title} fill sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trust / security */}
      <section id="security" className="scroll-mt-20 bg-gradient-to-r from-[#0b2e6b] to-[#1a56b0] py-16 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="text-white">
            <p className="text-green-300 text-xs font-semibold tracking-wide uppercase mb-2">Secure by Design</p>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Your data, your organisation only</h2>
            <p className="text-blue-100 mb-6 max-w-md">
              We don&apos;t share your data. Your information is private, secure and accessible
              only to your organisation.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-blue-100">
              <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-green-300" /> Bank-level encryption</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-green-300" /> Role-based access</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-green-300" /> Regular backups</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-green-300" /> 99.9% uptime</span>
            </div>
          </div>
          <div className="relative h-40 sm:h-56 hidden sm:flex items-center justify-center">
            <ShieldCheck size={140} className="text-white/90" strokeWidth={1} />
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-20 bg-gray-50 py-16 md:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="text-blue-600 text-xs font-semibold tracking-wide uppercase mb-2">Pricing</p>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Simple pricing that grows with you</h2>
            <p className="text-gray-500 mt-3 max-w-xl mx-auto">
              Start free and upgrade when you need more units. Every paid plan includes a 14-day free trial.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`relative flex flex-col rounded-2xl p-6 ${
                  plan.highlighted
                    ? "bg-[#0b2e6b] text-white shadow-xl shadow-blue-900/20 lg:-mt-3 lg:mb-3"
                    : "bg-white border border-gray-100"
                }`}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 left-6 bg-green-500 text-white text-[11px] font-semibold px-3 py-1 rounded-full">
                    Most popular
                  </span>
                )}
                <h3 className={`font-semibold ${plan.highlighted ? "text-white" : "text-gray-900"}`}>{plan.name}</h3>
                <p className={`text-sm mt-1 ${plan.highlighted ? "text-blue-100" : "text-gray-500"}`}>{plan.desc}</p>
                <div className="mt-5 mb-5">
                  <span className={`text-3xl font-bold ${plan.highlighted ? "text-white" : "text-gray-900"}`}>{plan.price}</span>
                  <span className={`text-sm ml-1.5 ${plan.highlighted ? "text-blue-200" : "text-gray-400"}`}>{plan.period}</span>
                </div>
                <ul className="space-y-2.5 text-sm flex-1 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className={`flex items-start gap-2 ${plan.highlighted ? "text-blue-50" : "text-gray-600"}`}>
                      <CheckCircle2 size={16} className={`shrink-0 mt-0.5 ${plan.highlighted ? "text-green-300" : "text-green-500"}`} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.name === "Business" ? "#contact" : "/signup"}
                  className={`text-center text-sm font-medium rounded-lg px-4 py-2.5 transition-colors ${
                    plan.highlighted
                      ? "bg-white text-blue-700 hover:bg-blue-50"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-gray-400 mt-8">
            Prices are in Kenyan Shillings. Pay monthly via M-Pesa. Cancel anytime.
          </p>
        </div>
      </section>

      {/* About */}
      <section id="about" className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center mb-14">
          <div>
            <p className="text-blue-600 text-xs font-semibold tracking-wide uppercase mb-2">About Us</p>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
              We&apos;re making property management simple for Kenyan landlords
            </h2>
            <p className="text-gray-500 mb-4">
              Nyumbani Homes started with a simple observation: most landlords still manage rent, water bills and
              tenant records in notebooks and spreadsheets. Payments get missed, balances get confused and hours
              disappear into admin every month.
            </p>
            <p className="text-gray-500">
              We built one secure place to run it all, from onboarding tenants and generating invoices to
              recording M-Pesa payments and producing statements, so you can spend less time on paperwork
              and more time growing your portfolio.
            </p>
          </div>
          <div className="relative h-56 sm:h-72 lg:h-80 rounded-2xl overflow-hidden">
            <Image src="/feature-properties.jpg" alt="Residential property" fill sizes="(min-width: 1152px) 560px, (min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {VALUES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white rounded-2xl border border-gray-100 p-6">
              <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                <Icon size={20} className="text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1.5">{title}</h3>
              <p className="text-sm text-gray-500">{desc}</p>
            </div>
          ))}
        </div>

        <div id="contact" className="scroll-mt-24 mt-10 rounded-2xl bg-blue-50 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h3 className="font-semibold text-gray-900 text-lg">Get in touch</h3>
            <p className="text-sm text-gray-600 mt-1 max-w-xl">
              Interested in the Business plan or need help getting set up? Create a free account and reach our
              team any time from the Support page inside the app.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link href="/signup" className="text-center bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-5 py-2.5 transition-colors">
              Create free account
            </Link>
            <Link href="/support" className="text-center text-blue-600 text-sm font-medium rounded-lg px-5 py-2.5 border border-blue-200 bg-white hover:bg-blue-50 transition-colors">
              Contact support
            </Link>
          </div>
        </div>
      </section>

      {/* Resources */}
      <section id="resources" className="scroll-mt-20 bg-gray-50 py-16 md:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="text-blue-600 text-xs font-semibold tracking-wide uppercase mb-2">Resources</p>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Guides to help you get up and running</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
            {GUIDES.map(({ icon: Icon, title, desc, steps }) => (
              <div key={title} className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col">
                <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center mb-4">
                  <Icon size={20} className="text-white" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1.5">{title}</h3>
                <p className="text-sm text-gray-500 mb-4">{desc}</p>
                <ol className="space-y-2 text-sm text-gray-600 flex-1">
                  {steps.map((step, i) => (
                    <li key={step} className="flex gap-2.5">
                      <span className="w-5 h-5 shrink-0 rounded-full bg-blue-50 text-blue-600 text-[11px] font-semibold flex items-center justify-center">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Frequently asked questions</h3>
              <p className="text-sm text-gray-500 mb-5">
                Can&apos;t find what you&apos;re looking for? Signed-in users can browse the full Help Center or open a support ticket.
              </p>
              <div className="flex flex-col gap-3">
                <Link href="/help" className="inline-flex items-center gap-2 text-sm font-medium text-blue-600">
                  <BookOpen size={16} /> Help Center
                </Link>
                <Link href="/support" className="inline-flex items-center gap-2 text-sm font-medium text-blue-600">
                  <LifeBuoy size={16} /> Support tickets
                </Link>
                <span className="inline-flex items-center gap-2 text-sm text-gray-500">
                  <Smartphone size={16} /> Works on phone, tablet and desktop
                </span>
              </div>
            </div>
            <div className="lg:col-span-2 space-y-3">
              {FAQS.map(({ q, a }) => (
                <details key={q} className="group bg-white rounded-xl border border-gray-100 px-5 py-4">
                  <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-medium text-gray-900 text-sm [&::-webkit-details-marker]:hidden">
                    {q}
                    <ChevronDown size={16} className="shrink-0 text-gray-400 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="text-sm text-gray-500 mt-3">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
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
          <Image src="/cta-house.jpg" alt="Modern house" fill sizes="(min-width: 1152px) 560px, (min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0b2e6b] text-blue-100 pt-14 pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="relative w-8 h-8">
                <Image src="/logo-white.png" alt="Nyumbani Homes" fill sizes="32px" className="object-contain" />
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
          {FOOTER_LINKS.map(({ heading, links }) => (
            <div key={heading}>
              <h4 className="text-white text-sm font-semibold mb-3">{heading}</h4>
              <ul className="space-y-2 text-sm text-blue-200">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link href={href} className="hover:text-white transition-colors">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-10 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-blue-300">© 2026 Nyumbani Homes. All rights reserved.</p>
          <a href="#" className="text-xs text-blue-300 hover:text-white">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}
