"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { BranchDTO, BranchesResponseDTO } from "@/lib/branch-types";
import { formatINR } from "@/lib/formatters";
import { CreateBranchModal } from "@/components/superadmin/branches/CreateBranchModal";
import { EyeIcon, EyeOffIcon } from "@/components/superadmin/auth/AuthIcons";
import {
  AdminUserIcon,
  ArrowRightIcon,
  PlusIcon,
} from "@/components/superadmin/panel/PanelIcons";

export default function BranchAdminsPage() {
  const [branches, setBranches] = useState<BranchDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<BranchDTO | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const loadBranches = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/superadmin/branches?sort=recent", {
        cache: "no-store",
      });
      const data = (await res.json()) as Partial<BranchesResponseDTO>;
      if (res.ok && data.branches) {
        setBranches(
          data.branches.filter(
            (b) =>
              (b.adminName.trim() &&
                b.adminName.toLowerCase() !== "unassigned") ||
              Boolean(b.adminOriginalPassword)
          )
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadBranches();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadBranches]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = async (id: string, value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(
        () => setCopiedId((cur) => (cur === id ? null : cur)),
        1800
      );
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Branch Admins &amp; Credentials
          </h2>
          <p className="text-xs text-slate-500">
            Manage branch admins, reveal original decrypted passwords, and open the /branchadmin portal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/branchadmin/login"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-[#0A8A2A] hover:bg-emerald-100"
          >
            <span>Open /branchadmin Login</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => {
              setEditingBranch(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A8A2A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#086E21] cursor-pointer"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            <span>Create Branch &amp; Admin</span>
          </button>
        </div>
      </div>

      {banner && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800"
        >
          {banner}
        </div>
      )}

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-500">
                <th className="pb-3 pr-4 font-semibold">Admin</th>
                <th className="pb-3 pr-4 font-semibold">Branch &amp; Code</th>
                <th className="pb-3 pr-4 font-semibold">Login Email</th>
                <th className="pb-3 pr-4 font-semibold">Original Password</th>
                <th className="pb-3 pr-4 font-semibold">Monthly Target</th>
                <th className="pb-3 pr-4 font-semibold">Status</th>
                <th className="pb-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-xs text-slate-500">
                    Loading branch admins from MongoDB...
                  </td>
                </tr>
              ) : branches.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                    No branch admins assigned in MongoDB yet. Click &quot;Create Branch &amp; Admin&quot; to add one with login credentials.
                  </td>
                </tr>
              ) : (
                branches.map((branch) => {
                  const revealed = Boolean(revealedIds[branch.id]);
                  const originalPwd = branch.adminOriginalPassword ?? "";
                  return (
                    <tr key={branch.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-4 font-semibold text-slate-900 whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          <AdminUserIcon className="h-4 w-4 text-emerald-700" />
                          <span>{branch.adminName}</span>
                        </span>
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <div className="text-xs font-semibold text-slate-800">
                          {branch.name}
                        </div>
                        <div className="font-mono text-[11px] text-slate-400">
                          {branch.code} · {branch.city}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-700 whitespace-nowrap">
                        {branch.adminEmail || branch.email || "—"}
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        {originalPwd ? (
                          <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs">
                            <span className="font-mono font-semibold text-slate-800">
                              {revealed ? originalPwd : "••••••••"}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleReveal(branch.id)}
                              aria-label={revealed ? "Hide password" : "Reveal original password"}
                              className="text-slate-500 hover:text-emerald-700 cursor-pointer"
                            >
                              {revealed ? (
                                <EyeOffIcon className="h-3.5 w-3.5" />
                              ) : (
                                <EyeIcon className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleCopy(branch.id, originalPwd)}
                              className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                            >
                              {copiedId === branch.id ? "Copied!" : "Copy"}
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-amber-700">
                            Not set yet
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-xs font-semibold text-slate-800 whitespace-nowrap">
                        {formatINR(branch.monthlyTarget)}
                      </td>
                      <td className="py-3 pr-4">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          {branch.status}
                        </span>
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBranch(branch);
                            setModalOpen(true);
                          }}
                          className="rounded-md border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-600 hover:text-white cursor-pointer"
                        >
                          Edit / Password
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <CreateBranchModal
        key={editingBranch ? editingBranch.id : "create-admin"}
        open={modalOpen}
        initialBranch={editingBranch}
        onClose={() => {
          setModalOpen(false);
          setEditingBranch(null);
        }}
        onSaved={(saved, mode) => {
          setBanner(
            mode === "edit"
              ? `Updated credentials for "${saved.adminName}" (${saved.code}).`
              : `Created branch "${saved.name}" with Branch Admin "${saved.adminName}".`
          );
          void loadBranches();
        }}
      />
    </div>
  );
}
