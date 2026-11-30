"use client";

import React, { useEffect, useState } from "react";
import type {
  BranchDTO,
  BranchesResponseDTO,
  BranchesSummaryDTO,
} from "@/lib/branch-types";
import { formatINR, formatMargin } from "@/lib/formatters";
import { RevenuePnlChart } from "@/components/superadmin/dashboard/RevenuePnlChart";

const EMPTY_SUMMARY: BranchesSummaryDTO = {
  totalBranches: 0,
  activeBranches: 0,
  assignedAdmins: 0,
  totalAgents: 0,
  totalRevenue: 0,
  totalCost: 0,
  netPnl: 0,
  margin: 0,
};

export default function PnlPage() {
  const [branches, setBranches] = useState<BranchDTO[]>([]);
  const [summary, setSummary] = useState<BranchesSummaryDTO>(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/superadmin/branches?sort=revenue", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as Partial<BranchesResponseDTO>;
        if (!cancelled && res.ok && data.branches && data.summary) {
          setBranches(data.branches);
          setSummary(data.summary);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
          My PnL
        </h2>
        <p className="text-xs text-slate-500">
          Live revenue, cost, and net profit &amp; loss computed from MongoDB branches.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <p className="text-xs text-slate-500">Total Revenue</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            {loading ? "—" : formatINR(summary.totalRevenue)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <p className="text-xs text-slate-500">Total Cost</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            {loading ? "—" : formatINR(summary.totalCost)}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-[#E9FAEE] p-4 shadow-xs">
          <p className="text-xs font-semibold text-emerald-800">Net PnL</p>
          <p className="mt-1 text-xl font-extrabold text-[#0A8A2A]">
            {loading ? "—" : formatINR(summary.netPnl)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <p className="text-xs text-slate-500">Profit Margin</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            {loading ? "—" : formatMargin(summary.margin)}
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <RevenuePnlChart branches={branches} loading={loading} />
      </section>
    </div>
  );
}
