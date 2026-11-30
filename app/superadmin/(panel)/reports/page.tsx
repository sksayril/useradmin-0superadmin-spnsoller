"use client";

import React, { useEffect, useState } from "react";
import type { BranchDTO, BranchesResponseDTO } from "@/lib/branch-types";
import { formatINR, formatMargin } from "@/lib/formatters";
import { ClockIcon, FileTextIcon } from "@/components/superadmin/panel/PanelIcons";

export default function ReportsPage() {
  const [branches, setBranches] = useState<BranchDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/superadmin/branches?sort=recent", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as Partial<BranchesResponseDTO>;
        if (!cancelled && res.ok && data.branches) {
          setBranches(data.branches);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
          Reports &amp; Activity Logs
        </h2>
        <p className="text-xs text-slate-500">
          Live branch financial reports and creation timeline from MongoDB.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex items-center gap-2">
            <FileTextIcon className="h-4 w-4 text-[#0A8A2A]" />
            <h3 className="text-sm font-bold text-slate-900">
              Branch Financial Reports
            </h3>
          </div>
          <div className="mt-4 space-y-2.5">
            {loading ? (
              <p className="py-6 text-center text-xs text-slate-500">
                Loading reports from MongoDB...
              </p>
            ) : branches.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
                No branch reports in MongoDB yet.
              </p>
            ) : (
              branches.map((branch) => (
                <div
                  key={branch.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900">{branch.name}</p>
                    <p className="text-slate-500">Admin: {branch.adminName}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#0A8A2A]">
                      {formatINR(branch.pnl)} Net PnL
                    </p>
                    <p className="text-slate-500">
                      Margin: {formatMargin(branch.margin)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section
          id="activities"
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-5"
        >
          <div className="flex items-center gap-2">
            <ClockIcon className="h-4 w-4 text-[#0A8A2A]" />
            <h3 className="text-sm font-bold text-slate-900">
              Database Activity Timeline
            </h3>
          </div>
          <div className="mt-4 space-y-3.5">
            {loading ? (
              <p className="py-6 text-center text-xs text-slate-500">
                Loading timeline...
              </p>
            ) : branches.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
                No activity recorded in MongoDB yet.
              </p>
            ) : (
              branches.map((branch) => (
                <div
                  key={branch.id}
                  className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      Branch Created: {branch.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Code {branch.code} · {branch.city}, {branch.state}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-400">
                    {new Date(branch.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
