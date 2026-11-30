"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { BranchDTO, BranchesResponseDTO } from "@/lib/branch-types";
import { formatINR } from "@/lib/formatters";
import { ArrowRightIcon, UsersIcon } from "@/components/superadmin/panel/PanelIcons";

export default function AgentsPage() {
  const [branches, setBranches] = useState<BranchDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/superadmin/branches?sort=revenue", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as Partial<BranchesResponseDTO>;
        if (!cancelled && res.ok && data.branches) {
          setBranches(data.branches.filter((b) => b.agentsCount > 0));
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            My Agents
          </h2>
          <p className="text-xs text-slate-500">
            Branch agent counts and revenue derived from MongoDB branch records.
          </p>
        </div>
        <Link
          href="/superadmin/branches?create=1"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A8A2A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#086E21]"
        >
          <span>Create Branch</span>
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </Link>
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-500">
                <th className="pb-3 pr-4 font-semibold">Branch</th>
                <th className="pb-3 pr-4 font-semibold">Branch Admin</th>
                <th className="pb-3 pr-4 font-semibold">Active Agents</th>
                <th className="pb-3 pr-4 font-semibold">Branch Revenue</th>
                <th className="pb-3 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-xs text-slate-500">
                    Loading agent data from MongoDB...
                  </td>
                </tr>
              ) : branches.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                    No agents recorded in MongoDB yet. Create a branch with an agent count to track agents here.
                  </td>
                </tr>
              ) : (
                branches.map((branch) => (
                  <tr key={branch.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      <span className="inline-flex items-center gap-2">
                        <UsersIcon className="h-4 w-4 text-emerald-700" />
                        <span>{branch.name}</span>
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-700">{branch.adminName}</td>
                    <td className="py-3 pr-4 font-semibold text-slate-800">
                      {branch.agentsCount}
                    </td>
                    <td className="py-3 pr-4 font-bold text-[#0A8A2A]">
                      {formatINR(branch.revenue)}
                    </td>
                    <td className="py-3 text-right">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        {branch.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
