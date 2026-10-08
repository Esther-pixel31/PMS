"use client";

import { useEffect, useState } from "react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import StatCardsRow from "@/components/StatCardsRow";
import RevenueChart from "@/components/RevenueChart";
import OccupancyDonut from "@/components/OccupancyDonut";
import ActivityFeed from "@/components/ActivityFeed";
import LeaseExpiryTable from "@/components/LeaseExpiryTable";
import PropertiesByLocation from "@/components/PropertiesByLocation";
import { apiFetch } from "@/lib/api";
import { getUserName } from "@/lib/auth";
import type { DashboardSummary } from "@/lib/types";
import OnboardingTour from "@/components/OnboardingTour";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userName, setUserName] = useState("");
  const [showTour, setShowTour] = useState(false);

  useEffect(() => {
  apiFetch<{ has_completed_onboarding: boolean }>("/auth/me")
    .then((me) => {
      if (!me.has_completed_onboarding) setShowTour(true);
    })
    .catch(() => {});
}, []);

  useEffect(() => {
    setUserName(getUserName());
    apiFetch<DashboardSummary>("/dashboard/summary")
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div>
      <TopBar />
      <Breadcrumbs
        items={[{ label: "Dashboard" }]}
        left={
          <p className="text-sm text-gray-500">
            Welcome back, <span className="text-blue-600 font-medium">{userName}!</span>
          </p>
        }
      />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-4 space-y-6">
        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4">
            Couldn't load dashboard data: {error}
          </div>
        )}

        {!data && !error && <p className="text-gray-400">Loading...</p>}

        {data && (
          <>
            <StatCardsRow data={data} />

            <div className="flex flex-wrap gap-6">
              <RevenueChart data={data.revenue_overview} />
              <OccupancyDonut data={data} />
              <ActivityFeed activities={data.recent_activities} />
            </div>

            <div className="flex flex-wrap gap-6">
              <LeaseExpiryTable rows={data.lease_expiry_overview} />
              <PropertiesByLocation data={data.properties_by_location} />
            </div>
          </>
        )}
      </main>
      {showTour && <OnboardingTour onComplete={() => setShowTour(false)} />}
    </div>
  );
}