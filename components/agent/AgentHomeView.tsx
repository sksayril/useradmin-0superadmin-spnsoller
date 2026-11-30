"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CripcccodeLogo } from "@/components/brand/CripcccodeLogo";
import { formatINR } from "@/lib/formatters";
import { MONTHLY_TARGET_SUMMARY } from "@/lib/agent-dummy-data";
import {
  BellIcon,
  CartIcon,
  ChevronRightIcon,
  WalletIcon,
} from "@/components/user/UserIcons";
import { useAgentApp } from "./AgentAppContext";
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

/** Agent Home mobile screen matching the left screen of Image 2. */
export function AgentHomeView() {
  const { agent, walletBalance, checkInTime, checkOutTime, meetingsCount } =
    useAgentApp();
  const [addMoneyOpen, setAddMoneyOpen] = useState(false);
  const [period, setPeriod] = useState("This Month");

  const formattedWallet = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(walletBalance);

  return (
    <AgentMobileShell
      addMoneyOpen={addMoneyOpen}
      onCloseAddMoney={() => setAddMoneyOpen(false)}
    >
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
          <p className="text-xs text-slate-500">Welcome back, Agent</p>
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

            <button
              type="button"
              onClick={() => setAddMoneyOpen(true)}
              className="shrink-0 rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#0E7A26] shadow-xs transition-transform active:scale-95 cursor-pointer"
            >
              + Add Money
            </button>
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

        {/* My Target Progress */}
        <section className="mt-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TargetIcon className="h-4 w-4 text-[#15803D]" />
              <h2 className="text-sm font-bold text-slate-900">
                My Target Progress
              </h2>
            </div>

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

          <div className="mt-2.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
            <div className="flex items-center gap-4">
              <TargetProgressRing
                percent={MONTHLY_TARGET_SUMMARY.percent}
                size={88}
              />

              <div className="flex-1 space-y-2 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-500">Target</span>
                  <span className="font-extrabold text-slate-900">
                    {formatINR(MONTHLY_TARGET_SUMMARY.targetAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-500">Achieved</span>
                  <span className="font-extrabold text-[#16A34A]">
                    {formatINR(MONTHLY_TARGET_SUMMARY.achievedAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Remaining</span>
                  <span className="font-extrabold text-rose-500">
                    {formatINR(MONTHLY_TARGET_SUMMARY.remainingAmount)}
                  </span>
                </div>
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
                  {MONTHLY_TARGET_SUMMARY.totalSales}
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
                  {MONTHLY_TARGET_SUMMARY.totalOrders}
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
      </div>
    </AgentMobileShell>
  );
}
