"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BackArrowIcon } from "@/components/user/UserIcons";
import { useAgentApp } from "@/components/agent/AgentAppContext";
import { AgentIdCard } from "@/components/agent/AgentIdCard";
import { AgentJoiningLetterModal } from "@/components/agent/AgentJoiningLetterModal";
import { AgentMobileShell } from "@/components/agent/AgentMobileShell";
import { formatINR } from "@/lib/formatters";

export default function AgentProfilePage() {
  const router = useRouter();
  const { agent, walletBalance, logoutAgent } = useAgentApp();
  const [letterOpen, setLetterOpen] = useState(false);

  const targetPct =
    agent.monthlyTarget > 0
      ? Math.min(
          100,
          Math.round((agent.achievedAmount / agent.monthlyTarget) * 100)
        )
      : 0;

  return (
    <AgentMobileShell>
      <div className="px-4 pt-4 pb-6">
        <header className="flex items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-3">
            <Link
              href="/agent/home"
              aria-label="Back to Agent Home"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800"
            >
              <BackArrowIcon className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900">
                Agent Profile &amp; ID Card
              </h1>
              <p className="text-[11px] text-slate-500">
                {agent.branch} ({agent.branchCode})
              </p>
            </div>
          </div>
        </header>

        {/* Official Corporate ID Card */}
        <section className={`mt-4 ${letterOpen ? "print:hidden" : ""}`}>
          <AgentIdCard agent={agent} onPrintId={() => window.print()} />
        </section>

        {/* Official Joining Letter & Target Summary */}
        <section className="mt-4 space-y-3 print:hidden">
          <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/65 p-4 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-bold text-slate-900">
                  Official Joining Letter
                </p>
                <p className="mt-0.5 text-[11px] text-slate-600">
                  {agent.joiningLetterStatus === "Issued"
                    ? `Ref: ${agent.joiningLetterNumber}`
                    : "Pending Branch Admin issuance"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLetterOpen(true)}
                className="shrink-0 rounded-xl bg-[#0E7A26] px-3.5 py-2 text-[11px] font-bold text-white shadow-xs hover:bg-[#0A611D] cursor-pointer"
              >
                {agent.joiningLetterStatus === "Issued"
                  ? "View / Print Letter"
                  : "Check Letter Status"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-3">
              <p className="text-base font-extrabold text-slate-900">
                {agent.totalSales}
              </p>
              <p className="text-[11px] text-slate-500">Sales</p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-3">
              <p className="text-base font-extrabold text-[#0E7A26]">
                {targetPct}%
              </p>
              <p className="text-[11px] text-slate-500">My Target</p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-3">
              <p className="text-base font-extrabold text-[#0E7A26]">
                ₹{walletBalance.toLocaleString("en-IN")}
              </p>
              <p className="text-[11px] text-slate-500">Wallet</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Personal Target</span>
              <span className="font-bold text-slate-900">
                {formatINR(agent.achievedAmount)} / {formatINR(agent.monthlyTarget)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Branch Goal ({agent.branchCode})</span>
              <span className="font-bold text-[#0E7A26]">
                {formatINR(agent.branchAchieved)} / {formatINR(agent.branchTarget)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Salary &amp; Commission</span>
              <span className="font-bold text-slate-800">
                {formatINR(agent.baseSalary)}/mo + {agent.commissionPercent}%
              </span>
            </div>
          </div>
        </section>

        <div className="mt-4 space-y-2.5 print:hidden">
          <Link
            href="/agent/target"
            className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs font-bold text-slate-800"
          >
            <span>Target &amp; Branch Goal Progress</span>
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
            onClick={() => {
              void logoutAgent().then(() => router.push("/agent/login"));
            }}
            className="flex w-full items-center justify-center rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-600 cursor-pointer"
          >
            Log Out
          </button>
        </div>
      </div>

      <AgentJoiningLetterModal
        open={letterOpen}
        agent={agent}
        onClose={() => setLetterOpen(false)}
      />
    </AgentMobileShell>
  );
}
