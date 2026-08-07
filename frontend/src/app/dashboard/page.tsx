import TopBar from "@/components/TopBar";

export default function DashboardPage() {
  return (
    <div>
      <TopBar title="Dashboard" subtitle="Welcome back," notificationCount={3} userName="Admin" />
      <main className="p-8">
        {/* stat cards, charts, tables go here next */}
      </main>
    </div>
  );
}