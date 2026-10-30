"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, Bell, ChevronDown, User as UserIcon, X } from "lucide-react";
import { getUserName } from "@/lib/auth";
import { apiFetch, logout } from "@/lib/api";
import Link from "next/link";

interface Notification {
  id: string;
  title: string;
  message: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

interface SearchResults {
  tenants: { id: string; label: string; link: string }[];
  properties: { id: string; label: string; link: string }[];
  units: { id: string; label: string; link: string }[];
  invoices: { id: string; label: string; link: string }[];
}

export default function TopBar() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userName, setUserNameState] = useState("Admin");

  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setUserNameState(getUserName());
    loadUnreadCount();
    const interval = setInterval(loadUnreadCount, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, []);

  function loadUnreadCount() {
    apiFetch<{ count: number }>("/notifications/unread-count")
      .then((r) => setUnreadCount(r.count))
      .catch(() => {});
  }

  function openNotifications() {
    setNotifOpen((o) => !o);
    if (!notifOpen) {
      apiFetch<Notification[]>("/notifications/")
        .then(setNotifications)
        .catch(() => {});
    }
  }

  async function handleNotificationClick(n: Notification) {
    if (!n.is_read) {
      await apiFetch(`/notifications/${n.id}/read`, { method: "PATCH" }).catch(() => {});
      setUnreadCount((c) => Math.max(0, c - 1));
      setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x)));
    }
    if (n.link) {
      router.push(n.link);
      setNotifOpen(false);
    }
  }

  async function handleMarkAllRead() {
    await apiFetch("/notifications/mark-all-read", { method: "PATCH" }).catch(() => {});
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  }

  function handleSearchChange(value: string) {
    setQuery(value);
    if (searchTimer.current) clearTimeout(searchTimer.current);

    if (value.trim().length < 2) {
      setResults(null);
      setSearchOpen(false);
      return;
    }

    searchTimer.current = setTimeout(() => {
      apiFetch<SearchResults>(`/search/?q=${encodeURIComponent(value)}`)
        .then((r) => {
          setResults(r);
          setSearchOpen(true);
        })
        .catch(() => {});
    }, 300);
  }

  function goToResult(link: string) {
    router.push(link);
    setSearchOpen(false);
    setQuery("");
  }

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  const hasResults =
    results && (results.tenants.length || results.properties.length || results.units.length || results.invoices.length);

  return (
    <header className="h-20 flex items-center justify-end pl-16 pr-4 sm:pr-6 lg:px-8 bg-white border-b border-gray-100">
      <div className="flex items-center gap-3 sm:gap-5">
        {/* Search */}
        <div className="relative hidden md:block">
          <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-4 py-2.5 w-72 border border-gray-100">
            <Search size={16} className="text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => handleSearchChange(e.target.value)}
              onFocus={() => query.length >= 2 && setSearchOpen(true)}
              placeholder="Search tenants, properties, invoices..."
              className="bg-transparent outline-none text-sm text-gray-600 placeholder:text-gray-400 w-full"
            />
            {query && (
              <button onClick={() => { setQuery(""); setResults(null); setSearchOpen(false); }}>
                <X size={14} className="text-gray-400" />
              </button>
            )}
          </div>

          {searchOpen && (
            <div className="absolute left-0 mt-2 w-96 max-w-[calc(100vw-2rem)] bg-white border border-gray-100 rounded-xl shadow-lg z-50 max-h-96 overflow-y-auto">
              {!hasResults && (
                <p className="px-4 py-4 text-sm text-gray-400">No results for &quot;{query}&quot;</p>
              )}
              {results && results.tenants.length > 0 && (
                <div className="py-2">
                  <p className="px-4 py-1 text-xs font-semibold text-gray-400 uppercase">Tenants</p>
                  {results.tenants.map((r) => (
                    <button key={r.id} onClick={() => goToResult(r.link)} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      {r.label}
                    </button>
                  ))}
                </div>
              )}
              {results && results.properties.length > 0 && (
                <div className="py-2 border-t border-gray-50">
                  <p className="px-4 py-1 text-xs font-semibold text-gray-400 uppercase">Properties</p>
                  {results.properties.map((r) => (
                    <button key={r.id} onClick={() => goToResult(r.link)} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      {r.label}
                    </button>
                  ))}
                </div>
              )}
              {results && results.units.length > 0 && (
                <div className="py-2 border-t border-gray-50">
                  <p className="px-4 py-1 text-xs font-semibold text-gray-400 uppercase">Units</p>
                  {results.units.map((r) => (
                    <button key={r.id} onClick={() => goToResult(r.link)} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      {r.label}
                    </button>
                  ))}
                </div>
              )}
              {results && results.invoices.length > 0 && (
                <div className="py-2 border-t border-gray-50">
                  <p className="px-4 py-1 text-xs font-semibold text-gray-400 uppercase">Invoices</p>
                  {results.invoices.map((r) => (
                    <button key={r.id} onClick={() => goToResult(r.link)} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      {r.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button onClick={openNotifications} className="relative text-gray-500 hover:text-gray-700">
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-blue-600 text-white text-[10px] font-bold rounded-full w-4.5 h-4.5 min-w-[18px] min-h-[18px] flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] max-w-80 bg-white border border-gray-100 rounded-xl shadow-lg z-50 max-h-96 overflow-y-auto">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
                <span className="text-sm font-semibold text-gray-900">Notifications</span>
                {unreadCount > 0 && (
                  <button onClick={handleMarkAllRead} className="text-xs text-blue-600 hover:underline">
                    Mark all read
                  </button>
                )}
              </div>
              {notifications.length === 0 && (
                <p className="px-4 py-6 text-sm text-gray-400 text-center">No notifications yet</p>
              )}
              {notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleNotificationClick(n)}
                  className={`w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-gray-50 ${!n.is_read ? "bg-blue-50/40" : ""}`}
                >
                  <p className="text-sm font-medium text-gray-900">{n.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
                  <p className="text-[11px] text-gray-400 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative">
          <button onClick={() => setMenuOpen((o) => !o)} className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center">
              <UserIcon size={18} className="text-blue-600" />
            </div>
            <span className="hidden sm:inline text-sm font-medium text-gray-700 max-w-[10rem] truncate">{userName}</span>
            <ChevronDown size={16} className="text-gray-400" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-100 rounded-lg shadow-lg py-1 z-50">
              <Link
                href="/settings"
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                Settings
              </Link>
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