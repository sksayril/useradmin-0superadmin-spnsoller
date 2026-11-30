"use client";

import React from "react";
import Link from "next/link";
import { MONTH_ACTIVITY_METRICS } from "@/lib/agent-dummy-data";
import { BackArrowIcon, CartIcon } from "@/components/user/UserIcons";
import { useAgentApp } from "@/components/agent/AgentAppContext";
import {
  FileNoteIcon,
  HandshakeIcon,
  UserPlusLeadIcon,
} from "@/components/agent/AgentIcons";
import { AgentMobileShell } from "@/components/agent/AgentMobileShell";

export default function AgentActivityPage() {
  const {
    checkInTime,
    checkOutTime,
    meetingsCount,
    newLeadsCount,
    followUpsCount,
    addQuickLead,
  } = useAgentApp();

  return (
    <UserSafeShell>
      <div className="px-4 pt-4">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/agent/home"
              aria-label="Back to Agent Home"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800"
            >
              <BackArrowIcon className="h-4 w-4" />
            </Link>
            <h1 className="text-lg font-extrabold text-slate-900">
              Field Activity
            </h1>
          </div>

          <button
            type="button"
            onClick={addQuickLead}
            className="rounded-xl bg-[#0E7A26] px-3 py-2 text-xs font-bold text-white cursor-pointer"
          >
            + Log Lead
          </button>
        </header>

        <section className="mt-4 grid grid-cols-2 gap-3">
          {[
            { label: "New Leads", value: newLeadsCount, Icon: UserPlusLeadIcon },
            { label: "Orders", value: MONTH_ACTIVITY_METRICS.orders, Icon: CartIcon },
            { label: "Today Meetings", value: meetingsCount, Icon: HandshakeIcon },
            { label: "Follow-ups", value: followUpsCount, Icon: FileNoteIcon },
          ].map(({ label, value, Icon }) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs"
            >
              <Icon className="h-5 w-5 text-[#15803D]" />
              <p className="mt-2 text-xl font-extrabold text-slate-900">
                {value}
              </p>
              <p className="text-xs text-slate-500">{label}</p>
            </div>
          ))}
        </section>

        <section className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <h2 className="text-sm font-bold text-slate-900">
            Today&apos;s Log
          </h2>
          <div className="mt-3 space-y-2.5 text-xs">
            <div className="flex justify-between rounded-xl bg-emerald-50/75 px-3 py-2.5">
              <span className="font-bold text-slate-900">Check In</span>
              <span className="font-semibold text-slate-700">{checkInTime}</span>
            </div>
            <div className="flex justify-between rounded-xl bg-slate-50 px-3 py-2.5">
              <span className="font-bold text-slate-900">Client Meetings</span>
              <span className="font-semibold text-slate-700">
                {meetingsCount} Clients
              </span>
            </div>
            <div className="flex justify-between rounded-xl bg-slate-50 px-3 py-2.5">
              <span className="font-bold text-slate-900">Check Out</span>
              <span className="font-semibold text-slate-600">{checkOutTime}</span>
            </div>
          </div>
        </section>
      </div>
    </UserSafeShell>
  );
}

function UserSafeShell({ children }: { children: React.ReactNode }) {
  return <AgentMobileShell>{children}</AgentMobileShell>;
}
