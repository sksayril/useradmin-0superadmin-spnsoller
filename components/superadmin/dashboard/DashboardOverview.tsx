"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type {
  BranchDTO,
  BranchesResponseDTO,
  BranchesSummaryDTO,
} from "@/lib/branch-types";
import { formatINR, formatMargin } from "@/lib/formatters";
import { CreateBranchModal } from "../branches/CreateBranchModal";
import {
  AdminUserIcon,
  ArrowRightIcon,
  BoxIcon,
  BuildingIcon,
  ChartBarIcon,
  ClockIcon,
  CoinsIcon,
  PlusIcon,
  UserPlusIcon,
  UsersIcon,
  ZapIcon,
} from "../panel/PanelIcons";
import { RevenuePnlChart } from "./RevenuePnlChart";

const QUICK_ACTIONS = [
  {
    label: "Create Branch",
    href: "/superadmin/branches?create=1",
    Icon: BuildingIcon,
  },
  {
    label: "Add Branch Admin",
    href: "/superadmin/branch-admins",
    Icon: UserPlusIcon,
  },
  {
    label: "Add Product",
    href: "/superadmin/products",
    Icon: BoxIcon,
  },
  {
    label: "Add Agent",
    href: "/superadmin/agents",
    Icon: UsersIcon,
  },
];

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

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/** Super Admin Dashboard Overview driven strictly by real MongoDB data. */
export function DashboardOverview() {
  const [branches, setBranches] = useState<BranchDTO[]>([]);
  const [summary, setSummary] = useState<BranchesSummaryDTO>(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const fetchDashboardBranches = useCallback(async () => {
    try {
      const response = await fetch("/api/superadmin/branches?sort=revenue", {
        cache: "no-store",
      });

      const data = (await response.json()) as Partial<BranchesResponseDTO> & {
        error?: string;
      };

      if (!response.ok || !data.branches || !data.summary) {
        setError(data.error || "Failed to load branch overview.");
        return;
      }

      setError(null);
      setBranches(data.branches);
      setSummary(data.summary);
    } catch {
      setError("Unable to reach MongoDB branches API.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/superadmin/branches?sort=revenue", { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json()) as Partial<BranchesResponseDTO> & {
          error?: string;
        };
        if (cancelled) return;
        if (!response.ok || !data.branches || !data.summary) {
          setError(data.error || "Failed to load branch overview.");
          return;
        }
        setError(null);
        setBranches(data.branches);
        setSummary(data.summary);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Unable to reach MongoDB branches API.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleBranchCreated = () => {
    void fetchDashboardBranches();
  };

  const recentBranches = [...branches]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 4);

  const kpiCards = [
    {
      label: "Total Branches",
      value: loading ? "—" : String(summary.totalBranches),
      caption: `${summary.activeBranches} active in DB`,
      highlighted: true,
      Icon: BuildingIcon,
    },
    {
      label: "Branch Admins",
      value: loading ? "—" : String(summary.assignedAdmins),
      caption: "Assigned from branches",
      highlighted: false,
      Icon: AdminUserIcon,
    },
    {
      label: "My Products",
      value: "0",
      caption: "From database",
      highlighted: false,
      Icon: BoxIcon,
    },
    {
      label: "My Agents",
      value: loading ? "—" : String(summary.totalAgents),
      caption: "Across branches",
      highlighted: false,
      Icon: UsersIcon,
    },
    {
      label: "Total PnL",
      value: loading ? "—" : formatINR(summary.netPnl),
      caption: `Margin ${formatMargin(summary.margin)}`,
      highlighted: false,
      Icon: CoinsIcon,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          Dashboard Overview
        </h2>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0A8A2A] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#086E21] cursor-pointer"
        >
          <PlusIcon className="h-4 w-4" />
          <span>Create Branch</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {/* 5 KPI Stat Cards */}
      <section
        aria-label="Key Performance Metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        {kpiCards.map(({ label, value, caption, highlighted, Icon }, index) => (
          <div
            key={label}
            style={{ animationDelay: `${index * 65}ms` }}
            className={`animate-fade-up relative overflow-hidden rounded-2xl border p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-md ${
              highlighted
                ? "border-emerald-200/80 bg-gradient-to-br from-[#F0FDF4] via-[#E8FAEE] to-[#DCFCE7]"
                : "border-slate-200/80 bg-white"
            }`}
          >
            <div className="relative z-10 flex items-start gap-3.5">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                  highlighted
                    ? "bg-white/90 text-[#0A8A2A] shadow-2xs"
                    : "bg-[#ECFDF2] text-[#0A8A2A]"
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-slate-500">
                  {label}
                </p>
                <p className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-[22px]">
                  {value}
                </p>
                <p className="mt-1 truncate text-[11px] font-medium text-emerald-700">
                  {caption}
                </p>
              </div>
            </div>

            {highlighted && (
              <svg
                viewBox="0 0 64 48"
                className="pointer-events-none absolute -bottom-1 right-2 h-12 w-16 text-emerald-500/20"
                fill="currentColor"
                aria-hidden="true"
              >
                <rect x="6" y="24" width="10" height="24" rx="2" />
                <rect x="22" y="14" width="10" height="34" rx="2" />
                <rect x="38" y="6" width="10" height="42" rx="2" />
              </svg>
            )}
          </div>
        ))}
      </section>

      {/* Middle Row: Chart + PnL Summary */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div
          style={{ animationDelay: "180ms" }}
          className="animate-fade-up rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.04)] lg:col-span-8"
        >
          <RevenuePnlChart branches={branches} loading={loading} />
        </div>

        <div
          style={{ animationDelay: "240ms" }}
          className="animate-fade-up flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.04)] lg:col-span-4"
        >
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ECFDF2] text-[#0A8A2A]">
                <ChartBarIcon className="h-4 w-4" />
              </div>
              <h2 className="text-[15px] font-bold text-slate-900">
                PnL Summary
              </h2>
            </div>

            <div className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-slate-600">Total Revenue</span>
                <span className="font-bold text-slate-900">
                  {loading ? "—" : formatINR(summary.totalRevenue)}
                </span>
              </div>

              <div className="flex items-center justify-between pb-1">
                <span className="text-slate-600">Total Cost</span>
                <span className="font-bold text-slate-900">
                  {loading ? "—" : formatINR(summary.totalCost)}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-[#E9FAEE] px-3.5 py-3">
                <span className="font-bold text-slate-800">Net PnL</span>
                <span className="text-base font-extrabold text-[#0A8A2A]">
                  {loading ? "—" : formatINR(summary.netPnl)}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-600">Margin</span>
                <span className="font-bold text-slate-900">
                  {loading ? "—" : formatMargin(summary.margin)}
                </span>
              </div>
            </div>
          </div>

          <Link
            href="/superadmin/pnl"
            className="mt-4 inline-flex items-center justify-end gap-1 text-xs font-semibold text-[#0A8A2A] hover:underline"
          >
            <span>Detailed PnL Breakdown</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Bottom Row: Branch Performance + Quick Actions + Recent Activities */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Branch Performance */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.04)] lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold text-slate-900">
              Branch Performance
            </h2>
            <Link
              href="/superadmin/branches"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A8A2A] hover:underline"
            >
              <span>View All</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="pb-2.5 pr-2 font-semibold">#</th>
                  <th className="pb-2.5 pr-2 font-semibold">Branch</th>
                  <th className="pb-2.5 pr-2 font-semibold">Revenue</th>
                  <th className="pb-2.5 pr-2 font-semibold">PnL</th>
                  <th className="pb-2.5 text-right font-semibold">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  Array.from({ length: 4 }).map((_, idx) => (
                    <tr key={idx}>
                      <td colSpan={5} className="py-2.5">
                        <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                      </td>
                    </tr>
                  ))
                ) : branches.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-8 text-center text-xs text-slate-500"
                    >
                      No branches in MongoDB yet. Click{" "}
                      <button
                        type="button"
                        onClick={() => setCreateOpen(true)}
                        className="font-semibold text-[#0A8A2A] hover:underline cursor-pointer"
                      >
                        + Create Branch
                      </button>{" "}
                      to add one.
                    </td>
                  </tr>
                ) : (
                  branches.slice(0, 5).map((branch, idx) => (
                    <tr key={branch.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 pr-2 font-medium text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 pr-2 font-semibold text-slate-800 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <BuildingIcon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>{branch.name}</span>
                        </span>
                      </td>
                      <td className="py-2.5 pr-2 font-medium text-slate-700 whitespace-nowrap">
                        {formatINR(branch.revenue)}
                      </td>
                      <td className="py-2.5 pr-2 font-bold text-[#0A8A2A] whitespace-nowrap">
                        {formatINR(branch.pnl)}
                      </td>
                      <td className="py-2.5 text-right font-semibold text-slate-700">
                        {formatMargin(branch.margin)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.04)] lg:col-span-3">
          <div className="flex items-center gap-2">
            <ZapIcon className="h-4 w-4 text-[#0A8A2A]" />
            <h2 className="text-[15px] font-bold text-slate-900">
              Quick Actions
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {QUICK_ACTIONS.map(({ label, href, Icon }) => (
              <Link
                key={label}
                href={href}
                className="flex flex-col items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50/60 px-2.5 py-5 text-center transition-all hover:border-emerald-300 hover:bg-[#ECFDF2]"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#0A8A2A] shadow-2xs">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="mt-2.5 text-xs font-semibold leading-tight text-slate-800">
                  {label}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activities (Derived from MongoDB Branches) */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.04)] lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClockIcon className="h-4 w-4 text-[#0A8A2A]" />
              <h2 className="text-[15px] font-bold text-slate-900">
                Recent Activities
              </h2>
            </div>
            <Link
              href="/superadmin/reports#activities"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A8A2A] hover:underline"
            >
              <span>View All</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 space-y-3.5">
            {loading ? (
              <div className="space-y-2.5">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-10 w-full animate-pulse rounded-lg bg-slate-100"
                  />
                ))}
              </div>
            ) : recentBranches.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center text-xs text-slate-500">
                No branch activity in database yet.
              </div>
            ) : (
              recentBranches.map((branch) => (
                <div
                  key={branch.id}
                  className="flex items-start justify-between gap-3"
                >
                  <div className="flex min-w-0 items-start gap-2.5">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ECFDF2] text-[#0A8A2A]">
                      <BuildingIcon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900">
                        Branch Saved: {branch.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {branch.city} · Admin: {branch.adminName}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-400">
                    {formatRelativeTime(branch.createdAt)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <CreateBranchModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleBranchCreated}
      />
    </div>
  );
}
