import Link from "next/link";
import type { LeaseExpiryRow } from "@/lib/types";

function formatDate(dateStr: string | null) {
  if (!dateStr) return "-";
  return new Date(dateStr).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" });
}

export default function LeaseExpiryTable({ rows }: { rows: LeaseExpiryRow[] }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 flex-1 min-w-0 w-full lg:min-w-[400px]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="font-bold text-gray-900">Lease Expiry Overview</h3>
        <Link href="/leases" className="text-sm text-blue-600 font-medium hover:underline">
          View All
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="rtable w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 text-xs uppercase tracking-wide">
              <th className="pb-3 font-medium">Tenant</th>
              <th className="pb-3 font-medium">Unit</th>
              <th className="pb-3 font-medium">Lease End Date</th>
              <th className="pb-3 font-medium">Days Left</th>
              <th className="pb-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-gray-400">
                  No active leases to display.
                </td>
              </tr>
            )}
            {rows.map((row, i) => (
              <tr key={i} className="border-t border-gray-50">
                <td className="py-3 text-gray-800 font-medium">{row.tenant_name}</td>
                <td data-label="Unit" className="py-3 text-gray-600">{row.house_number}</td>
                <td data-label="Lease End Date" className="py-3 text-gray-600">{formatDate(row.lease_end_date)}</td>
                <td data-label="Days Left" className="py-3 text-gray-600">{row.days_left ?? "-"}</td>
                <td data-label="Status" className="py-3">
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                      row.status === "upcoming"
                        ? "bg-amber-50 text-amber-600"
                        : "bg-green-50 text-green-600"
                    }`}
                  >
                    {row.status === "upcoming" ? "Upcoming" : "Active"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}