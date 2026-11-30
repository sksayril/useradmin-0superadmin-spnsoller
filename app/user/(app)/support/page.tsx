"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BackArrowIcon,
  HeadsetIcon,
  WrenchIcon,
} from "@/components/user/UserIcons";
import { UserMobileShell } from "@/components/user/UserMobileShell";

export default function UserSupportPage() {
  const [issue, setIssue] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!issue.trim()) return;
    setSubmitted(true);
    setIssue("");
  };

  return (
    <UserMobileShell>
      <div className="px-4 pt-4">
        <header className="flex items-center gap-3">
          <Link
            href="/user/home"
            aria-label="Back to Home"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800"
          >
            <BackArrowIcon className="h-4 w-4" />
          </Link>
          <h1 className="text-lg font-extrabold text-slate-900">
            Support &amp; AMC Service
          </h1>
        </header>

        <section className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#15803D] shadow-2xs">
              <WrenchIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">
                AMC Plan Active till 12 Jun, 2033
              </p>
              <p className="text-[11px] text-slate-600">
                Free quarterly solar panel inspection &amp; cleaning included.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center gap-2">
            <HeadsetIcon className="h-4 w-4 text-[#15803D]" />
            <h2 className="text-sm font-bold text-slate-900">
              Raise a Service Request
            </h2>
          </div>

          {submitted && (
            <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
              Demo ticket #SR-4091 submitted! Technician callback scheduled.
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-3 space-y-3">
            <textarea
              rows={3}
              required
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              placeholder="Describe your solar panel, inverter, or order query..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="flex h-10 w-full items-center justify-center rounded-xl bg-[#0E7A26] text-xs font-bold text-white hover:bg-[#0A631D] cursor-pointer"
            >
              Submit Support Ticket
            </button>
          </form>
        </section>
      </div>
    </UserMobileShell>
  );
}
