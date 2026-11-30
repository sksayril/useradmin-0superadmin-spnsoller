"use client";

import React from "react";
import Link from "next/link";
import { USER_PANELS } from "@/lib/user-dummy-data";
import {
  BackArrowIcon,
  ShieldCheckIcon,
  SolarHouseIllustration,
  WrenchIcon,
} from "@/components/user/UserIcons";
import { UserMobileShell } from "@/components/user/UserMobileShell";

export default function UserPanelsPage() {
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
            My Solar Panels
          </h1>
        </header>

        <div className="mt-4 space-y-3.5">
          {USER_PANELS.map((panel) => (
            <div
              key={panel.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs"
            >
              <div className="flex items-center gap-3">
                <div className="overflow-hidden rounded-xl border border-slate-100 shrink-0">
                  <SolarHouseIllustration className="h-16 w-20" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-sm font-bold text-slate-900">
                    {panel.name}
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Panel ID: {panel.panelId}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-[#0E7A26]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                      {panel.status}
                    </span>
                    <span className="text-[10.5px] font-semibold text-slate-600">
                      {panel.dailyOutput}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-2.5 py-2">
                  <ShieldCheckIcon className="h-4 w-4 text-[#15803D]" />
                  <div>
                    <p className="text-[10px] text-slate-500">Warranty</p>
                    <p className="text-[11px] font-bold text-slate-900">
                      {panel.warranty}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-2.5 py-2">
                  <WrenchIcon className="h-4 w-4 text-[#15803D]" />
                  <div>
                    <p className="text-[10px] text-slate-500">AMC (Service)</p>
                    <p className="text-[11px] font-bold text-slate-900">
                      {panel.amc}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </UserMobileShell>
  );
}
