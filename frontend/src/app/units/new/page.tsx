"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Grid3x3,
  Building2,
  Plus,
  Trash2,
  Users,
} from "lucide-react";

import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";
import type { Property, Unit, UnitType } from "@/lib/types";


const UNIT_TYPES = [
  { value: "", label: "Not set" },
  { value: "bedsitter", label: "Bedsitter" },
  { value: "studio", label: "Studio" },
  { value: "one_bedroom", label: "1 Bedroom" },
  { value: "two_bedroom", label: "2 Bedroom" },
  { value: "three_bedroom", label: "3 Bedroom" },
  { value: "four_plus_bedroom", label: "4+ Bedroom" },
];


type Mode = "single" | "bulk";


interface UnitRow {
  house_number: string;
  unit_type: UnitType | "";
  rent: string;
  garbage_fee: string;
  deposit_amount: string;
  penalty_fee: string;
  penalty_period: "daily" | "weekly" | "monthly";
  penalty_grace_days: string;
  parking_fee: string;
  security_fee: string;
  internet_fee: string;
  other_recurring_fee: string;
  other_recurring_description: string;
}


function emptyUnit(index = 1): UnitRow {
  return {
    house_number: String(index),
    unit_type: "",
    rent: "",
    garbage_fee: "",
    deposit_amount: "",
    penalty_fee: "",
    penalty_period: "daily",
    penalty_grace_days: "0",
    parking_fee: "",
    security_fee: "",
    internet_fee: "",
    other_recurring_fee: "",
    other_recurring_description: "",
  };
}


export default function NewUnitPage() {
  const router = useRouter();

  const [properties, setProperties] = useState<Property[]>([]);
  const [propertyId, setPropertyId] = useState("");

  const [mode, setMode] = useState<Mode>("single");

  const [existingUnits, setExistingUnits] = useState<Unit[]>([]);
  const [loadingUnits, setLoadingUnits] = useState(false);

  const [rows, setRows] = useState<UnitRow[]>([emptyUnit()]);

  const [bulkType, setBulkType] = useState<UnitType | "">("");
  const [bulkRent, setBulkRent] = useState("");
  const [bulkDeposit, setBulkDeposit] = useState("");
  const [bulkGarbage, setBulkGarbage] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);


  useEffect(() => {
  async function loadProperties() {
    try {
      const data = await apiFetch<Property[]>("/properties/");
      setProperties(data);

      // If we arrived here immediately after creating a property,
      // automatically select that property.
      const params = new URLSearchParams(window.location.search);
      const propertyFromUrl = params.get("property_id");

      if (
        propertyFromUrl &&
        data.some((property) => property.id === propertyFromUrl)
      ) {
        setPropertyId(propertyFromUrl);
        setMode("bulk");
      }
    } catch {
      setError("Failed to load properties.");
    }
  }

  loadProperties();
}, []);

  // If the landlord only has one property, there's nothing to choose —
  // select it automatically so they don't have to click through a
  // dropdown of one (unless a specific property already came in via URL).
  useEffect(() => {
    if (properties.length === 1 && !propertyId) {
      setPropertyId(properties[0].id);
    }
  }, [properties, propertyId]);


  useEffect(() => {
  if (!propertyId) {
    setExistingUnits([]);
    return;
  }

  async function loadExistingUnits() {
    setLoadingUnits(true);
    setError(null);

    try {
      const units = await apiFetch<Unit[]>(
        `/units/?property_id=${propertyId}`
      );

      setExistingUnits(units);

      const property = properties.find(
        (item) => item.id === propertyId
      );

      if (!property) {
        return;
      }

      const remaining = Math.max(
        property.number_of_rooms - units.length,
        0
      );

      // If we came directly from New Property,
      // automatically prepare all of its unit rows.
      const params = new URLSearchParams(window.location.search);
      const propertyFromUrl = params.get("property_id");

      if (
        propertyFromUrl === propertyId &&
        remaining > 0
      ) {
        setMode("bulk");

        setRows(
          Array.from(
            { length: remaining },
            (_, index) =>
              emptyUnit(units.length + index + 1)
          )
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load existing units."
      );
    } finally {
      setLoadingUnits(false);
    }
  }

  loadExistingUnits();
}, [propertyId, properties]);


  const selectedProperty = properties.find(
    (property) => property.id === propertyId
  );

  const capacity = selectedProperty?.number_of_rooms ?? 0;

  const existingCount = existingUnits.length;

  const remainingCapacity = Math.max(
    capacity - existingCount,
    0
  );

  const hasSingleProperty = properties.length === 1;


  function updateRow(
    index: number,
    field: keyof UnitRow,
    value: string
  ) {
    setRows((current) =>
      current.map((row, rowIndex) =>
        rowIndex === index
          ? { ...row, [field]: value }
          : row
      )
    );
  }


  function addRow() {
    if (!propertyId) {
      setError("Select a property first.");
      return;
    }

    if (rows.length >= remainingCapacity) {
      setError(
        `Only ${remainingCapacity} more unit${
          remainingCapacity === 1 ? "" : "s"
        } can be created for this property.`
      );
      return;
    }

    setError(null);

    setRows((current) => [
      ...current,
      emptyUnit(existingCount + current.length + 1),
    ]);
  }


  function removeRow(index: number) {
    if (rows.length === 1) {
      return;
    }

    setRows((current) =>
      current.filter((_, rowIndex) => rowIndex !== index)
    );
  }


  function generateRemainingUnits() {
    if (!selectedProperty) {
      setError("Select a property first.");
      return;
    }

    if (remainingCapacity <= 0) {
      setError("This property has reached its unit capacity.");
      return;
    }

    const generated = Array.from(
      { length: remainingCapacity },
      (_, index) =>
        emptyUnit(existingCount + index + 1)
    );

    setRows(generated);
    setMode("bulk");
    setError(null);
  }


  function applyBulkValues() {
    setRows((current) =>
      current.map((row) => ({
        ...row,

        unit_type:
          bulkType !== ""
            ? bulkType
            : row.unit_type,

        rent:
          bulkRent !== ""
            ? bulkRent
            : row.rent,

        deposit_amount:
          bulkDeposit !== ""
            ? bulkDeposit
            : row.deposit_amount,

        garbage_fee:
          bulkGarbage !== ""
            ? bulkGarbage
            : row.garbage_fee,
      }))
    );
  }


  function validateRows() {
    if (!propertyId) {
      return "Select a property.";
    }

    if (remainingCapacity <= 0) {
      return "This property has reached its unit capacity.";
    }

    if (rows.length > remainingCapacity) {
      return `Only ${remainingCapacity} additional units can be created.`;
    }

    const houseNumbers = rows.map((row) =>
      row.house_number.trim().toLowerCase()
    );

    if (houseNumbers.some((number) => !number)) {
      return "Every unit must have a house number.";
    }

    if (new Set(houseNumbers).size !== houseNumbers.length) {
      return "Duplicate house numbers exist in the units being created.";
    }

    const existingNumbers = new Set(
      existingUnits.map((unit) =>
        unit.house_number.trim().toLowerCase()
      )
    );

    const duplicateExisting = rows.find((row) =>
      existingNumbers.has(
        row.house_number.trim().toLowerCase()
      )
    );

    if (duplicateExisting) {
      return `Unit ${duplicateExisting.house_number} already exists in this property.`;
    }

    if (
      rows.some(
        (row) =>
          row.rent === "" ||
          Number.isNaN(Number(row.rent)) ||
          Number(row.rent) < 0
      )
    ) {
      return "Enter a valid rent amount for every unit.";
    }

    return null;
  }


  function unitPayload(row: UnitRow) {
    return {
      house_number: row.house_number.trim(),
      unit_type: row.unit_type || null,

      rent: Number(row.rent),

      garbage_fee: Number(row.garbage_fee || 0),
      deposit_amount: Number(row.deposit_amount || 0),

      penalty_fee: Number(row.penalty_fee || 0),
      penalty_period: row.penalty_period,

      penalty_grace_days: Number(
        row.penalty_grace_days || 0
      ),

      parking_fee: Number(row.parking_fee || 0),
      security_fee: Number(row.security_fee || 0),
      internet_fee: Number(row.internet_fee || 0),

      other_recurring_fee: Number(
        row.other_recurring_fee || 0
      ),

      other_recurring_description:
        row.other_recurring_description.trim() || null,

      status: "vacant",
    };
  }


  async function handleSubmit(
    event: React.FormEvent
  ) {
    event.preventDefault();

    setError(null);

    const validationError = validateRows();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);

    try {
      if (mode === "single") {
        await apiFetch("/units/", {
          method: "POST",
          body: JSON.stringify({
            property_id: propertyId,
            ...unitPayload(rows[0]),
          }),
        });
      } else {
        await apiFetch("/units/bulk", {
          method: "POST",
          body: JSON.stringify({
            property_id: propertyId,
            units: rows.map(unitPayload),
          }),
        });
      }

      router.push("/units");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to create units."
      );
    } finally {
      setSubmitting(false);
    }
  }


  function switchMode(nextMode: Mode) {
    setMode(nextMode);
    setError(null);

    if (nextMode === "single") {
      setRows([emptyUnit(existingCount + 1)]);
    }
  }


  return (
    <div>
      <TopBar />

      <Breadcrumbs
        items={[
          {
            label: "Dashboard",
            href: "/dashboard",
          },
          {
            label: "Units",
            href: "/units",
          },
          {
            label:
              mode === "single"
                ? "New Unit"
                : "Add Multiple Units",
          },
        ]}
        left={<PageGreeting />}
      />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2">
        <div className="max-w-7xl mx-auto space-y-6">

          {/* Header */}

          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
                <Grid3x3
                  size={20}
                  className="text-blue-600"
                />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Add Units
                </h2>

                <p className="text-sm text-gray-500">
                  Create one unit or multiple units for a property.
                </p>
              </div>
            </div>
          </div>


          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          )}


          {/* Property */}

          <div className="bg-white rounded-2xl border border-gray-100 p-6">

            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Property
            </label>

            {hasSingleProperty ? (
              <div className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2.5 text-sm text-gray-600 flex items-center gap-1.5">
                <Building2 size={14} className="text-gray-400" /> {properties[0].name}
              </div>
            ) : (
              <select
                required
                value={propertyId}
                onChange={(event) => {
                  setPropertyId(event.target.value);
                  setRows([emptyUnit()]);
                  setMode("single");
                }}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
              >
                <option value="">
                  Select a property
                </option>

                {properties.map((property) => (
                  <option
                    key={property.id}
                    value={property.id}
                  >
                    {property.name}
                  </option>
                ))}
              </select>
            )}


            {selectedProperty && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">

                <div className="rounded-xl bg-gray-50 p-4">
                  <p className="text-xs text-gray-500">
                    Property Capacity
                  </p>

                  <p className="text-xl font-bold text-gray-900 mt-1">
                    {capacity}
                  </p>
                </div>


                <div className="rounded-xl bg-gray-50 p-4">
                  <p className="text-xs text-gray-500">
                    Existing Units
                  </p>

                  <p className="text-xl font-bold text-gray-900 mt-1">
                    {loadingUnits ? "..." : existingCount}
                  </p>
                </div>


                <div className="rounded-xl bg-blue-50 p-4">
                  <p className="text-xs text-blue-600">
                    Available
                  </p>

                  <p className="text-xl font-bold text-blue-700 mt-1">
                    {loadingUnits
                      ? "..."
                      : remainingCapacity}
                  </p>
                </div>

              </div>
            )}
          </div>


          {/* Mode */}

          {selectedProperty && remainingCapacity > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">

              <p className="text-sm font-medium text-gray-700 mb-3">
                How would you like to add units?
              </p>

              <div className="flex flex-wrap gap-3">

                <button
                  type="button"
                  onClick={() =>
                    switchMode("single")
                  }
                  className={`px-5 py-2.5 rounded-lg text-sm font-medium border ${
                    mode === "single"
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "border-gray-200 text-gray-600 bg-white"
                  }`}
                >
                  Add One Unit
                </button>


                <button
                  type="button"
                  onClick={() =>
                    switchMode("bulk")
                  }
                  className={`px-5 py-2.5 rounded-lg text-sm font-medium border ${
                    mode === "bulk"
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "border-gray-200 text-gray-600 bg-white"
                  }`}
                >
                  Add Multiple Units
                </button>


                <button
                  type="button"
                  onClick={generateRemainingUnits}
                  className="px-5 py-2.5 rounded-lg text-sm font-medium border border-blue-200 text-blue-700 bg-blue-50"
                >
                  Generate All {remainingCapacity} Remaining
                </button>

              </div>
            </div>
          )}


          {/* Bulk Apply */}

          {mode === "bulk" &&
            selectedProperty &&
            remainingCapacity > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">

                <div className="flex items-center gap-2 mb-1">
                  <Users
                    size={18}
                    className="text-blue-600"
                  />

                  <h3 className="font-semibold text-gray-900">
                    Bulk Apply
                  </h3>
                </div>

                <p className="text-xs text-gray-500 mb-4">
                  Enter only the values that should be copied to every unit.
                  You can edit individual units afterwards.
                </p>


                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Unit Type
                    </label>

                    <select
                      value={bulkType}
                      onChange={(event) =>
                        setBulkType(
                          event.target.value as UnitType | ""
                        )
                      }
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
                    >
                      {UNIT_TYPES.map((type) => (
                        <option
                          key={type.value}
                          value={type.value}
                        >
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>


                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Rent (KES)
                    </label>

                    <input
                      type="number"
                      min={0}
                      value={bulkRent}
                      onChange={(event) =>
                        setBulkRent(event.target.value)
                      }
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>


                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Deposit (KES)
                    </label>

                    <input
                      type="number"
                      min={0}
                      value={bulkDeposit}
                      onChange={(event) =>
                        setBulkDeposit(event.target.value)
                      }
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>


                  {selectedProperty?.uses_garbage && (
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Garbage (KES)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={bulkGarbage}
                        onChange={(event) => setBulkGarbage(event.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                      />
                    </div>
                  )}

                </div>


                <button
                  type="button"
                  onClick={applyBulkValues}
                  className="mt-4 bg-gray-900 hover:bg-gray-800 text-white rounded-lg px-5 py-2.5 text-sm font-medium"
                >
                  Apply to All Units
                </button>

              </div>
            )}


          {/* Units */}

          {selectedProperty &&
            remainingCapacity > 0 && (
              <form
                onSubmit={handleSubmit}
                className="space-y-4"
              >

                {rows.map((row, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-2xl border border-gray-100 p-6"
                  >

                    <div className="flex justify-between items-center mb-5">

                      <div>
                        <p className="font-semibold text-gray-900">
                          {mode === "single"
                            ? "Unit Details"
                            : `Unit ${index + 1}`}
                        </p>

                        <p className="text-xs text-gray-500">
                          {selectedProperty.name}
                        </p>
                      </div>


                      {mode === "bulk" &&
                        rows.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              removeRow(index)
                            }
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}

                    </div>


                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                      <Field
                        label="House Number"
                        value={row.house_number}
                        onChange={(value) =>
                          updateRow(
                            index,
                            "house_number",
                            value
                          )
                        }
                        placeholder="e.g. 1A"
                        required
                      />


                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Unit Type
                        </label>

                        <select
                          value={row.unit_type}
                          onChange={(event) =>
                            updateRow(
                              index,
                              "unit_type",
                              event.target.value
                            )
                          }
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
                        >
                          {UNIT_TYPES.map((type) => (
                            <option
                              key={type.value}
                              value={type.value}
                            >
                              {type.label}
                            </option>
                          ))}
                        </select>
                      </div>


                      <Field
                        label="Rent (KES)"
                        type="number"
                        value={row.rent}
                        onChange={(value) =>
                          updateRow(
                            index,
                            "rent",
                            value
                          )
                        }
                        required
                      />


                      <Field
                        label="Deposit (KES)"
                        type="number"
                        value={row.deposit_amount}
                        onChange={(value) =>
                          updateRow(
                            index,
                            "deposit_amount",
                            value
                          )
                        }
                      />


                      {selectedProperty?.uses_garbage && (
                        <Field
                          label="Garbage Fee (KES)"
                          type="number"
                          value={row.garbage_fee}
                          onChange={(value) => updateRow(index, "garbage_fee", value)}
                        />
                      )}

                      {selectedProperty?.uses_parking && (
                        <Field
                          label="Parking (KES)"
                          type="number"
                          value={row.parking_fee}
                          onChange={(value) => updateRow(index, "parking_fee", value)}
                        />
                      )}

                      {selectedProperty?.uses_security && (
                        <Field
                          label="Security (KES)"
                          type="number"
                          value={row.security_fee}
                          onChange={(value) => updateRow(index, "security_fee", value)}
                        />
                      )}

                      {selectedProperty?.uses_internet && (
                        <Field
                          label="Internet (KES)"
                          type="number"
                          value={row.internet_fee}
                          onChange={(value) => updateRow(index, "internet_fee", value)}
                        />
                      )}

                      <Field
                        label="Penalty Amount (KES)"
                        type="number"
                        value={row.penalty_fee}
                        onChange={(value) =>
                          updateRow(
                            index,
                            "penalty_fee",
                            value
                          )
                        }
                      />

                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Penalty Charged
                        </label>
                        <select
                          value={row.penalty_period}
                          onChange={(event) =>
                            updateRow(
                              index,
                              "penalty_period",
                              event.target.value
                            )
                          }
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
                        >
                          <option value="daily">Per day</option>
                          <option value="weekly">Per week</option>
                          <option value="monthly">Per month</option>
                        </select>
                      </div>


                      <Field
                        label="Penalty Grace Days"
                        type="number"
                        value={row.penalty_grace_days}
                        onChange={(value) =>
                          updateRow(
                            index,
                            "penalty_grace_days",
                            value
                          )
                        }
                      />


                      {selectedProperty?.uses_other_recurring && (
                      <>
                        <Field
                          label="Other Recurring Fee (KES)"
                          type="number"
                          value={row.other_recurring_fee}
                          onChange={(value) => updateRow(index, "other_recurring_fee", value)}
                        />
                        <Field
                          label="Other Charge Description"
                          value={row.other_recurring_description}
                          onChange={(value) => updateRow(index, "other_recurring_description", value)}
                          placeholder="e.g. Cleaning"
                        />
                      </>
                    )}

                    </div>
                  </div>
                ))}


                {mode === "bulk" &&
                  rows.length < remainingCapacity && (
                    <button
                      type="button"
                      onClick={addRow}
                      className="flex items-center gap-2 border border-dashed border-blue-300 text-blue-600 bg-blue-50/50 rounded-xl px-5 py-3 text-sm font-medium"
                    >
                      <Plus size={17} />
                      Add Another Unit
                    </button>
                  )}


                <div className="flex gap-3 pt-2">

                  <button
                    type="submit"
                    disabled={
                      submitting ||
                      loadingUnits
                    }
                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-6 py-2.5"
                  >
                    {submitting
                      ? "Saving..."
                      : mode === "single"
                      ? "Add Unit"
                      : `Create ${rows.length} Units`}
                  </button>


                  <button
                    type="button"
                    onClick={() =>
                      router.push("/units")
                    }
                    className="text-gray-500 hover:text-gray-700 text-sm font-medium px-5 py-2.5"
                  >
                    Cancel
                  </button>

                </div>

              </form>
            )}


          {selectedProperty &&
            !loadingUnits &&
            remainingCapacity === 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">

                <div className="flex items-start gap-3">

                  <Building2
                    className="text-amber-600 mt-0.5"
                    size={20}
                  />

                  <div>
                    <h3 className="font-semibold text-amber-900">
                      Property capacity reached
                    </h3>

                    <p className="text-sm text-amber-700 mt-1">
                      {selectedProperty.name} is configured
                      for {capacity} units and already has{" "}
                      {existingCount}. No additional units can
                      be created.
                    </p>
                  </div>

                </div>
              </div>
            )}

        </div>
      </main>
    </div>
  );
}


interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "number";
  placeholder?: string;
  required?: boolean;
}


function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  required = false,
}: FieldProps) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">
        {label}
      </label>

      <input
        type={type}
        min={type === "number" ? 0 : undefined}
        required={required}
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder={placeholder}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
      />
    </div>
  );
}