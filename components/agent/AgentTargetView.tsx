"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatINR } from "@/lib/formatters";
import {
  MONTH_ACTIVITY_METRICS,
  TARGET_BY_CATEGORY,
} from "@/lib/agent-dummy-data";
import {
  AccessoriesIcon,
  BackArrowIcon,
  BatteryIcon,
  CartIcon,
  ChevronRightIcon,
  InverterIcon,
  SolarGridIcon,
} from "@/components/user/UserIcons";
import { useAgentApp } from "./AgentAppContext";
import { AgentJoiningLetterModal } from "./AgentJoiningLetterModal";
import {
  CalendarCheckIcon,
  ClipboardCheckIcon,
  FileNoteIcon,
  HandshakeIcon,
  TargetIcon,
  TargetProgressRing,
  UserPlusLeadIcon,
} from "./AgentIcons";
import { AgentMobileShell } from "./AgentMobileShell";

type TargetTab = "Target" | "Activity" | "Attendance" | "Stats";

/** Agent Target & Activity screen matching the right screen of Image 2. */
export function AgentTargetView() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");
  const validTab: TargetTab =
    initialTab === "Activity" ||
    initialTab === "Attendance" ||
    initialTab === "Stats"
      ? initialTab
      : "Target";

  const [activeTab, setActiveTab] = useState<TargetTab>(validTab);
  const [selectedMonth, setSelectedMonth] = useState("Dec 2026");
  const [letterOpen, setLetterOpen] = useState(false);

  const {
    agent,
    checkInTime,
    checkOutTime,
    markCheckOut,
    attendanceLog,
    newLeadsCount,
    followUpsCount,
    addQuickLead,
  } = useAgentApp();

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

  return (
    <AgentMobileShell>
      <div className="px-4 pt-4">
        {/* Top Bar */}
        <header className="flex items-center gap-3">
          <Link
            href="/agent/home"
            aria-label="Back to Agent Home"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 shadow-2xs"
          >
            <BackArrowIcon className="h-4 w-4" />
          </Link>
          <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
            Target &amp; Activity
          </h1>
        </header>

        {/* Segmented Tabs */}
        <div className="mt-4 grid grid-cols-4 gap-1 rounded-2xl border border-slate-200/80 bg-white p-1 shadow-2xs">
          {(["Target", "Activity", "Attendance", "Stats"] as const).map(
            (tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-xl py-2 text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0E7A26] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab}
                </button>
              );
            }
          )}
        </div>

        {activeTab === "Target" && agent.designation === "Office Employee" && (
          <div className="mt-5 space-y-4 pb-3">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <p className="text-sm font-bold text-[#0E7A26]">
                Office Employee — No Sales Target
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Your role ({agent.designation}) is focused on branch operations,
                documentation, and office support. Use the Attendance and
                Activity tabs to log your daily work.
              </p>
            </div>
          </div>
        )}

        {activeTab === "Target" && agent.designation !== "Office Employee" && (
          <div className="mt-5 space-y-5 pb-3">
            {/* Monthly Target */}
            <section>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarCheckIcon className="h-4 w-4 text-[#15803D]" />
                  <h2 className="text-sm font-bold text-slate-900">
                    Monthly Target
                  </h2>
                </div>
                <select
                  aria-label="Select month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#15803D] focus:outline-none"
                >
                  <option value="Dec 2026">Dec 2026</option>
                  <option value="Nov 2026">Nov 2026</option>
                </select>
              </div>

              <div className="mt-2.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                <div className="mb-3 flex items-center justify-between rounded-xl border border-emerald-200/70 bg-emerald-50/70 px-3 py-2 text-[11px]">
                  <span className="font-bold text-[#0E7A26]">
                    Under Branch: {agent.branch} ({agent.branchCode})
                  </span>
                  <span className="font-semibold text-emerald-800">
                    Branch Goal: {formatINR(agent.branchTarget)} ({branchPct}%)
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <TargetProgressRing percent={targetPct} size={88} />

                  <div className="flex-1 space-y-2 text-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                      <span className="inline-flex items-center gap-1.5 text-slate-600">
                        <TargetIcon className="h-3.5 w-3.5 text-slate-500" />
                        <span>Target Amount</span>
                      </span>
                      <span className="font-extrabold text-slate-900">
                        {formatINR(targetAmt)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                      <span className="inline-flex items-center gap-1.5 text-slate-600">
                        <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-100 text-[9px] font-bold text-[#15803D]">
                          ✓
                        </span>
                        <span>Achieved</span>
                      </span>
                      <span className="font-extrabold text-[#16A34A]">
                        {formatINR(achievedAmt)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-slate-600">
                        <span className="text-amber-500" aria-hidden="true">
                          ⏳
                        </span>
                        <span>Remaining</span>
                      </span>
                      <span className="font-extrabold text-rose-500">
                        {formatINR(remainingAmt)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px]">
                  <span className="text-slate-600">
                    Joining Letter:{" "}
                    <strong className="text-slate-900">
                      {agent.joiningLetterStatus === "Issued"
                        ? agent.joiningLetterNumber
                        : "Pending"}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setLetterOpen(true)}
                    className="font-bold text-[#0E7A26] hover:underline cursor-pointer"
                  >
                    View Letter →
                  </button>
                </div>
              </div>
            </section>

            {/* Target by Category */}
            <section>
              <div className="flex items-center gap-2">
                <ClipboardCheckIcon className="h-4 w-4 text-[#15803D]" />
                <h2 className="text-sm font-bold text-slate-900">
                  Target by Category
                </h2>
              </div>

              <div className="mt-2.5 divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
                {TARGET_BY_CATEGORY.map((cat) => {
                  const IconComp =
                    cat.iconType === "panel"
                      ? SolarGridIcon
                      : cat.iconType === "inverter"
                      ? InverterIcon
                      : cat.iconType === "battery"
                      ? BatteryIcon
                      : AccessoriesIcon;

                  return (
                    <div key={cat.id} className="flex items-center gap-3 p-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#15803D]">
                        <IconComp className="h-5 w-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-slate-900">
                            {cat.label}
                          </span>
                          <span className="font-extrabold text-slate-900">
                            {formatINR(cat.targetAmount)}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center gap-2.5">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#15803D] to-[#22C55E] transition-all duration-700"
                              style={{ width: `${cat.achievedPercent}%` }}
                            />
                          </div>
                          <span className="w-8 text-right text-[11px] font-bold text-[#15803D]">
                            {cat.achievedPercent}%
                          </span>
                        </div>
                      </div>

                      <ChevronRightIcon className="h-4 w-4 shrink-0 text-slate-400" />
                    </div>
                  );
                })}
              </div>
            </section>

            {/* This Month Activity */}
            <section>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[#15803D] font-bold text-sm">~</span>
                  <h2 className="text-sm font-bold text-slate-900">
                    This Month Activity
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

              <div className="mt-2.5 grid grid-cols-4 gap-2.5">
                {[
                  { label: "New Leads", value: newLeadsCount, Icon: UserPlusLeadIcon },
                  { label: "Orders", value: MONTH_ACTIVITY_METRICS.orders, Icon: CartIcon },
                  { label: "Meetings", value: MONTH_ACTIVITY_METRICS.meetings, Icon: HandshakeIcon },
                  { label: "Follow-ups", value: followUpsCount, Icon: FileNoteIcon },
                ].map(({ label, value, Icon }) => (
                  <div
                    key={label}
                    className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white px-2 py-3 text-center shadow-2xs"
                  >
                    <Icon className="h-5 w-5 text-[#15803D]" />
                    <span className="mt-1.5 text-base font-extrabold text-slate-900">
                      {value}
                    </span>
                    <span className="mt-0.5 text-[10.5px] font-medium text-slate-500">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === "Activity" && (
          <div className="mt-5 space-y-3 pb-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Field Activity Summary
              </h2>
              <button
                type="button"
                onClick={addQuickLead}
                className="rounded-xl bg-[#0E7A26] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
              >
                + Log Lead
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                <p className="text-xs text-slate-500">New Leads</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  {newLeadsCount}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                <p className="text-xs text-slate-500">Monthly Meetings</p>
                <p className="mt-1 text-2xl font-extrabold text-[#15803D]">
                  {MONTH_ACTIVITY_METRICS.meetings}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "Attendance" && (
          <div className="mt-5 space-y-3 pb-3">
            <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Checked In: {checkInTime}
                </p>
                <p className="text-[11px] text-slate-600">
                  Check Out: {checkOutTime}
                </p>
              </div>
              <button
                type="button"
                disabled={checkOutTime !== "--"}
                onClick={markCheckOut}
                className="rounded-xl bg-[#0E7A26] px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50 cursor-pointer"
              >
                {checkOutTime === "--" ? "Mark Check Out" : "Checked Out"}
              </button>
            </div>

            <div className="space-y-2">
              {attendanceLog.map((row) => (
                <div
                  key={row.date}
                  className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900">{row.date}</p>
                    <p className="text-[11px] text-slate-500">
                      In: {row.checkIn} · Out: {row.checkOut}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-[#0E7A26]">
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "Stats" && (
          <div className="mt-5 space-y-3 pb-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                <p className="text-xs text-slate-500">Total Sales</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  {agent.totalSales}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                <p className="text-xs text-slate-500">Total Orders</p>
                <p className="mt-1 text-2xl font-extrabold text-[#15803D]">
                  {agent.totalOrders}
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 text-xs text-slate-600">
              Branch Target Achievement:{" "}
              <strong className="text-slate-900">{targetPct}%</strong> under{" "}
              <strong className="text-[#0E7A26]">
                {agent.branch} ({agent.branchCode})
              </strong>
              .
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
