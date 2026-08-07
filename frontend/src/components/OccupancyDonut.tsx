"use client";

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import type { DashboardSummary } from "@/lib/types";

export default function OccupancyDonut({ data }: { data: DashboardSummary }) {
  const chartData = [
    { name: "Occupied", value: data.occupied_units, color: "#16a34a" },
    { name: "Vacant", value: data.vacant_units, color: "#e5e7eb" },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 w-full lg:w-72 flex flex-col">
      <h3 className="font-bold text-gray-900 mb-4">Unit Occupancy</h3>

      <div className="relative h-48 flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              innerRadius={62}
              outerRadius={85}
              startAngle={90}
              endAngle={-270}
              stroke="none"
            >
              {chartData.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-gray-900">{data.occupancy_percent}%</span>
          <span className="text-xs text-gray-400">Occupied</span>
        </div>
      </div>

      <div className="space-y-2 mt-2">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-gray-600">
            <span className="w-2.5 h-2.5 rounded-full bg-green-600" /> Occupied
          </span>
          <span className="font-medium text-gray-900">{data.occupied_units} Units</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-gray-600">
            <span className="w-2.5 h-2.5 rounded-full bg-gray-200" /> Vacant
          </span>
          <span className="font-medium text-gray-900">{data.vacant_units} Units</span>
        </div>
        <div className="flex items-center justify-between text-sm pt-2 border-t border-gray-100">
          <span className="text-gray-600">Total Units</span>
          <span className="font-semibold text-gray-900">{data.total_units}</span>
        </div>
      </div>
    </div>
  );
}