"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Receipt, Trash2, Pencil, Building2, X } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import ConfirmModal from "@/components/ConfirmModal";
import Toast from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/lib/useToast";
import type { Expense, Property } from "@/lib/types";

const CATEGORIES = ["Repairs", "Maintenance", "Utilities", "Cleaning", "Security", "Other"];

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);
  const { toast, showToast, clearToast } = useToast();

  function loadData() {
    setLoading(true);
    Promise.all([apiFetch<Expense[]>("/expenses/"), apiFetch<Property[]>("/properties/")])
      .then(([e, p]) => {
        setExpenses(e);
        setProperties(p);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load expenses"))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadData();
  }, []);

  function propertyName(id: string) {
    return properties.find((p) => p.id === id)?.name || "-";
  }

  async function confirmDelete() {
    if (!deletingExpense) return;
    try {
      await apiFetch(`/expenses/${deletingExpense.id}`, { method: "DELETE" });
      setExpenses((prev) => prev.filter((e) => e.id !== deletingExpense.id));
      showToast("Expense deleted successfully");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to delete expense", "error");
    } finally {
      setDeletingExpense(null);
    }
  }

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div>
      <TopBar />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Expenses" }]} left={<PageGreeting />} />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">All Expenses</h2>
            <p className="text-sm text-gray-500 mt-0.5">Total: KES {total.toLocaleString()}</p>
          </div>
          <Link
            href="/expenses/new"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors"
          >
            <Plus size={16} />
            Add Expense
          </Link>
        </div>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4 mb-4">{error}</div>}
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && expenses.length === 0 && !error && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <Receipt size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No expenses recorded yet</p>
          </div>
        )}

        {!loading && expenses.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto"><table className="rtable w-full lg:min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase tracking-wide bg-gray-50">
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Property</th>
                  <th className="px-6 py-3 font-medium">Category</th>
                  <th className="px-6 py-3 font-medium">Description</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((e) => (
                  <tr key={e.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                    <td className="px-6 py-4 text-gray-600">{e.expense_date}</td>
                    <td data-label="Property" className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-gray-700">
                        <Building2 size={14} className="text-gray-400" /> {propertyName(e.property_id)}
                      </div>
                    </td>
                    <td data-label="Category" className="px-6 py-4 text-gray-600">{e.category}</td>
                    <td data-label="Description" className="px-6 py-4 text-gray-600">{e.description || "-"}</td>
                    <td data-label="Amount" className="px-6 py-4 font-medium text-gray-900">KES {e.amount.toLocaleString()}</td>
                    <td data-label="Actions" className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => setEditingExpense(e)} className="text-gray-400 hover:text-blue-600 p-1.5">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => setDeletingExpense(e)} className="text-gray-400 hover:text-red-600 p-1.5">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          </div>
        )}
      </main>

      {editingExpense && (
        <EditExpenseModal
          expense={editingExpense}
          properties={properties}
          onClose={() => setEditingExpense(null)}
          onDone={() => { setEditingExpense(null); loadData(); showToast("Expense updated successfully"); }}
        />
      )}

      {deletingExpense && (
        <ConfirmModal
          title="Delete Expense"
          message={`Delete this KES ${deletingExpense.amount.toLocaleString()} expense? This can't be undone.`}
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setDeletingExpense(null)}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={clearToast} />}
    </div>
  );
}

function EditExpenseModal({
  expense, properties, onClose, onDone,
}: { expense: Expense; properties: Property[]; onClose: () => void; onDone: () => void }) {
  const [expenseDate, setExpenseDate] = useState(expense.expense_date);
  const [category, setCategory] = useState(expense.category);
  const [amount, setAmount] = useState(expense.amount.toString());
  const [description, setDescription] = useState(expense.description || "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiFetch(`/expenses/${expense.id}`, {
        method: "PUT",
        body: JSON.stringify({
          expense_date: expenseDate,
          category,
          amount: Number(amount),
          description: description || null,
        }),
      });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update expense");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-1">
          <h3 className="font-bold text-gray-900">Edit Expense</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={18} />
          </button>
        </div>
        <p className="text-sm text-gray-500 mb-5">
          {properties.find((p) => p.id === expense.property_id)?.name || "Property"}
        </p>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Date</label>
              <input
                type="date"
                required
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount (KES)</label>
            <input
              type="number"
              min={0}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional details"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-5 py-2.5 transition-colors"
            >
              {submitting ? "Saving..." : "Save Changes"}
            </button>
            <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-700 text-sm font-medium px-5 py-2.5">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}