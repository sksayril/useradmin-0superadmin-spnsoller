"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { BranchDTO, BranchesResponseDTO } from "@/lib/branch-types";
import { AdminUserIcon, ArrowRightIcon } from "@/components/superadmin/panel/PanelIcons";

export default function BranchAdminsPage() {
  const [branches, setBranches] = useState<BranchDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/superadmin/branches?sort=recent", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as Partial<BranchesResponseDTO>;
        if (!cancelled && res.ok && data.branches) {
          setBranches(
            data.branches.filter(
              (b) => b.adminName.trim() && b.adminName.toLowerCase() !== "unassigned"
            )
          );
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
            Branch Admins
          </h2>
          <p className="text-xs text-slate-500">
            Branch administrators loaded directly from MongoDB branch records.
          </p>
        </div>
        <Link
          href="/superadmin/branches?create=1"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A8A2A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#086E21]"
        >
          <span>Assign via Branch</span>
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </Link>
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-500">
                <th className="pb-3 pr-4 font-semibold">Admin</th>
                <th className="pb-3 pr-4 font-semibold">Assigned Branch</th>
                <th className="pb-3 pr-4 font-semibold">Branch Code</th>
                <th className="pb-3 pr-4 font-semibold">Contact Email</th>
                <th className="pb-3 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-xs text-slate-500">
                    Loading branch admins from MongoDB...
                  </td>
                </tr>
              ) : branches.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                    No branch admins assigned in MongoDB yet. Create a branch with a Branch Admin name to see them here.
                  </td>
                </tr>
              ) : (
                branches.map((branch) => (
                  <tr key={branch.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      <span className="inline-flex items-center gap-2">
                        <AdminUserIcon className="h-4 w-4 text-emerald-700" />
                        <span>{branch.adminName}</span>
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-700">{branch.name}</td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-500">
                      {branch.code}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      {branch.email || "—"}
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
