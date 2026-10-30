// Public site details used for SEO metadata, robots.txt, sitemap and structured data.
// Set NEXT_PUBLIC_SITE_URL to the live domain (e.g. https://nyumbanihomes.co.ke) before building for production.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const SITE_NAME = "Nyumbani Homes";

export const SITE_TITLE = "Nyumbani Homes | Property Management Software for Kenyan Landlords";

export const SITE_DESCRIPTION =
  "Manage rental properties, tenants, rent invoicing, M-Pesa payments, water billing and reports in one simple platform built for landlords and property managers in Kenya.";

export const SITE_KEYWORDS = [
  "property management software Kenya",
  "rental management system",
  "landlord software Kenya",
  "rent collection",
  "tenant management",
  "M-Pesa rent payments",
  "water billing for rentals",
  "rent invoicing",
  "property managers Kenya",
  "Nyumbani Homes",
];

// Routes that require login; kept out of search results.
export const PRIVATE_ROUTES = [
  "/admin", "/dashboard", "/expenses", "/help", "/invoices", "/leases", "/locations",
  "/organisation", "/payments", "/properties", "/reports", "/settings", "/statements",
  "/support", "/tenants", "/units", "/water-readings",
];
