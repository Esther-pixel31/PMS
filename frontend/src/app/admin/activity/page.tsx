"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface ActivityEntry {
  id: string;
  created_at: string;
  action: string;
  description: string;
  actor_email: string | null;
}

export default function AdminActivityPage() {
  const [logs, setLogs] = useState<ActivityEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<ActivityEntry[]>("/admin/activity-logs?limit=100").then(setLogs).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <header className="h-20 flex items-center gap-3 pl-16 pr-4 sm:pr-6 lg:px-8 bg-white border-b border-gray-100">
        <h1 className="text-xl font-bold text-gray-900">Activity Logs</h1>
      </header>

      <main className="p-4 sm:p-6 lg:p-8">
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto"><table className="rtable w-full lg:min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-6 py-3 font-medium">When</th>
                  <th className="px-6 py-3 font-medium">Actor</th>
                  <th className="px-6 py-3 font-medium">Action</th>
                  <th className="px-6 py-3 font-medium">Description</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                    <td className="px-6 py-4 text-gray-600 whitespace-nowrap">{new Date(l.created_at).toLocaleString()}</td>
                    <td data-label="Actor" className="px-6 py-4 text-gray-600">{l.actor_email || "System"}</td>
                    <td data-label="Action" className="px-6 py-4 text-gray-600">{l.action.replace(/_/g, " ")}</td>
                    <td data-label="Description" className="px-6 py-4 text-gray-700">{l.description}</td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          </div>
        )}
      </main>
    </div>
  );
}