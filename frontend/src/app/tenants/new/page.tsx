"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { User, Mail, Phone, Briefcase, IdCard, Building2, Home, Lightbulb, UserPlus, History } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import type { Property, UnitDetailed, LeaseOrigin, Tenant } from "@/lib/types";

export default function NewTenantPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const existingTenantId = searchParams.get("existing_tenant_id");
  const isAssigningUnit = Boolean(existingTenantId);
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

  const [leaseOrigin, setLeaseOrigin] = useState<LeaseOrigin>("new_tenancy");
  const [billingStartDate, setBillingStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [depositHeldAmount, setDepositHeldAmount] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loadingTenant, setLoadingTenant] = useState(false);

  useEffect(() => {
    apiFetch<Property[]>("/properties/").then(setProperties).catch(() => {});
  }, []);

  // If the landlord only has one property, there's nothing to choose —
  // select it automatically so they don't have to click through a dropdown
  // of one.
  useEffect(() => {
    if (properties.length === 1 && !propertyId) {
      setPropertyId(properties[0].id);
    }
  }, [properties, propertyId]);

  useEffect(() => {
  if (!existingTenantId) return;

  setLoadingTenant(true);
  setError(null);

  apiFetch<Tenant>(`/tenants/${existingTenantId}`)
    .then((tenant) => {
      setFullName(tenant.full_name);
      setEmail(tenant.email || "");
      setPhone(tenant.phone || "");
      setIdNumber(tenant.id_number || "");
      setProfession(tenant.profession || "");
    })
    .catch((err) => {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load existing tenant"
      );
    })
    .finally(() => setLoadingTenant(false));
}, [existingTenantId]);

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
  const isMigrated = leaseOrigin === "migrated_existing";
  const hasSingleProperty = properties.length === 1;

  async function handleSubmit(e: React.FormEvent) {
  e.preventDefault();
  setError(null);
  setSubmitting(true);

  try {
    let tenantId = existingTenantId;

    if (!tenantId) {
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

      tenantId = tenant.id;
    }

    await apiFetch("/leases/", {
      method: "POST",
      body: JSON.stringify({
        unit_id: unitId,
        tenant_id: tenantId,
        start_date: startDate,
        opening_balance: isMigrated ? (openingBalance ? Number(openingBalance) : 0) : 0,
        lease_origin: leaseOrigin,
        billing_start_date: isMigrated ? billingStartDate : null,
        deposit_held_amount: isMigrated
          ? Number(depositHeldAmount || 0)
          : 0,
      }),
    });

    router.push("/tenants");
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : isAssigningUnit
          ? "Failed to assign unit"
          : "Failed to admit tenant"
    );
  } finally {
    setSubmitting(false);
  }
}
  return (
    <div>
      <TopBar />
      <Breadcrumbs
        items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Tenants", href: "/tenants" }, { label: isAssigningUnit ? "Assign Unit" : "New Tenant" }]}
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
                <h2 className="font-bold text-gray-900">
                  {isAssigningUnit ? "Assign Another Unit" : "Admit a New Tenant"}
                </h2>

                <p className="text-sm text-gray-500">
                  {isAssigningUnit
                    ? `Create another tenancy for ${fullName || "this tenant"}`
                    : "Assign them to a house number as you add them"}
                </p>
              </div>
            </div>

            {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-5">
            {!isAssigningUnit && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Is this a new tenancy or an existing tenant?</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setLeaseOrigin("new_tenancy")}
                    className={`flex items-center gap-2 border rounded-lg px-4 py-3 text-sm text-left transition-colors ${
                      leaseOrigin === "new_tenancy" ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <UserPlus size={16} className={leaseOrigin === "new_tenancy" ? "text-blue-600" : "text-gray-400"} />
                    <div>
                      <p className="font-medium">New Tenancy</p>
                      <p className="text-xs opacity-70">A genuinely new move-in</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeaseOrigin("migrated_existing")}
                    className={`flex items-center gap-2 border rounded-lg px-4 py-3 text-sm text-left transition-colors ${
                      isMigrated ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <History size={16} className={isMigrated ? "text-blue-600" : "text-gray-400"} />
                    <div>
                      <p className="font-medium">Existing Tenant</p>
                      <p className="text-xs opacity-70">Entering them into the system now</p>
                    </div>
                  </button>
                </div>
              </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Property</label>
                  {hasSingleProperty ? (
                    <div className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2.5 text-sm text-gray-600 flex items-center gap-1.5">
                      <Building2 size={14} className="text-gray-400" /> {properties[0].name}
                    </div>
                  ) : (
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
                  )}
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

                {/* Existing tenant summary when assigning another unit */}
                {isAssigningUnit && (
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-blue-500 mb-1">
                      Existing Tenant
                    </p>

                    <p className="font-semibold text-gray-900">
                      {loadingTenant ? "Loading tenant..." : fullName}
                    </p>

                    {!loadingTenant && (
                      <div className="text-sm text-gray-500 mt-1 space-y-0.5">
                        {phone && <p>{phone}</p>}
                        {email && <p>{email}</p>}
                        {idNumber && <p>ID: {idNumber}</p>}
                        {profession && <p>{profession}</p>}
                      </div>
                    )}
                  </div>
                )}

                {/* Personal details are only entered when creating a new tenant */}
                {!isAssigningUnit && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Full Name
                      </label>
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
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Email
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Phone Number
                        </label>
                        <input
                          type="text"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="e.g. 0712345678"
                          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          ID Number
                        </label>
                        <input
                          type="text"
                          value={idNumber}
                          onChange={(e) => setIdNumber(e.target.value)}
                          placeholder="e.g. 12345678"
                          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Profession
                        </label>
                        <input
                          type="text"
                          value={profession}
                          onChange={(e) => setProfession(e.target.value)}
                          placeholder="e.g. Teacher"
                          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* Move-in date applies to every tenancy; opening balance moved into the
                    Existing Tenant section below since a brand-new tenancy never has one */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Move-in Date
                    </label>

                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />

                    <p className="text-xs text-gray-400 mt-1">
                      {isMigrated
                        ? "Their real, historical move-in date — this stays accurate even if it's years ago."
                        : "When they're actually moving into this unit."}
                    </p>
                  </div>
                </div>

              {isMigrated && (
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 space-y-4">
                  <p className="text-sm font-medium text-amber-800">Existing Tenant Details</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Opening Balance (KES){" "}
                        <span className="text-gray-400 font-normal">— optional</span>
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={openingBalance}
                        onChange={(e) => setOpeningBalance(e.target.value)}
                        placeholder="0"
                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Any rent, water, or other charges already owed for this tenancy.
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Billing Start Date</label>
                      <input
                        type="date"
                        required={isMigrated}
                        value={billingStartDate}
                        onChange={(e) => setBillingStartDate(e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        When you'll start billing them through this system. Prevents accidentally generating invoices for periods before they joined.
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Deposit Already Held (KES)</label>
                      <input
                        type="number"
                        min={0}
                        value={depositHeldAmount}
                        onChange={(e) => setDepositHeldAmount(e.target.value)}
                        placeholder="0"
                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        How much of their deposit you already hold, if any. This won't be auto-billed on their first invoice.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting || loadingTenant}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-6 py-2.5 transition-colors"
                >
                  {submitting
                    ? isAssigningUnit
                      ? "Assigning..."
                      : "Admitting..."
                    : isAssigningUnit
                      ? "Assign Unit"
                      : "Admit Tenant"}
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
              {!isMigrated ? (
                <p className="text-sm text-gray-500 mt-2">
                  As a new tenancy, their unit's deposit amount will automatically appear on their
                  first invoice alongside rent.
                </p>
              ) : (
                <p className="text-sm text-gray-500 mt-2">
                  As an existing tenant, their deposit won't be automatically billed — only what
                  you explicitly bill later, if anything is still outstanding.
                </p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}