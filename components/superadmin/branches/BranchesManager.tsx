"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type {
  BranchDTO,
  BranchesResponseDTO,
  BranchesSummaryDTO,
  BranchStatus,
} from "@/lib/branch-types";
import { formatINR, formatMargin } from "@/lib/formatters";
import { EyeIcon, EyeOffIcon } from "../auth/AuthIcons";
import {
  ArrowRightIcon,
  BuildingIcon,
  CoinsIcon,
  PlusIcon,
  UsersIcon,
} from "../panel/PanelIcons";
import { CreateBranchModal } from "./CreateBranchModal";

const STATUS_BADGE: Record<BranchStatus, string> = {
  Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Growing: "bg-lime-50 text-lime-800 border-lime-200",
  Inactive: "bg-slate-100 text-slate-600 border-slate-200",
};

const EMPTY_SUMMARY: BranchesSummaryDTO = {
  totalBranches: 0,
  activeBranches: 0,
  assignedAdmins: 0,
  totalAgents: 0,
  totalRevenue: 0,
  totalCost: 0,
  netPnl: 0,
  margin: 0,
};

/** Full branch management table connected to MongoDB GET/POST/PATCH/DELETE APIs. */
export function BranchesManager() {
  const searchParams = useSearchParams();
  const [branches, setBranches] = useState<BranchDTO[]>([]);
  const [summary, setSummary] = useState<BranchesSummaryDTO>(EMPTY_SUMMARY);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | BranchStatus>("All");
  const [sortMode, setSortMode] = useState<"revenue" | "recent">("recent");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(
    () => searchParams.get("create") === "1"
  );
  const [editingBranch, setEditingBranch] = useState<BranchDTO | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyPassword = async (id: string, pwd: string) => {
    if (!pwd) return;
    try {
      await navigator.clipboard.writeText(pwd);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const loadBranches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "All") params.set("status", statusFilter);
      params.set("sort", sortMode);

      const response = await fetch(`/api/superadmin/branches?${params.toString()}`, {
        cache: "no-store",
      });

      const data = (await response.json()) as Partial<BranchesResponseDTO> & {
        error?: string;
      };

      if (!response.ok || !data.branches || !data.summary) {
        setError(data.error || "Failed to fetch branches.");
        return;
      }

      setBranches(data.branches);
      setSummary(data.summary);
    } catch {
      setError("Network error while fetching branches from MongoDB.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sortMode]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadBranches();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [loadBranches]);

  const handleBranchSaved = (saved: BranchDTO, mode: "create" | "edit") => {
    setBanner(
      mode === "edit"
        ? `Branch "${saved.name}" (${saved.code}) updated in MongoDB.`
        : `Branch "${saved.name}" (${saved.code}) saved to MongoDB.`
    );
    void loadBranches();
  };

  const openCreateModal = () => {
    setEditingBranch(null);
    setCreateOpen(true);
  };

  const openEditModal = (branch: BranchDTO) => {
    setEditingBranch(branch);
    setCreateOpen(true);
  };

  const handleStatusChange = async (id: string, nextStatus: BranchStatus) => {
    setBusyId(id);
    setError(null);
    try {
      const response = await fetch(`/api/superadmin/branches/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error || "Unable to update branch status.");
        return;
      }

      await loadBranches();
    } catch {
      setError("Network error while updating branch.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (branch: BranchDTO) => {
    setBusyId(branch.id);
    setError(null);
    setBanner(null);
    try {
      const response = await fetch(`/api/superadmin/branches/${branch.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error || "Unable to delete branch.");
        return;
      }
      setBanner(`Deleted branch "${branch.name}".`);
      await loadBranches();
    } catch {
      setError("Network error while deleting branch.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Branches
          </h2>
          <p className="text-xs text-slate-500">
            Create, search, and monitor branches persisted in MongoDB.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/superadmin/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <span>Dashboard</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0A8A2A] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#086E21] cursor-pointer"
          >
            <PlusIcon className="h-4 w-4" />
            <span>Create Branch</span>
          </button>
        </div>
      </div>

      {/* Live MongoDB Summary Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-[#F0FDF4] to-[#E2F8E9] p-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#0A8A2A] shadow-2xs">
              <BuildingIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Total Branches</p>
              <p className="text-xl font-extrabold text-slate-900">
                {loading ? "—" : summary.totalBranches}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF2] text-[#0A8A2A]">
              <BuildingIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Active Branches</p>
              <p className="text-xl font-extrabold text-slate-900">
                {loading ? "—" : summary.activeBranches}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF2] text-[#0A8A2A]">
              <UsersIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Total Agents</p>
              <p className="text-xl font-extrabold text-slate-900">
                {loading ? "—" : summary.totalAgents}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF2] text-[#0A8A2A]">
              <CoinsIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Net PnL</p>
              <p className="text-xl font-extrabold text-[#0A8A2A]">
                {loading ? "—" : formatINR(summary.netPnl)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {banner && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800"
        >
          {banner}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {/* Filters & Table */}
      <section
        id="performance"
        className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search branch name, code, city, or admin..."
              className="h-9 w-full max-w-xs rounded-lg border border-slate-200 bg-slate-50/70 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />

            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {(["All", "Active", "Growing", "Inactive"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    statusFilter === st
                      ? "bg-white text-emerald-700 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Sort branches"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as "revenue" | "recent")}
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-emerald-600 focus:outline-none"
            >
              <option value="recent">Newest First</option>
              <option value="revenue">Highest Revenue</option>
            </select>

            <button
              type="button"
              onClick={() => void loadBranches()}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-500">
                <th className="pb-3 pr-3 font-semibold">#</th>
                <th className="pb-3 pr-3 font-semibold">Branch</th>
                <th className="pb-3 pr-3 font-semibold">Location</th>
                <th className="pb-3 pr-3 font-semibold">Branch Admin</th>
                <th className="pb-3 pr-3 font-semibold">Agents</th>
                <th className="pb-3 pr-3 font-semibold">Revenue</th>
                <th className="pb-3 pr-3 font-semibold">PnL</th>
                <th className="pb-3 pr-3 font-semibold">Margin</th>
                <th className="pb-3 pr-3 font-semibold">Status</th>
                <th className="pb-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={10} className="py-3">
                      <div className="h-5 w-full animate-pulse rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : branches.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-sm text-slate-500">
                    No branches matched your filter. Click{" "}
                    <button
                      type="button"
                      onClick={openCreateModal}
                      className="font-semibold text-[#0A8A2A] hover:underline cursor-pointer"
                    >
                      + Create Branch
                    </button>{" "}
                    to add one.
                  </td>
                </tr>
              ) : (
                branches.map((branch, index) => (
                  <tr key={branch.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 text-xs text-slate-500">
                      {index + 1}
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">
                        {branch.name}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">
                        {branch.code}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-xs text-slate-600 whitespace-nowrap">
                      {branch.city}, {branch.state}
                    </td>
                    <td className="py-3 pr-3 text-xs font-medium text-slate-700 whitespace-nowrap">
                      <div className="font-semibold text-slate-800">
                        {branch.adminName}
                      </div>
                      {branch.adminEmail && (
                        <div className="text-[11px] text-slate-500">
                          {branch.adminEmail}
                        </div>
                      )}
                      {branch.adminOriginalPassword ? (
                        <div className="mt-1 inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px]">
                          <span className="font-mono text-slate-700">
                            {revealedIds[branch.id]
                              ? branch.adminOriginalPassword
                              : "••••••••"}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleReveal(branch.id)}
                            aria-label={
                              revealedIds[branch.id]
                                ? "Hide branch admin password"
                                : "Show branch admin password"
                            }
                            className="text-slate-500 hover:text-emerald-700 cursor-pointer"
                          >
                            {revealedIds[branch.id] ? (
                              <EyeOffIcon className="h-3.5 w-3.5" />
                            ) : (
                              <EyeIcon className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopyPassword(
                                branch.id,
                                branch.adminOriginalPassword ?? ""
                              )
                            }
                            className="text-[10px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                          >
                            {copiedId === branch.id ? "Copied" : "Copy"}
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10.5px] text-slate-400">
                          No password set
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-3 text-xs font-semibold text-slate-700">
                      {branch.agentsCount}
                    </td>
                    <td className="py-3 pr-3 text-xs font-semibold text-slate-800 whitespace-nowrap">
                      {formatINR(branch.revenue)}
                    </td>
                    <td className="py-3 pr-3 text-xs font-bold text-[#0A8A2A] whitespace-nowrap">
                      {formatINR(branch.pnl)}
                    </td>
                    <td className="py-3 pr-3 text-xs font-semibold text-slate-700">
                      {formatMargin(branch.margin)}
                    </td>
                    <td className="py-3 pr-3">
                      <select
                        aria-label={`Status for ${branch.name}`}
                        disabled={busyId === branch.id}
                        value={branch.status}
                        onChange={(e) =>
                          void handleStatusChange(
                            branch.id,
                            e.target.value as BranchStatus
                          )
                        }
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold focus:outline-none cursor-pointer ${
                          STATUS_BADGE[branch.status]
                        }`}
                      >
                        <option value="Active">Active</option>
                        <option value="Growing">Growing</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === branch.id}
                          onClick={() => openEditModal(branch)}
                          className="rounded-md border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-600 hover:text-white disabled:opacity-50 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={busyId === branch.id}
                          onClick={() => void handleDelete(branch)}
                          className="rounded-md border border-red-200 bg-red-50/60 px-2.5 py-1 text-xs font-semibold text-red-600 transition-colors hover:bg-red-600 hover:text-white disabled:opacity-50 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <CreateBranchModal
        key={editingBranch ? editingBranch.id : "create"}
        open={createOpen}
        initialBranch={editingBranch}
        onClose={() => {
          setCreateOpen(false);
          setEditingBranch(null);
        }}
        onSaved={handleBranchSaved}
      />
    </div>
  );
}
