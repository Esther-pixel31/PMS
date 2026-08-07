import { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  iconBg: string;
  label: string;
  value: string;
  sublabel: string;
  sublabelColor?: string;
}

export default function StatCard({
  icon: Icon,
  iconBg,
  label,
  value,
  sublabel,
  sublabelColor = "text-gray-400",
}: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 flex-1 min-w-[180px]">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${iconBg}`}>
        <Icon size={20} className="text-white" strokeWidth={2.2} />
      </div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      <p className={`text-xs mt-1 ${sublabelColor}`}>{sublabel}</p>
    </div>
  );
}