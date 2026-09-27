import Sidebar from "@/components/Sidebar";
import RequireAuth from "@/components/RequireAuth";

export default function WaterReadingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <div className="min-h-screen bg-gray-50">
        <Sidebar />
        <div className="ml-0 lg:ml-64">{children}</div>
      </div>
    </RequireAuth>
  );
}