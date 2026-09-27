import Sidebar from "@/components/Sidebar";
import RequireAuth from "@/components/RequireAuth";
import AdminViewingBanner from "@/components/AdminViewingBanner";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <AdminViewingBanner />
      <div className="min-h-screen bg-gray-50">
        <Sidebar />
        <div className="ml-0 lg:ml-64">{children}</div>
      </div>
    </RequireAuth>
  );
}