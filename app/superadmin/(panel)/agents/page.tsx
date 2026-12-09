"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { BranchDTO, BranchesResponseDTO } from "@/lib/branch-types";
import type { CoordinatorDTO } from "@/lib/branchadmin-types";
import { formatINR } from "@/lib/formatters";
import { AgentKycReviewModal } from "@/components/shared/AgentKycReviewModal";
import { EyeIcon, EyeOffIcon } from "@/components/superadmin/auth/AuthIcons";
import { ArrowRightIcon, UsersIcon } from "@/components/superadmin/panel/PanelIcons";

export default function AgentsPage() {
  const [branches, setBranches] = useState<BranchDTO[]>([]);
  const [requests, setRequests] = useState<CoordinatorDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<
    "All" | "Pending" | "Active" | "Deactivate" | "Rejected"
  >("Pending");
  const [branchFilter, setBranchFilter] = useState<string>("All");
  const [reviewItem, setReviewItem] = useState<CoordinatorDTO | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [branchRes, reqRes] = await Promise.all([
        fetch("/api/superadmin/branches?sort=revenue", { cache: "no-store" }),
        fetch("/api/superadmin/agent-requests", { cache: "no-store" }),
      ]);
      const branchData = (await branchRes.json()) as Partial<BranchesResponseDTO>;
      const reqData = (await reqRes.json()) as {
        requests?: CoordinatorDTO[];
        error?: string;
      };

      if (branchRes.ok && branchData.branches) {
        setBranches(branchData.branches);
      }
      if (reqRes.ok && reqData.requests) {
        setRequests(reqData.requests);
      }
    } catch {
      setError("Network error while loading agent data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadData();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const handleDecision = async (input: {
    id: string;
    decision: "approve" | "reject";
    rejectionReason?: string;
    monthlyTarget: number;
    baseSalary: number;
    commissionPercent: number;
    issueJoiningLetter: boolean;
  }) => {
    setError(null);
    const res = await fetch("/api/superadmin/agent-requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = (await res.json()) as {
      request?: CoordinatorDTO;
      error?: string;
    };
    if (!res.ok || !data.request) {
      setError(data.error || "Unable to update application.");
      return;
    }

    setBanner(
      input.decision === "approve"
        ? `Approved ${data.request.fullName} under ${data.request.branchName} (${data.request.employeeCode}).`
        : `Rejected application for ${data.request.fullName}.`
    );
    setReviewItem(null);
    await loadData();
  };

  const pendingCount = requests.filter(
    (r) => r.approvalStatus === "Pending"
  ).length;

  const filteredRequests = requests.filter((r) => {
    const statusMatch =
      statusFilter === "All"
        ? true
        : statusFilter === "Active"
        ? (r.approvalStatus || "Approved") === "Approved" &&
          r.status !== "Inactive"
        : statusFilter === "Deactivate"
        ? r.status === "Inactive"
        : (r.approvalStatus || "Approved") === statusFilter;
    const branchMatch =
      branchFilter === "All" || r.branchId === branchFilter;
    return statusMatch && branchMatch;
  });

  const branchesWithAgents = branches.filter((b) => b.agentsCount > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            My Agents &amp; Branch Signup Requests
          </h2>
          <p className="text-xs text-slate-500">
            Review Agent self-signup KYC applications (PAN, Aadhaar, Bank Details) by selected branch &amp; approve onboarding.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/agent/signup"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-[#0A8A2A] hover:bg-emerald-100"
          >
            <span>Open /agent/signup</span>
          </Link>
          <Link
            href="/superadmin/branches?create=1"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A8A2A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#086E21]"
          >
            <span>Create Branch</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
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

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {/* Agent Signup Requests & KYC Table */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              Agent KYC Applications &amp; Directory
            </h3>
            {pendingCount > 0 && (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                {pendingCount} Pending Review
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by Branch"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 focus:border-emerald-600 focus:outline-none"
            >
              <option value="All">All Branches</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {(
                ["Pending", "Active", "Deactivate", "Rejected", "All"] as const
              ).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                      statusFilter === st
                        ? "bg-white text-[#0A8A2A] shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-500">
                <th className="pb-3 pr-3 font-semibold">Applicant / Agent</th>
                <th className="pb-3 pr-3 font-semibold">Requested Branch</th>
                <th className="pb-3 pr-3 font-semibold">PAN &amp; Aadhaar</th>
                <th className="pb-3 pr-3 font-semibold">Bank Account</th>
                <th className="pb-3 pr-3 font-semibold">Password</th>
                <th className="pb-3 pr-3 font-semibold">Status</th>
                <th className="pb-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-slate-500">
                    Loading agent requests from MongoDB...
                  </td>
                </tr>
              ) : filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                    No {statusFilter === "All" ? "" : statusFilter.toLowerCase()} agent signup requests found.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <div className="font-bold text-slate-900">
                        {req.fullName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        <span className="font-mono">{req.employeeCode}</span> ·{" "}
                        {req.email || req.phone}
                      </div>
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <div className="font-semibold text-slate-800">
                        {req.branchName}
                      </div>
                      <div className="font-mono text-[11px] text-emerald-700">
                        {req.branchCode}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-xs whitespace-nowrap">
                      <div className="font-mono font-bold text-slate-800">
                        PAN: {req.panNumber || "—"}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        UID: {req.aadhaarNumber || "—"}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-xs whitespace-nowrap">
                      <div className="font-semibold text-slate-800">
                        {req.bankName || "—"}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {req.bankIfscCode || "—"}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-xs whitespace-nowrap">
                      {req.originalPassword ? (
                        <div className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px]">
                          <span className="font-mono">
                            {revealedIds[req.id]
                              ? req.originalPassword
                              : "••••••••"}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedIds((prev) => ({
                                ...prev,
                                [req.id]: !prev[req.id],
                              }))
                            }
                            aria-label="Toggle password"
                            className="text-slate-500 hover:text-emerald-700 cursor-pointer"
                          >
                            {revealedIds[req.id] ? (
                              <EyeOffIcon className="h-3.5 w-3.5" />
                            ) : (
                              <EyeIcon className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          req.approvalStatus === "Pending"
                            ? "bg-amber-50 text-amber-800"
                            : req.approvalStatus === "Rejected"
                            ? "bg-red-50 text-red-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {req.approvalStatus || "Approved"}
                      </span>
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setReviewItem(req)}
                        className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-[#0A8A2A] hover:bg-[#0A8A2A] hover:text-white cursor-pointer"
                      >
                        {req.approvalStatus === "Pending"
                          ? "Review KYC & Approve"
                          : "View KYC"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Branch Agent Summary Table */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <h3 className="mb-3 text-sm font-bold text-slate-900">
          Active Agents by Branch
        </h3>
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
              {branchesWithAgents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-xs text-slate-500">
                    No active branch agents yet.
                  </td>
                </tr>
              ) : (
                branchesWithAgents.map((branch) => (
                  <tr key={branch.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      <span className="inline-flex items-center gap-2">
                        <UsersIcon className="h-4 w-4 text-emerald-700" />
                        <span>{branch.name}</span>
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-700">
                      {branch.adminName}
                    </td>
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

      <AgentKycReviewModal
        key={reviewItem?.id ?? "closed"}
        coordinator={reviewItem}
        onClose={() => setReviewItem(null)}
        onDecision={handleDecision}
      />
    </div>
  );
}
