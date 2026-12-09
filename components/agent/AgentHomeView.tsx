"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CripcccodeLogo } from "@/components/brand/CripcccodeLogo";
import { formatINR } from "@/lib/formatters";
import {
  BellIcon,
  CartIcon,
  ChevronRightIcon,
  WalletIcon,
} from "@/components/user/UserIcons";
import { useAgentApp } from "./AgentAppContext";
import { AgentJoiningLetterModal } from "./AgentJoiningLetterModal";
import {
  ActivityBarIcon,
  CalendarCheckIcon,
  ClipboardCheckIcon,
  MedalIcon,
  TargetIcon,
  TargetProgressRing,
  UsersGroupIcon,
} from "./AgentIcons";
import { AgentMobileShell } from "./AgentMobileShell";

/** Agent Home mobile screen linked to assigned Branch & Branch Target. */
export function AgentHomeView() {
  const {
    agent,
    walletBalance,
    checkInTime,
    checkOutTime,
    meetingsCount,
    logSolarSale,
  } = useAgentApp();
  const [letterOpen, setLetterOpen] = useState(false);
  const [saleOpen, setSaleOpen] = useState(false);
  const [saleTitle, setSaleTitle] = useState("");
  const [saleAmount, setSaleAmount] = useState("");
  const [saleKw, setSaleKw] = useState("3");
  const [savingSale, setSavingSale] = useState(false);
  const [period, setPeriod] = useState("This Month");

  const isOfficeEmployee = agent.designation === "Office Employee";
  const targetAmt = agent.monthlyTarget || 0;
  const achievedAmt = agent.achievedAmount || 0;
  const remainingAmt = Math.max(0, targetAmt - achievedAmt);
  const targetPct =
    targetAmt > 0 ? Math.min(100, Math.round((achievedAmt / targetAmt) * 100)) : 0;

  const branchPct =
    agent.branchTarget > 0
      ? Math.min(
          100,
          Math.round((agent.branchAchieved / agent.branchTarget) * 100)
        )
      : 0;

  const handleSaleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const numAmt = Number(saleAmount) || 0;
    if (saleTitle.trim().length < 2 || numAmt <= 0) return;
    setSavingSale(true);
    const ok = await logSolarSale({
      title: saleTitle.trim(),
      amount: numAmt,
      kw: Number(saleKw) || 0,
    });
    setSavingSale(false);
    if (ok) {
      setSaleTitle("");
      setSaleAmount("");
      setSaleKw("3");
      setSaleOpen(false);
    }
  };

  const formattedWallet = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(walletBalance);

  return (
    <AgentMobileShell>
      <div className="px-4 pt-4">
        {/* Header */}
        <header className="flex items-center justify-between">
          <CripcccodeLogo subtitle="Agent App" variant="dark" size="sm" />

          <div className="flex items-center gap-2.5">
            <Link
              href="/agent/activity"
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs"
            >
              <BellIcon className="h-[18px] w-[18px]" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                1
              </span>
            </Link>

            <Link
              href="/agent/profile"
              aria-label="Agent Profile"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0E7A26] text-xs font-bold text-white shadow-xs"
            >
              {agent.initials}
            </Link>
          </div>
        </header>

        {/* Greeting */}
        <div className="mt-4">
          <h1 className="flex items-center gap-1.5 text-[20px] font-extrabold tracking-tight text-slate-900">
            <span>Hello, {agent.name}</span>
            <span aria-hidden="true">👋</span>
          </h1>
          <p className="text-xs text-slate-500">
            {agent.designation} · {agent.agentCode}
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/75 px-3 py-2 text-[11px]">
            <span className="font-bold text-[#0E7A26]">
              Branch: {agent.branch} ({agent.branchCode})
            </span>
            <span className="font-semibold text-emerald-800">
              Mgr: {agent.branchAdminName}
            </span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setLetterOpen(true)}
              className="flex items-center justify-between rounded-xl border border-emerald-200 bg-white px-3 py-2 text-left text-[11px] font-bold text-slate-800 shadow-2xs hover:border-emerald-400 cursor-pointer"
            >
              <span>Joining Letter</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[9.5px] font-extrabold ${
                  agent.joiningLetterStatus === "Issued"
                    ? "bg-emerald-100 text-[#0E7A26]"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {agent.joiningLetterStatus === "Issued" ? "View" : "Pending"}
              </span>
            </button>
            <Link
              href="/agent/profile"
              className="flex items-center justify-between rounded-xl border border-emerald-200 bg-white px-3 py-2 text-[11px] font-bold text-slate-800 shadow-2xs hover:border-emerald-400"
            >
              <span>Official ID Card</span>
              <span className="text-[10px] font-extrabold text-[#0E7A26]">
                View →
              </span>
            </Link>
          </div>
        </div>

        {/* Wallet Balance Card */}
        <section className="relative mt-4 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B7324] via-[#138E33] to-[#22C55E] p-4 text-white shadow-[0_10px_24px_rgba(21,128,61,0.28)]">
          <div
            className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/15 blur-xl"
            aria-hidden="true"
          />
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
                <WalletIcon className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-emerald-100">
                  Wallet Balance
                </p>
                <p className="text-[22px] font-extrabold tracking-tight">
                  ₹{formattedWallet}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Quick Action Shortcuts */}
        <section className="mt-4 grid grid-cols-4 gap-2.5">
          {[
            { label: "Attendance", href: "/agent/attendance", Icon: CalendarCheckIcon },
            { label: "My Target", href: "/agent/target", Icon: TargetIcon },
            { label: "My Activity", href: "/agent/activity", Icon: ActivityBarIcon },
            { label: "My Stats", href: "/agent/target?tab=Stats", Icon: MedalIcon },
          ].map(({ label, href, Icon }) => (
            <Link
              key={label}
              href={href}
              className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/70 bg-white px-1.5 py-3 text-center shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition-colors hover:border-emerald-300"
            >
              <Icon className="h-5 w-5 text-[#15803D]" />
              <span className="mt-1.5 text-[11px] font-semibold text-slate-700">
                {label}
              </span>
            </Link>
          ))}
        </section>

        {/* Office Employee View: Attendance & Salary (No Target) */}
        {isOfficeEmployee ? (
          <section className="mt-5 space-y-4">
            <div className="rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">
                  Salary &amp; Payroll
                </h2>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-[#0E7A26]">
                  Office Employee
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">Monthly Base Salary</p>
                  <p className="mt-1 text-base font-extrabold text-slate-900">
                    ₹{(agent.baseSalary || 0).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50/70 p-3">
                  <p className="text-[11px] text-emerald-700">Wallet Balance</p>
                  <p className="mt-1 text-base font-extrabold text-[#0E7A26]">
                    ₹{formattedWallet}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">
                  Today&apos;s Attendance
                </h2>
                <Link
                  href="/agent/attendance"
                  className="text-xs font-bold text-[#0E7A26] hover:underline"
                >
                  Open Attendance →
                </Link>
              </div>
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between rounded-xl bg-emerald-50/75 px-3 py-2.5">
                  <span className="font-bold text-slate-900">Check In</span>
                  <span className="font-semibold text-slate-700">
                    {checkInTime}
                  </span>
                </div>
                <div className="flex justify-between rounded-xl bg-slate-50 px-3 py-2.5">
                  <span className="font-bold text-slate-900">Check Out</span>
                  <span className="font-semibold text-slate-600">
                    {checkOutTime}
                  </span>
                </div>
              </div>
            </div>
          </section>
        ) : (
        <>
        {/* My Target Progress */}
        <section className="mt-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TargetIcon className="h-4 w-4 text-[#15803D]" />
              <h2 className="text-sm font-bold text-slate-900">
                My Target Progress
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSaleOpen(true)}
                className="rounded-lg bg-[#0E7A26] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#0A611D] cursor-pointer"
              >
                + Log Sale
              </button>
              <select
                aria-label="Target period"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 focus:outline-none"
              >
                <option value="This Month">This Month</option>
                <option value="Last Month">Last Month</option>
              </select>
            </div>
          </div>

          <div className="mt-2.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
            <div className="flex items-center gap-4">
              <TargetProgressRing percent={targetPct} size={88} />

              <div className="flex-1 space-y-2 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-500">Target</span>
                  <span className="font-extrabold text-slate-900">
                    {formatINR(targetAmt)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-500">Achieved</span>
                  <span className="font-extrabold text-[#16A34A]">
                    {formatINR(achievedAmt)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Remaining</span>
                  <span className="font-extrabold text-rose-500">
                    {formatINR(remainingAmt)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 border-t border-slate-100 pt-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-600">
                  Branch Target ({agent.branchCode})
                </span>
                <span className="font-bold text-[#0E7A26]">
                  {formatINR(agent.branchAchieved)} / {formatINR(agent.branchTarget)} ({branchPct}%)
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#16A34A]"
                  style={{ width: `${branchPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Total Sales & Total Orders */}
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#15803D]">
                <UsersGroupIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Total Sales</p>
                <p className="text-lg font-extrabold text-slate-900">
                  {agent.totalSales}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#15803D]">
                <CartIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Total Orders</p>
                <p className="text-lg font-extrabold text-slate-900">
                  {agent.totalOrders}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Today's Activity */}
        <section className="mt-5 pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ClipboardCheckIcon className="h-4 w-4 text-[#15803D]" />
              <h2 className="text-sm font-bold text-slate-900">
                Today&apos;s Activity
              </h2>
            </div>
            <Link
              href="/agent/activity"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#15803D] hover:underline"
            >
              <span>View All</span>
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-2.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
            <div className="relative space-y-3.5 pl-6">
              <span
                className="absolute bottom-3 left-[9px] top-3 w-0.5 bg-slate-200"
                aria-hidden="true"
              />

              {/* Check In */}
              <div className="relative flex items-center justify-between rounded-xl bg-emerald-50/75 px-3 py-2 text-xs">
                <span className="absolute -left-[22px] flex h-4 w-4 items-center justify-center rounded-full bg-[#16A34A] text-[9px] font-bold text-white ring-4 ring-white">
                  ✓
                </span>
                <span className="font-bold text-slate-900">Check In</span>
                <span className="font-semibold text-slate-700">
                  {checkInTime}
                </span>
              </div>

              {/* Meetings */}
              <div className="relative flex items-center justify-between px-3 py-1 text-xs">
                <span className="absolute -left-[22px] flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 ring-4 ring-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                </span>
                <span className="font-bold text-slate-900">Meetings</span>
                <span className="font-semibold text-slate-600">
                  {meetingsCount} Clients
                </span>
              </div>

              {/* Check Out */}
              <div className="relative flex items-center justify-between px-3 py-1 text-xs">
                <span
                  className={`absolute -left-[22px] flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-white ${
                    checkOutTime === "--"
                      ? "border-2 border-slate-300 bg-white"
                      : "bg-[#16A34A] text-[9px] font-bold text-white"
                  }`}
                >
                  {checkOutTime === "--" ? "" : "✓"}
                </span>
                <span className="font-bold text-slate-900">Check Out</span>
                <span className="font-semibold text-slate-500">
                  {checkOutTime}
                </span>
              </div>
            </div>
          </div>
        </section>
        </>
        )}

        {saleOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl">
              <h3 className="text-base font-extrabold text-slate-900">
                Log Solar Sale ({agent.branchCode})
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Updates your target &amp; syncs directly to {agent.branch}.
              </p>

              <form onSubmit={handleSaleSubmit} className="mt-3.5 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Customer / Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={saleTitle}
                    onChange={(e) => setSaleTitle(e.target.value)}
                    placeholder="e.g., 3 kW Rooftop — Howrah"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Order Value (₹) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={saleAmount}
                      onChange={(e) => setSaleAmount(e.target.value)}
                      placeholder="175000"
                      className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      System Size (kW)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min={0}
                      value={saleKw}
                      onChange={(e) => setSaleKw(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSaleOpen(false)}
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingSale}
                    className="rounded-xl bg-[#0E7A26] px-4 py-2 text-xs font-bold text-white hover:bg-[#0A611D] cursor-pointer"
                  >
                    {savingSale ? "Syncing..." : "Save Sale"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <AgentJoiningLetterModal
        open={letterOpen}
        agent={agent}
        onClose={() => setLetterOpen(false)}
      />
    </AgentMobileShell>
  );
}
