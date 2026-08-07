import "./globals.css";

export const metadata = {
  title: "Property Management System",
  description: "Manage properties, tenants, leases, and payments",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}