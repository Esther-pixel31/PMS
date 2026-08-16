"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { User, Mail, Phone, Briefcase, IdCard, Building2, Home, Lightbulb } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import type { Property, UnitDetailed } from "@/lib/types";

export default function NewTenantPage() {
  const router = useRouter();
  const [properties, setProperties] = useState<Property[]>([]);
  const [units, setUnits] = useState<UnitDetailed[]>([]);
  const [propertyId, setPropertyId] = useState("");
  const [unitId, setUnitId] = useState("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [profession, setProfession] = useState("");
  const [openingBalance, setOpeningBalance] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<Property[]>("/properties/").then(setProperties).catch(() => {});
  }, []);

  useEffect(() => {
    if (!propertyId) {
      setUnits([]);
      setUnitId("");
      return;
    }
    apiFetch<UnitDetailed[]>(`/units/detailed?property_id=${propertyId}`)
      .then((all) => setUnits(all.filter((u) => u.status === "vacant")))
      .catch(() => {});
    setUnitId("");
  }, [propertyId]);

  const selectedProperty = properties.find((p) => p.id === propertyId);
  const selectedUnit = units.find((u) => u.id === unitId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      // Step 1: create the tenant record
      const tenant = await apiFetch<{ id: string }>("/tenants/", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName,
          email: email || null,
          phone: phone || null,
          id_number: idNumber || null,
          profession: profession || null,
        }),
      });

      // Step 2: create the lease, assigning them to the chosen unit
      await apiFetch("/leases/", {
        method: "POST",
        body: JSON.stringify({
          unit_id: unitId,
          tenant_id: tenant.id,
          start_date: startDate,
          opening_balance: openingBalance ? Number(openingBalance) : 0,
        }),
      });

      router.push("/tenants");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to admit tenant");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <TopBar notificationCount={3} />
      <Breadcrumbs
        items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Tenants", href: "/tenants" }, { label: "New Tenant" }]}
        left={<PageGreeting />}
      />

      <main className="px-8 pb-8 pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 h-fit">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
                <User size={20} className="text-blue-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">Admit a New Tenant</h2>
                <p className="text-sm text-gray-500">Assign them to a house number as you add them</p>
              </div>
            </div>

            {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Property + Unit selection first */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Property</label>
                  <select
                    required
                    value={propertyId}
                    onChange={(e) => setPropertyId(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
                  >
                    <option value="">Select a property</option>
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">House Number</label>
                  <select
                    required
                    value={unitId}
                    onChange={(e) => setUnitId(e.target.value)}
                    disabled={!propertyId}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white disabled:bg-gray-50 disabled:text-gray-400"
                  >
                    <option value="">
                      {propertyId ? (units.length ? "Select a house number" : "No vacant units") : "Select a property first"}
                    </option>
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.house_number} — KES {u.rent.toLocaleString()}/mo
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <hr className="border-gray-100" />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Vincent Olagu"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0712345678"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">ID Number</label>
                  <input
                    type="text"
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value)}
                    placeholder="e.g. 12345678"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Profession</label>
                  <input
                    type="text"
                    value={profession}
                    onChange={(e) => setProfession(e.target.value)}
                    placeholder="e.g. Teacher"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Opening Balance (KES) <span className="text-gray-400 font-normal">— optional</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={openingBalance}
                    onChange={(e) => setOpeningBalance(e.target.value)}
                    placeholder="0"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    If this tenant already owed rent, water, or other charges from before you started using this system,
                    enter the total amount here — it will be added to their first invoice.
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Move-in Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-6 py-2.5 transition-colors"
                >
                  {submitting ? "Admitting..." : "Admit Tenant"}
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/tenants")}
                  className="text-gray-500 hover:text-gray-700 text-sm font-medium px-5 py-2.5"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>

          <div className="space-y-4">
            <div className="bg-gradient-to-br from-[#0b2e6b] to-[#1a56b0] rounded-2xl p-6 text-white relative overflow-hidden">
              <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/5 rounded-full" />
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mb-4">
                  <User size={26} className="text-white" />
                </div>
                <h3 className="text-lg font-bold mb-1">{fullName || "Tenant name"}</h3>

                <div className="flex items-center gap-1.5 text-sm text-blue-100 mb-1">
                  <Building2 size={14} /> {selectedProperty?.name || "Property not set"}
                </div>
                <div className="flex items-center gap-1.5 text-sm text-blue-100 mb-5">
                  <Home size={14} /> {selectedUnit?.house_number || "House number not set"}
                </div>

                <div className="space-y-3 text-sm pt-4 border-t border-white/10">
                  <div className="flex items-center gap-2 text-blue-100">
                    <Mail size={14} /> {email || "Email not set"}
                  </div>
                  <div className="flex items-center gap-2 text-blue-100">
                    <Phone size={14} /> {phone || "Phone not set"}
                  </div>
                  <div className="flex items-center gap-2 text-blue-100">
                    <IdCard size={14} /> {idNumber || "ID not set"}
                  </div>
                  <div className="flex items-center gap-2 text-blue-100">
                    <Briefcase size={14} /> {profession || "Profession not set"}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 text-gray-700 font-semibold text-sm mb-3">
                <Lightbulb size={16} className="text-amber-500" />
                Note
              </div>
              <p className="text-sm text-gray-500">
                Only vacant house numbers show up here. Once you admit this tenant, that unit
                automatically becomes occupied.
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Onboarding a tenant who moved in a while ago? An approximate move-in date is fine
                — it&apos;s just for record-keeping and doesn&apos;t affect rent, garbage, or
                water charges.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}