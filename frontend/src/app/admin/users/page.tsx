"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface AdminUser {
  id: string;
  organization_name: string;
  email: string;
  full_name: string;
  role: string;
  is_platform_admin: boolean;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<AdminUser[]>("/admin/users")
      .then(setUsers)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <header className="h-20 flex items-center gap-3 pl-16 pr-4 sm:pr-6 lg:px-8 bg-white border-b border-gray-100">
        <h1 className="text-xl font-bold text-gray-900">Users</h1>
      </header>

      <main className="p-4 sm:p-6 lg:p-8">
        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4 mb-4">{error}</div>}
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto"><table className="rtable w-full lg:min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-6 py-3 font-medium">Name</th>
                  <th className="px-6 py-3 font-medium">Email</th>
                  <th className="px-6 py-3 font-medium">Company</th>
                  <th className="px-6 py-3 font-medium">Role</th>
                  <th className="px-6 py-3 font-medium">Platform Admin</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                    <td className="px-6 py-4 font-medium text-gray-900">{u.full_name}</td>
                    <td data-label="Email" className="px-6 py-4 text-gray-600">{u.email}</td>
                    <td data-label="Company" className="px-6 py-4 text-gray-600">{u.organization_name}</td>
                    <td data-label="Role" className="px-6 py-4 text-gray-600 capitalize">
                      {u.is_platform_admin ? "Admin" : u.role}
                    </td>
                    <td data-label="Platform Admin" className="px-6 py-4">
                      {u.is_platform_admin ? (
                        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-blue-50 text-blue-600">Yes</span>
                      ) : (
                        <span className="text-gray-300 text-xs">-</span>
                      )}
                    </td>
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