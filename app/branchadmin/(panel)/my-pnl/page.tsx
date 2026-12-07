"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  BranchPnlEntryDTO,
  BranchPnlResponseDTO,
} from "@/lib/branchadmin-types";
import { formatINR, formatMargin } from "@/lib/formatters";
import { PlusIcon } from "@/components/superadmin/panel/PanelIcons";

const REVENUE_CATEGORIES = [
  "Solar Installation",
  "Panel & Inverter Sale",
  "AMC Service",
  "Subsidy & Net Metering",
];

const EXPENSE_CATEGORIES = [
  "Equipment & Material",
  "Coordinator Commission",
  "Staff Salary",
  "Site & Logistics",
  "Office & Rent",
];

export default function BranchMyPnlPage() {
  const router = useRouter();
  const [data, setData] = useState<BranchPnlResponseDTO>({
    summary: {
      totalRevenue: 0,
      totalCost: 0,
      netPnl: 0,
      margin: 0,
      entriesCount: 0,
    },
    entries: [],
  });
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<"All" | "Revenue" | "Expense">("All");
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  // Add entry form state
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"Revenue" | "Expense">("Revenue");
  const [category, setCategory] = useState(REVENUE_CATEGORIES[0]);
  const [amount, setAmount] = useState("");
  const [entryDate, setEntryDate] = useState("");
  const [coordinatorName, setCoordinatorName] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadPnl = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/branchadmin/pnl", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/branchadmin/login");
        return;
      }
      const json = (await res.json()) as Partial<BranchPnlResponseDTO> & {
        error?: string;
      };
      if (!res.ok || !json.summary || !json.entries) {
        setError(json.error || "Unable to load branch PnL.");
        return;
      }
      setData(json as BranchPnlResponseDTO);
    } catch {
      setError("Network error while loading PnL.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadPnl();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadPnl]);

  const handleTypeChange = (nextType: "Revenue" | "Expense") => {
    setType(nextType);
    setCategory(
      nextType === "Revenue" ? REVENUE_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
    );
  };

  const handleAddEntry = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setBanner(null);

    const numAmount = Number(amount) || 0;
    if (title.trim().length < 2) {
      setError("Please enter a transaction title.");
      return;
    }
    if (numAmount <= 0) {
      setError("Amount must be greater than ₹0.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/branchadmin/pnl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          type,
          category,
          amount: numAmount,
          entryDate,
          coordinatorName: coordinatorName.trim(),
          notes: notes.trim(),
        }),
      });
      const json = (await res.json()) as {
        entry?: BranchPnlEntryDTO;
        error?: string;
      };
      if (!res.ok || !json.entry) {
        setError(json.error || "Unable to save PnL entry.");
        return;
      }

      setTitle("");
      setAmount("");
      setCoordinatorName("");
      setNotes("");
      setBanner(
        `Added ${json.entry.type} entry "${json.entry.title}" (${formatINR(json.entry.amount)}) and synced branch totals.`
      );
      await loadPnl();
    } catch {
      setError("Network error while saving entry.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (entry: BranchPnlEntryDTO) => {
    setError(null);
    try {
      const res = await fetch(`/api/branchadmin/pnl/${entry.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setError("Unable to delete entry.");
        return;
      }
      setBanner(`Deleted "${entry.title}" and updated branch PnL.`);
      await loadPnl();
    } catch {
      setError("Network error while deleting entry.");
    }
  };

  const filteredEntries = data.entries.filter(
    (entry) => filterType === "All" || entry.type === filterType
  );

  const { totalRevenue, totalCost, netPnl, margin } = data.summary;
  const maxBar = Math.max(1, totalRevenue, totalCost);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
          My Branch PnL (Profit &amp; Loss)
        </h2>
        <p className="text-xs text-slate-500">
          Record branch revenues &amp; expenses and monitor real-time profit margin synced with Super Admin.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <p className="text-xs text-slate-500">Total Revenue</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {loading ? "—" : formatINR(totalRevenue)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <p className="text-xs text-slate-500">Total Expenses</p>
          <p className="mt-1 text-2xl font-extrabold text-red-600">
            {loading ? "—" : formatINR(totalCost)}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-[#ECFDF3] p-5 shadow-2xs">
          <p className="text-xs font-semibold text-emerald-800">Net PnL</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0A8A2A]">
            {loading ? "—" : formatINR(netPnl)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <p className="text-xs text-slate-500">Profit Margin</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {loading ? "—" : formatMargin(margin)}
          </p>
        </div>
      </div>

      {/* Visual Bar Comparison */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900">
          Revenue vs Expense Split
        </h3>
        <div>
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-slate-700">Branch Revenue</span>
            <span className="text-[#0A8A2A]">{formatINR(totalRevenue)}</span>
          </div>
          <div className="mt-1 h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#0A8A2A]"
              style={{ width: `${Math.round((totalRevenue / maxBar) * 100)}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-slate-700">Branch Expenses</span>
            <span className="text-red-600">{formatINR(totalCost)}</span>
          </div>
          <div className="mt-1 h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-amber-500"
              style={{ width: `${Math.round((totalCost / maxBar) * 100)}%` }}
            />
          </div>
        </div>
      </section>

      {banner && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800"
        >
          {banner}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {/* Add Entry Form */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900">
          Record New P&amp;L Entry
        </h3>
        <form
          onSubmit={handleAddEntry}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6"
        >
          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Description / Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 5 kW Rooftop Installation"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Type
            </label>
            <select
              value={type}
              onChange={(e) =>
                handleTypeChange(e.target.value as "Revenue" | "Expense")
              }
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-emerald-600 focus:outline-none"
            >
              <option value="Revenue">Revenue (+)</option>
              <option value="Expense">Expense (−)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-emerald-600 focus:outline-none"
            >
              {(type === "Revenue"
                ? REVENUE_CATEGORIES
                : EXPENSE_CATEGORIES
              ).map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Amount (₹) *
            </label>
            <input
              type="number"
              min={1}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="50000"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Date
            </label>
            <input
              type="date"
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="lg:col-span-2">
            <input
              type="text"
              value={coordinatorName}
              onChange={(e) => setCoordinatorName(e.target.value)}
              placeholder="Coordinator name (optional)"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div className="lg:col-span-3">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes / invoice reference (optional)"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0A8A2A] px-4 text-xs font-bold text-white hover:bg-[#086E21] disabled:opacity-60 cursor-pointer"
            >
              <PlusIcon className="h-4 w-4" />
              <span>{submitting ? "Adding..." : "Add Entry"}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Ledger Table */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
          <h3 className="text-sm font-bold text-slate-900">
            Transaction Ledger ({filteredEntries.length})
          </h3>
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {(["All", "Revenue", "Expense"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilterType(t)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${filterType === t
                  ? "bg-white text-emerald-700 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
                  }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-500">
                <th className="pb-3 pr-3 font-semibold">Date</th>
                <th className="pb-3 pr-3 font-semibold">Title &amp; Notes</th>
                <th className="pb-3 pr-3 font-semibold">Category</th>
                <th className="pb-3 pr-3 font-semibold">Coordinator</th>
                <th className="pb-3 pr-3 font-semibold">Type</th>
                <th className="pb-3 pr-3 font-semibold">Amount</th>
                <th className="pb-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-xs text-slate-500">
                    Loading P&amp;L entries...
                  </td>
                </tr>
              ) : filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                    No P&amp;L entries yet. Add revenue or expense transactions above.
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 font-mono text-xs text-slate-500 whitespace-nowrap">
                      {entry.entryDate}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-slate-900">
                        {entry.title}
                      </div>
                      {entry.notes && (
                        <div className="text-[11px] text-slate-500">
                          {entry.notes}
                        </div>
                      )}
                    </td>
                    <td className="py-3 pr-3 text-xs text-slate-600 whitespace-nowrap">
                      {entry.category}
                    </td>
                    <td className="py-3 pr-3 text-xs text-slate-600 whitespace-nowrap">
                      {entry.coordinatorName || "—"}
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${entry.type === "Revenue"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                          }`}
                      >
                        {entry.type}
                      </span>
                    </td>
                    <td
                      className={`py-3 pr-3 font-extrabold whitespace-nowrap ${entry.type === "Revenue"
                        ? "text-[#0A8A2A]"
                        : "text-red-600"
                        }`}
                    >
                      {entry.type === "Revenue" ? "+" : "−"}
                      {formatINR(entry.amount)}
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => void handleDelete(entry)}
                        className="rounded-md border border-red-200 bg-red-50/70 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-600 hover:text-white cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
