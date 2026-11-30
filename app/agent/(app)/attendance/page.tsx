"use client";

import React from "react";
import Link from "next/link";
import { BackArrowIcon } from "@/components/user/UserIcons";
import { useAgentApp } from "@/components/agent/AgentAppContext";
import { CalendarCheckIcon } from "@/components/agent/AgentIcons";
import { AgentMobileShell } from "@/components/agent/AgentMobileShell";

export default function AgentAttendancePage() {
  const { checkInTime, checkOutTime, markCheckOut, attendanceLog } =
    useAgentApp();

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
          <h1 className="text-lg font-extrabold text-slate-900">Attendance</h1>
        </header>

        <section className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/75 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#15803D] shadow-2xs">
                <CalendarCheckIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Checked In at {checkInTime}
                </p>
                <p className="text-[11px] text-slate-600">
                  Check Out: {checkOutTime}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={checkOutTime !== "--"}
              onClick={markCheckOut}
              className="rounded-xl bg-[#0E7A26] px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50 cursor-pointer"
            >
              {checkOutTime === "--" ? "Check Out" : "Completed"}
            </button>
          </div>
        </section>

        <section className="mt-5">
          <h2 className="text-sm font-bold text-slate-900">
            Attendance History
          </h2>
          <div className="mt-3 space-y-2.5">
            {attendanceLog.map((row) => (
              <div
                key={row.date}
                className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs shadow-2xs"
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
        </section>
      </div>
    </AgentMobileShell>
  );
}
