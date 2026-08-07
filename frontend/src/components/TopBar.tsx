"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Bell, ChevronDown, User as UserIcon } from "lucide-react";
import { clearToken, getUserName } from "@/lib/auth";

interface TopBarProps {
  notificationCount?: number;
}

export default function TopBar({ notificationCount = 0 }: TopBarProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userName, setUserNameState] = useState("Admin");

  useEffect(() => {
    setUserNameState(getUserName());
  }, []);

  function handleLogout() {
    clearToken();
    router.push("/login");
  }

  return (
    <header className="h-20 flex items-center justify-end px-8 bg-white border-b border-gray-100">
      <div className="flex items-center gap-5">
        <div className="hidden md:flex items-center gap-2 bg-gray-50 rounded-lg px-4 py-2.5 w-72 border border-gray-100">
          <Search size={16} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search anything..."
            className="bg-transparent outline-none text-sm text-gray-600 placeholder:text-gray-400 w-full"
          />
        </div>

        <button className="relative text-gray-500 hover:text-gray-700">
          <Bell size={20} />
          {notificationCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-blue-600 text-white text-[10px] font-bold rounded-full w-4.5 h-4.5 min-w-[18px] min-h-[18px] flex items-center justify-center">
              {notificationCount}
            </span>
          )}
        </button>

        <div className="relative">
          <button onClick={() => setMenuOpen((o) => !o)} className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center">
              <UserIcon size={18} className="text-blue-600" />
            </div>
            <span className="text-sm font-medium text-gray-700">{userName}</span>
            <ChevronDown size={16} className="text-gray-400" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-100 rounded-lg shadow-lg py-1 z-50">
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                Log Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}