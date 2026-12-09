"use client";

import React, { useEffect, useState } from "react";
import { formatINR } from "@/lib/formatters";

interface BranchTargetRow {
  id: string;
  name: string;
  code: string;
  city: string;
  state: string;
  adminName: string;
  adminEmail: string;
  monthlyTarget: number;
  targetKw: number;
  commissionPercent: number;
  revenue: number;
  agentsCount: number;
  status: string;
}

export default function SuperAdminTargetsPage() {
  const [branches, setBranches] = useState<BranchTargetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string>("");
  const [monthlyTarget, setMonthlyTarget] = useState<string>("500000");
  const [targetKw, setTargetKw] = useState<string>("25");
  const [commissionPercent, setCommissionPercent] = useState<string>("5");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadBranches = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/superadmin/targets", { cache: "no-store" });
      const data = (await res.json()) as { branches?: BranchTargetRow[] };
      const list = data.branches ?? [];
      setBranches(list);
      if (list.length > 0 && !selectedId) {
        const first = list[0];
        setSelectedId(first.id);
        setMonthlyTarget(String(first.monthlyTarget));
        setTargetKw(String(first.targetKw));
        setCommissionPercent(String(first.commissionPercent));
      }
    } catch {
      setError("Failed to load branch targets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadBranches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectBranch = (id: string) => {
    setSelectedId(id);
    setMessage(null);
    setError(null);
    const found = branches.find((b) => b.id === id);
    if (found) {
      setMonthlyTarget(String(found.monthlyTarget));
      setTargetKw(String(found.targetKw));
      setCommissionPercent(String(found.commissionPercent));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/superadmin/targets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branchId: selectedId,
          monthlyTarget: Number(monthlyTarget) || 0,
          targetKw: Number(targetKw) || 0,
          commissionPercent: Number(commissionPercent) || 0,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Failed to update target.");
      } else {
        setMessage("Branch target & commission distribution updated.");
        await loadBranches();
      }
    } catch {
      setError("Network error while saving target.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">
          Branch Targets &amp; Commission Distribution
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Assign monthly revenue targets, kW capacity goals, and commission
          distribution percentages per branch.
        </p>
      </div>

      {/* Assign Target Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
      >
        <h2 className="text-sm font-bold text-slate-900">
          Set Target &amp; Commission for Branch
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Select Branch
            </label>
            <select
              value={selectedId}
              onChange={(e) => handleSelectBranch(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 focus:border-emerald-600 focus:outline-none"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.code}) — {b.adminName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Monthly Target (₹)
            </label>
            <input
              type="number"
              min={0}
              required
              value={monthlyTarget}
              onChange={(e) => setMonthlyTarget(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Target Capacity (kW)
            </label>
            <input
              type="number"
              min={0}
              step="0.5"
              required
              value={targetKw}
              onChange={(e) => setTargetKw(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Commission Distribution (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              step="0.1"
              required
              value={commissionPercent}
              onChange={(e) => setCommissionPercent(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            {message && (
              <p className="text-xs font-semibold text-emerald-700">{message}</p>
            )}
            {error && (
              <p className="text-xs font-semibold text-red-600">{error}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={saving || !selectedId}
            className="rounded-xl bg-[#0E7A26] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#0A631D] disabled:opacity-60 cursor-pointer"
          >
            {saving ? "Saving..." : "Save Target & Commission"}
          </button>
        </div>
      </form>

      {/* Branch Targets Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">
            All Branches — Targets &amp; Commission Overview
          </h2>
        </div>
        {loading ? (
          <p className="p-5 text-xs text-slate-500">Loading branches...</p>
        ) : branches.length === 0 ? (
          <p className="p-5 text-xs text-slate-500">No branches found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Branch</th>
                  <th className="px-4 py-3">Branch Admin</th>
                  <th className="px-4 py-3">Monthly Target</th>
                  <th className="px-4 py-3">Target kW</th>
                  <th className="px-4 py-3">Commission %</th>
                  <th className="px-4 py-3">Revenue</th>
                  <th className="px-4 py-3">Agents</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {branches.map((b) => (
                  <tr
                    key={b.id}
                    onClick={() => handleSelectBranch(b.id)}
                    className={`cursor-pointer hover:bg-emerald-50/40 ${
                      selectedId === b.id ? "bg-emerald-50/60" : ""
                    }`}
                  >
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {b.name}{" "}
                      <span className="text-[10px] font-semibold text-slate-400">
                        ({b.code})
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{b.adminName}</td>
                    <td className="px-4 py-3 font-bold text-[#0E7A26]">
                      {formatINR(b.monthlyTarget)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-700">
                      {b.targetKw} kW
                    </td>
                    <td className="px-4 py-3 font-bold text-amber-700">
                      {b.commissionPercent}%
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {formatINR(b.revenue)}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{b.agentsCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
