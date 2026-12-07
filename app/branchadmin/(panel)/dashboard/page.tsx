"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { BranchDashboardData } from "@/lib/branchadmin-types";
import { formatINR, formatMargin } from "@/lib/formatters";
import {
  ArrowRightIcon,
  BuildingIcon,
  ChartBarIcon,
  CoinsIcon,
  FileTextIcon,
  UsersIcon,
  ZapIcon,
} from "@/components/superadmin/panel/PanelIcons";

export default function BranchAdminDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<BranchDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/branchadmin/me", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/branchadmin/login");
        return;
      }
      const json = (await res.json()) as Partial<BranchDashboardData> & {
        error?: string;
      };
      if (!res.ok || !json.profile || !json.kpis) {
        setError(json.error || "Unable to load branch dashboard.");
        return;
      }
      setData(json as BranchDashboardData);
    } catch {
      setError("Network error while loading Branch Admin dashboard.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDashboard();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <p className="font-bold">{error || "Dashboard unavailable."}</p>
        <Link
          href="/branchadmin/login"
          className="mt-3 inline-block rounded-lg bg-[#0A8A2A] px-4 py-2 text-xs font-bold text-white"
        >
          Back to Branch Admin Login
        </Link>
      </div>
    );
  }

  const { profile, kpis, recentCoordinators, recentPnlEntries } = data;
  const targetPct =
    kpis.monthlyTarget > 0
      ? Math.min(100, Math.round((kpis.monthlyAchieved / kpis.monthlyTarget) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {/* Branch Welcome Hero Card */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#042F18] via-[#064A25] to-[#0B662F] p-6 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-amber-300">
              <BuildingIcon className="h-3.5 w-3.5" />
              {profile.branchCode} · {profile.city}, {profile.state}
            </span>
            <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome, {profile.adminName}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-emerald-100/85">
              Managing <strong>{profile.branchName}</strong> — Coordinators, Joining Letters, Targets &amp; Branch PnL.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/branchadmin/coordinators"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-sm hover:bg-amber-300"
            >
              <FileTextIcon className="h-4 w-4" />
              <span>Coordinators &amp; Joining Letters</span>
            </Link>
            <Link
              href="/branchadmin/my-pnl"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
            >
              <ChartBarIcon className="h-4 w-4" />
              <span>Record My PnL</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Top KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-[#F0FDF4] to-[#E2F8E9] p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800">
              Branch Net PnL
            </span>
            <CoinsIcon className="h-5 w-5 text-[#0A8A2A]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#0A8A2A]">
            {formatINR(kpis.netPnl)}
          </p>
          <p className="mt-1 text-[11px] font-medium text-emerald-700">
            Margin: {formatMargin(kpis.margin)} · Rev {formatINR(kpis.totalRevenue)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              My Monthly Target
            </span>
            <ZapIcon className="h-5 w-5 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {targetPct}%
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {formatINR(kpis.monthlyAchieved)} of {formatINR(kpis.monthlyTarget)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Coordinators (Agents)
            </span>
            <UsersIcon className="h-5 w-5 text-[#0A8A2A]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {kpis.coordinatorsCount}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {kpis.activeCoordinators} Active in field
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Joining Letters Issued
            </span>
            <FileTextIcon className="h-5 w-5 text-[#0A8A2A]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {kpis.joiningLettersIssued} / {kpis.coordinatorsCount}
          </p>
          <p className="mt-1 text-[11px] text-emerald-700 font-semibold">
            {Math.max(0, kpis.coordinatorsCount - kpis.joiningLettersIssued)} pending assignment
          </p>
        </div>
      </section>

      {/* Target Progress Bar + Quick Navigation */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              My Target Progress (Solar &amp; Revenue)
            </h3>
            <Link
              href="/branchadmin/my-target"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0A8A2A] hover:underline"
            >
              <span>Manage Target</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-600">Monthly Revenue Target</span>
                <span className="text-[#0A8A2A]">
                  {formatINR(kpis.monthlyAchieved)} / {formatINR(kpis.monthlyTarget)} ({targetPct}%)
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#0A8A2A]"
                  style={{ width: `${targetPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-600">Monthly Solar Installation (kW)</span>
                <span className="text-slate-900">
                  {kpis.kwAchieved} kW / {kpis.kwTarget} kW
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-amber-400"
                  style={{
                    width: `${
                      kpis.kwTarget > 0
                        ? Math.min(100, Math.round((kpis.kwAchieved / kpis.kwTarget) * 100))
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Recent Coordinators &amp; Joining Letters
            </h3>
            <Link
              href="/branchadmin/coordinators"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0A8A2A] hover:underline"
            >
              <span>View All</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-3 divide-y divide-slate-100">
            {recentCoordinators.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No coordinators added yet. Add field coordinators &amp; assign joining letters.
              </p>
            ) : (
              recentCoordinators.map((coord) => (
                <div
                  key={coord.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900">{coord.fullName}</p>
                    <p className="text-[11px] text-slate-500">
                      {coord.employeeCode} · {coord.designation}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      coord.joiningLetterStatus === "Issued"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {coord.joiningLetterStatus === "Issued"
                      ? "Letter Issued"
                      : "Pending Letter"}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Recent Branch P&L Transactions */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-slate-900">
            Recent Branch PnL Entries
          </h3>
          <Link
            href="/branchadmin/my-pnl"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0A8A2A] hover:underline"
          >
            <span>Open Full My PnL</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-3 divide-y divide-slate-100 text-xs">
          {recentPnlEntries.length === 0 ? (
            <p className="py-6 text-center text-slate-500">
              No branch P&amp;L transactions logged yet.
            </p>
          ) : (
            recentPnlEntries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-4 py-2.5"
              >
                <div>
                  <p className="font-semibold text-slate-900">{entry.title}</p>
                  <p className="text-[11px] text-slate-500">
                    {entry.entryDate} · {entry.category}
                    {entry.coordinatorName ? ` · ${entry.coordinatorName}` : ""}
                  </p>
                </div>
                <span
                  className={`font-extrabold ${
                    entry.type === "Revenue" ? "text-[#0A8A2A]" : "text-red-600"
                  }`}
                >
                  {entry.type === "Revenue" ? "+" : "−"}
                  {formatINR(entry.amount)}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
