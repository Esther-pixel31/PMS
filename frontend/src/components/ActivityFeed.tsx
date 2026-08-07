import { Building2, User, FileText, Droplet } from "lucide-react";
import type { RecentActivity } from "@/lib/types";

const ICON_MAP: Record<string, { icon: typeof Building2; bg: string; color: string }> = {
  property_added: { icon: Building2, bg: "bg-blue-50", color: "text-blue-600" },
  tenant_added: { icon: User, bg: "bg-green-50", color: "text-green-600" },
  lease_created: { icon: FileText, bg: "bg-purple-50", color: "text-purple-600" },
  water_reading: { icon: Droplet, bg: "bg-cyan-50", color: "text-cyan-600" },
};

function timeAgo(timestamp: string) {
  const diffMs = Date.now() - new Date(timestamp).getTime();
  const hours = Math.floor(diffMs / 3600000);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function ActivityFeed({ activities }: { activities: RecentActivity[] }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 w-full lg:w-80">
      <h3 className="font-bold text-gray-900 mb-4">Recent Activities</h3>
      <div className="space-y-4">
        {activities.length === 0 && <p className="text-sm text-gray-400">No recent activity.</p>}
        {activities.map((a, i) => {
          const cfg = ICON_MAP[a.type] || ICON_MAP.property_added;
          const Icon = cfg.icon;
          return (
            <div key={i} className="flex items-start gap-3">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${cfg.bg}`}>
                <Icon size={16} className={cfg.color} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">{a.title}</p>
                <p className="text-xs text-gray-500 truncate">{a.subtitle}</p>
              </div>
              <span className="text-xs text-gray-400 whitespace-nowrap">{timeAgo(a.timestamp)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}