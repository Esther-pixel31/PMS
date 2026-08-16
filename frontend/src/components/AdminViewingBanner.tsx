"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, X } from "lucide-react";
import { getViewingOrgId, getViewingOrgName, stopViewingOrg, isPlatformAdmin } from "@/lib/auth";

export default function AdminViewingBanner() {
  const router = useRouter();
  const [orgName, setOrgName] = useState<string | null>(null);

  useEffect(() => {
    if (isPlatformAdmin() && getViewingOrgId()) {
      setOrgName(getViewingOrgName());
    }
  }, []);

  if (!orgName) return null;

  function handleExit() {
    stopViewingOrg();
    router.push("/admin/companies");
  }

  return (
    <div className="bg-amber-500 text-white text-sm px-6 py-2 flex items-center justify-between">
      <span className="flex items-center gap-2">
        <Eye size={14} /> Admin View — viewing <strong>{orgName}</strong>&apos;s dashboard
      </span>
      <button onClick={handleExit} className="flex items-center gap-1 font-medium hover:underline">
        <X size={13} /> Exit
      </button>
    </div>
  );
}