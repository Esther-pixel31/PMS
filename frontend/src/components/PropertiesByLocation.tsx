import Link from "next/link";
import type { PropertyLocationCount } from "@/lib/types";

export default function PropertiesByLocation({ data }: { data: PropertyLocationCount[] }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 w-full lg:w-96">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="font-bold text-gray-900">Properties by Location</h3>
        <Link href="/locations" className="text-sm text-blue-600 font-medium hover:underline">
          View All
        </Link>
      </div>

      {/* Map placeholder - real map integration can come later */}
      <div className="h-40 bg-gray-50 rounded-xl mb-4 flex items-center justify-center text-gray-300 text-sm">
        Map view
      </div>

      <div className="space-y-3">
        {data.length === 0 && <p className="text-sm text-gray-400">No properties yet.</p>}
        {data.map((loc) => (
          <div key={loc.location_name} className="flex items-center justify-between text-sm">
            <span className="text-gray-800 font-medium">{loc.location_name}</span>
            <span className="text-gray-500">{loc.property_count} Properties</span>
          </div>
        ))}
      </div>
    </div>
  );
}