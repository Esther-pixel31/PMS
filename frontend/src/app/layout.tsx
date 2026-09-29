import "./globals.css";
import Script from "next/script";
import SessionManager from "@/components/SessionManager";

export const metadata = {
  title: "Property Management System",
  description: "Manage properties, tenants, leases, and payments",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        {children}
        <SessionManager />
        <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
      </body>
    </html>
  );
}