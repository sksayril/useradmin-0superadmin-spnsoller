"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MONTHLY_TARGET_SUMMARY } from "@/lib/agent-dummy-data";
import { BackArrowIcon } from "@/components/user/UserIcons";
import { useAgentApp } from "@/components/agent/AgentAppContext";
import { AgentMobileShell } from "@/components/agent/AgentMobileShell";

export default function AgentProfilePage() {
  const router = useRouter();
  const { agent, walletBalance } = useAgentApp();

  return (
    <AgentMobileShell>
      <div className="px-4 pt-4">
        <header className="flex items-center gap-3">
          <Link
            href="/agent/home"
            aria-label="Back to Agent Home"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800"
          >
            <BackArrowIcon className="h-4 w-4" />
          </Link>
          <h1 className="text-lg font-extrabold text-slate-900">
            Agent Profile
          </h1>
        </header>

        <section className="mt-4 flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#0E7A26] text-lg font-extrabold text-white">
            {agent.initials}
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-slate-900">
              {agent.name}
            </h2>
            <p className="truncate text-xs text-slate-500">{agent.email}</p>
            <p className="mt-0.5 text-[11px] font-semibold text-[#15803D]">
              {agent.agentCode} · {agent.branch}
            </p>
          </div>
        </section>

        <section className="mt-4 grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3">
            <p className="text-base font-extrabold text-slate-900">
              {MONTHLY_TARGET_SUMMARY.totalSales}
            </p>
            <p className="text-[11px] text-slate-500">Sales</p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3">
            <p className="text-base font-extrabold text-slate-900">
              {MONTHLY_TARGET_SUMMARY.percent}%
            </p>
            <p className="text-[11px] text-slate-500">Target</p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3">
            <p className="text-base font-extrabold text-[#0E7A26]">
              ₹{walletBalance.toLocaleString("en-IN")}
            </p>
            <p className="text-[11px] text-slate-500">Wallet</p>
          </div>
        </section>

        <div className="mt-5 space-y-2.5">
          <Link
            href="/agent/target"
            className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs font-bold text-slate-800"
          >
            <span>Target &amp; Category Progress</span>
            <span className="text-[#15803D]">View →</span>
          </Link>
          <Link
            href="/agent/attendance"
            className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs font-bold text-slate-800"
          >
            <span>Attendance &amp; Check-in Log</span>
            <span className="text-[#15803D]">View →</span>
          </Link>
          <button
            type="button"
            onClick={() => router.push("/agent/login")}
            className="flex w-full items-center justify-center rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-600 cursor-pointer"
          >
            Log Out
          </button>
        </div>
      </div>
    </AgentMobileShell>
  );
}
