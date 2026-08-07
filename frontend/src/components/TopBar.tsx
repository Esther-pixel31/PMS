"use client";

import { Menu, Search, Bell, ChevronDown, User as UserIcon } from "lucide-react";

interface TopBarProps {
  title: string;
  subtitle?: string;
  notificationCount?: number;
  userName?: string;
}

export default function TopBar({
  title,
  subtitle,
  notificationCount = 0,
  userName = "Admin",
}: TopBarProps) {
  return (
    <header className="h-20 flex items-center justify-between px-8 bg-white border-b border-gray-100">
      <div className="flex items-center gap-4">
        <button className="text-gray-500 hover:text-gray-700 md:hidden">
          <Menu size={22} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">{title}</h1>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-0.5">
              {subtitle} <span className="text-blue-600 font-medium">{userName}!</span>
            </p>
          )}
        </div>
      </div>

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

        <button className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center">
            <UserIcon size={18} className="text-blue-600" />
          </div>
          <span className="text-sm font-medium text-gray-700">{userName}</span>
          <ChevronDown size={16} className="text-gray-400" />
        </button>
      </div>
    </header>
  );
}