"use client";

import { useEffect, useState } from "react";
import { Building2, Mail, Phone, MapPin, Save, Percent } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import type { Organization } from "@/lib/types";

export default function OrganisationPage() {
  const [org, setOrg] = useState<Organization | null>(null);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [taxRate, setTaxRate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    apiFetch<{ organization_id: string }>("/auth/me")
      .then((me) => apiFetch<Organization>(`/organizations/${me.organization_id}`))
      .then((data) => {
        setOrg(data);
        setName(data.name);
        setAddress(data.address || "");
        setPhone(data.phone || "");
        setEmail(data.email || "");
        setTaxRate(data.tax_rate_percent?.toString() || "");
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load organisation"))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!org) return;
    setError(null);
    setSuccess(false);
    setSaving(true);

    try {
      await apiFetch(`/organizations/${org.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name,
          address,
          phone,
          email,
          tax_entity_type: taxRate === "7.5" ? "individual" : taxRate === "30" ? "company" : null,
          tax_rate_percent: taxRate ? Number(taxRate) : null,
        }),
      });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save changes");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <TopBar />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Organisation" }]} left={<PageGreeting />} />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2">
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 h-fit">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
                  <Building2 size={20} className="text-blue-600" />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">Organisation Details</h2>
                  <p className="text-sm text-gray-500">
                    This information appears on every invoice and report you generate
                  </p>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>
              )}
              {success && (
                <div className="bg-green-50 text-green-600 text-sm rounded-lg px-4 py-2.5 mb-4">
                  Organisation details saved.
                </div>
              )}

              <form onSubmit={handleSave} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Organisation Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. Nairobi, Kenya"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+254 7XX XXX XXX"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Tax Rate</label>
                  <select
                    value={taxRate}
                    onChange={(e) => setTaxRate(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
                  >
                    <option value="">Not set</option>
                    <option value="7.5">7.5% — Individual (on gross income)</option>
                    <option value="30">30% — Company (on net income)</option>
                  </select>
                  <p className="text-xs text-gray-400 mt-1">
                    Used to estimate monthly tax on your Owner Statement. Confirm with KRA before filing.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-6 py-2.5 transition-colors"
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </form>
            </div>

            {/* Preview */}
            <div className="bg-gradient-to-br from-[#0b2e6b] to-[#1a56b0] rounded-2xl p-6 text-white h-fit relative overflow-hidden">
              <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/5 rounded-full" />
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mb-4">
                  <Building2 size={26} className="text-white" />
                </div>
                <h3 className="text-lg font-bold mb-4">{name || "Organisation name"}</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-blue-100">
                    <MapPin size={14} /> {address || "Address not set"}
                  </div>
                  <div className="flex items-center gap-2 text-blue-100">
                    <Phone size={14} /> {phone || "Phone not set"}
                  </div>
                  <div className="flex items-center gap-2 text-blue-100">
                    <Mail size={14} /> {email || "Email not set"}
                  </div>
                  {taxRate && (
                    <div className="flex items-center gap-2 text-blue-100 pt-3 border-t border-white/10">
                      <Percent size={14} /> {taxRate}% tax rate
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}