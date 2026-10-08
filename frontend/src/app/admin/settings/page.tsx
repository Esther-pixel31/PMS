"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Setting { key: string; value: string | null; }

const LABELS: Record<string, string> = {
  saas_name: "SaaS Name",
  support_email: "Support Email",
  support_phone: "Support Phone",
  trial_days: "Trial Duration (days)",
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  function loadData() {
    apiFetch<Setting[]>("/admin/settings").then(setSettings).finally(() => setLoading(false));
  }

  useEffect(() => { loadData(); }, []);

  function updateLocal(key: string, value: string) {
    setSettings((prev) => prev.map((s) => (s.key === key ? { ...s, value } : s)));
  }

  async function handleSave(key: string) {
    const setting = settings.find((s) => s.key === key);
    if (!setting) return;
    setSaving(key);
    try {
      await apiFetch(`/admin/settings/${key}`, {
        method: "PUT",
        body: JSON.stringify({ value: setting.value || "" }),
      });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(null);
    }
  }

  return (
    <div>
      <header className="h-20 flex items-center gap-3 pl-16 pr-4 sm:pr-6 lg:px-8 bg-white border-b border-gray-100">
        <h1 className="text-xl font-bold text-gray-900">Settings</h1>
      </header>

      <main className="p-4 sm:p-6 lg:p-8 max-w-2xl">
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
            {settings.map((s) => (
              <div key={s.key} className="flex items-end gap-3">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{LABELS[s.key] || s.key}</label>
                  <input
                    type="text"
                    value={s.value || ""}
                    onChange={(e) => updateLocal(s.key, e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <button
                  onClick={() => handleSave(s.key)}
                  disabled={saving === s.key}
                  className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-4 py-2.5"
                >
                  <Save size={14} /> {saving === s.key ? "..." : "Save"}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}