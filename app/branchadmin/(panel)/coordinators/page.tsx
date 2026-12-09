"use client";

import React, { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { JoiningLetterModal } from "@/components/branchadmin/JoiningLetterModal";
import { AgentKycReviewModal } from "@/components/shared/AgentKycReviewModal";
import { EyeIcon, EyeOffIcon } from "@/components/superadmin/auth/AuthIcons";
import {
  getBranchAdminClientSession,
  getDefaultBranchAdminClientSession,
  subscribeBranchAdminClientSession,
} from "@/lib/branchadmin-client-auth";
import type { CoordinatorDTO } from "@/lib/branchadmin-types";
import { formatINR } from "@/lib/formatters";
import {
  CloseIcon,
  FileTextIcon,
  PlusIcon,
  UsersIcon,
} from "@/components/superadmin/panel/PanelIcons";

export default function BranchCoordinatorsPage() {
  const router = useRouter();
  const session = useSyncExternalStore(
    subscribeBranchAdminClientSession,
    getBranchAdminClientSession,
    getDefaultBranchAdminClientSession
  );

  const [coordinators, setCoordinators] = useState<CoordinatorDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [letterFilter, setLetterFilter] = useState<"All" | "Issued" | "Not Issued">("All");
  const [approvalFilter, setApprovalFilter] = useState<"All" | "Pending" | "Approved" | "Rejected">("All");
  const [banner, setBanner] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [letterCoordinator, setLetterCoordinator] = useState<CoordinatorDTO | null>(
    null
  );
  const [kycCoordinator, setKycCoordinator] = useState<CoordinatorDTO | null>(
    null
  );

  // Add Coordinator form state
  const [fullName, setFullName] = useState("");
  const [designation, setDesignation] = useState("Solar Field Coordinator");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showModalPwd, setShowModalPwd] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [city, setCity] = useState("");
  const [monthlyTarget, setMonthlyTarget] = useState("250000");
  const [baseSalary, setBaseSalary] = useState("18000");
  const [commissionPercent, setCommissionPercent] = useState("3.5");
  const [joiningDate, setJoiningDate] = useState("");
  const [issueImmediately, setIssueImmediately] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadCoordinators = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/branchadmin/coordinators", {
        cache: "no-store",
      });
      if (res.status === 401) {
        router.replace("/branchadmin/login");
        return;
      }
      const data = (await res.json()) as {
        coordinators?: CoordinatorDTO[];
        error?: string;
      };
      if (!res.ok || !data.coordinators) {
        setError(data.error || "Unable to fetch coordinators.");
        return;
      }
      setCoordinators(data.coordinators);
    } catch {
      setError("Network error while loading coordinators.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCoordinators();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadCoordinators]);

  const handleCreateCoordinator = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (fullName.trim().length < 2) {
      setError("Coordinator full name must be at least 2 characters.");
      return;
    }

    if (fullName.trim().length < 2) {
      setError("Coordinator full name must be at least 2 characters.");
      return;
    }
    const cleanPwd = password.trim();
    if (!cleanPwd || cleanPwd.length < 4) {
      setError("Please set an Agent login password (min 4 chars) or click Auto-Generate.");
      return;
    }
    if (!email.trim() && !phone.trim()) {
      setError("Please enter an email or phone number for Agent login.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/branchadmin/coordinators", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          designation: designation.trim() || "Solar Field Coordinator",
          phone: phone.trim(),
          email: email.trim(),
          password: cleanPwd,
          city: city.trim(),
          monthlyTarget: Math.max(0, Number(monthlyTarget) || 0),
          baseSalary: Math.max(0, Number(baseSalary) || 0),
          commissionPercent: Math.max(0, Number(commissionPercent) || 0),
          joiningDate,
          issueJoiningLetter: issueImmediately,
        }),
      });

      const data = (await res.json()) as {
        coordinator?: CoordinatorDTO;
        error?: string;
      };
      if (!res.ok || !data.coordinator) {
        setError(data.error || "Unable to create coordinator.");
        return;
      }

      setAddOpen(false);
      setFullName("");
      setPhone("");
      setEmail("");
      setPassword("");
      setShowModalPwd(false);
      setCity("");
      setBanner(
        issueImmediately
          ? `Added "${data.coordinator.fullName}" and issued Joining Letter (${data.coordinator.joiningLetterNumber}).`
          : `Added coordinator "${data.coordinator.fullName}". You can assign their Joining Letter anytime.`
      );
      await loadCoordinators();
      if (issueImmediately) {
        setLetterCoordinator(data.coordinator);
      }
    } catch {
      setError("Network error while adding coordinator.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (coord: CoordinatorDTO) => {
    setError(null);
    try {
      const res = await fetch(`/api/branchadmin/coordinators/${coord.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "Unable to remove coordinator.");
        return;
      }
      setBanner(`Removed coordinator "${coord.fullName}".`);
      await loadCoordinators();
    } catch {
      setError("Network error while deleting coordinator.");
    }
  };

  const handleKycDecision = async (input: {
    id: string;
    decision: "approve" | "reject";
    rejectionReason?: string;
    monthlyTarget: number;
    baseSalary: number;
    commissionPercent: number;
    issueJoiningLetter: boolean;
  }) => {
    setError(null);
    const res = await fetch(`/api/branchadmin/coordinators/${input.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = (await res.json()) as {
      coordinator?: CoordinatorDTO;
      error?: string;
    };
    if (!res.ok || !data.coordinator) {
      setError(data.error || "Unable to update coordinator request.");
      return;
    }

    setKycCoordinator(null);
    setBanner(
      input.decision === "approve"
        ? `Approved ${data.coordinator.fullName} (${data.coordinator.employeeCode}) for this branch!`
        : `Rejected signup request for ${data.coordinator.fullName}.`
    );
    await loadCoordinators();
  };

  const pendingRequestsCount = coordinators.filter(
    (c) => c.approvalStatus === "Pending"
  ).length;

  const filtered = coordinators.filter((c) => {
    const matchApproval =
      approvalFilter === "All" ||
      (c.approvalStatus || "Approved") === approvalFilter;
    if (!matchApproval) return false;
    const matchLetter =
      letterFilter === "All" || c.joiningLetterStatus === letterFilter;
    if (!matchLetter) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      c.fullName.toLowerCase().includes(q) ||
      c.employeeCode.toLowerCase().includes(q) ||
      c.designation.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q)
    );
  });

  const issuedCount = coordinators.filter(
    (c) => c.joiningLetterStatus === "Issued"
  ).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Branch Coordinators (Agents) &amp; Joining Letters
          </h2>
          <p className="text-xs text-slate-500">
            Add branch field coordinators / agents, assign targets, and issue official SPN Joining Letters.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/agent/login"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-[#0A8A2A] hover:bg-emerald-100"
          >
            <span>Open /agent Login</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setJoiningDate((prev) => prev || new Date().toISOString().slice(0, 10));
              setAddOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0A8A2A] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#086E21] cursor-pointer"
          >
            <PlusIcon className="h-4 w-4" />
            <span>Add Coordinator / Agent</span>
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <p className="text-xs text-slate-500">Total Coordinators</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {coordinators.length}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-[#ECFDF3] p-4 shadow-2xs">
          <p className="text-xs font-semibold text-emerald-800">
            Joining Letters Issued
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#0A8A2A]">
            {issuedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 shadow-2xs">
          <p className="text-xs font-semibold text-amber-900">
            Pending Joining Letters
          </p>
          <p className="mt-1 text-2xl font-extrabold text-amber-700">
            {Math.max(0, coordinators.length - issuedCount)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setApprovalFilter("Pending")}
          className="rounded-2xl border border-amber-300 bg-white p-4 text-left shadow-2xs transition-colors hover:bg-amber-50/60 cursor-pointer"
        >
          <p className="text-xs font-semibold text-amber-800">
            Pending KYC Signup Requests
          </p>
          <p className="mt-1 text-2xl font-extrabold text-amber-700">
            {pendingRequestsCount}
          </p>
        </button>
      </div>

      {pendingRequestsCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs">
          <div>
            <span className="font-extrabold text-amber-900">
              {pendingRequestsCount} Agent Signup Request
              {pendingRequestsCount > 1 ? "s" : ""} Pending Approval
            </span>
            <p className="mt-0.5 text-amber-800/90">
              Self-registered agents submitted PAN, Aadhaar &amp; Bank details for your branch. Review KYC to approve onboarding.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setApprovalFilter("Pending")}
            className="rounded-lg bg-amber-600 px-3.5 py-1.5 font-bold text-white hover:bg-amber-700 cursor-pointer"
          >
            Show Pending Requests ({pendingRequestsCount})
          </button>
        </div>
      )}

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

      {/* Filter & Directory Table */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search coordinator name, code, role, or phone..."
            className="h-9 w-full max-w-xs rounded-lg border border-slate-200 bg-slate-50/70 px-3 text-xs text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
          />

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {(["All", "Pending", "Approved", "Rejected"] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setApprovalFilter(st)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                      approvalFilter === st
                        ? "bg-white text-[#0A8A2A] shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {st === "Pending"
                      ? `Requests (${pendingRequestsCount})`
                      : st === "All"
                      ? "All Status"
                      : st}
                  </button>
                )
              )}
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {(["All", "Issued", "Not Issued"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setLetterFilter(status)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    letterFilter === status
                      ? "bg-white text-emerald-700 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {status === "All"
                    ? "All Letters"
                    : status === "Issued"
                    ? "Letter Issued"
                    : "Pending"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-500">
                <th className="pb-3 pr-3 font-semibold">Coordinator / Agent</th>
                <th className="pb-3 pr-3 font-semibold">Login Credentials</th>
                <th className="pb-3 pr-3 font-semibold">Salary &amp; Comm.</th>
                <th className="pb-3 pr-3 font-semibold">Monthly Target</th>
                <th className="pb-3 pr-3 font-semibold">Joining Letter</th>
                <th className="pb-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-slate-500">
                    Loading branch coordinators...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
                    No coordinators matched. Click &quot;Add Coordinator / Agent&quot; to onboard one.
                  </td>
                </tr>
              ) : (
                filtered.map((coord) => {
                  const pct =
                    coord.monthlyTarget > 0
                      ? Math.min(
                        100,
                        Math.round((coord.achievedAmount / coord.monthlyTarget) * 100)
                      )
                      : 0;
                  return (
                    <tr key={coord.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#0A8A2A]">
                            <UsersIcon className="h-4 w-4" />
                          </span>
                          <div>
                            <div className="font-bold text-slate-900">
                              {coord.fullName}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              <span className="font-mono text-slate-600">
                                {coord.employeeCode}
                              </span>{" "}
                              · {coord.designation}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-3 text-xs text-slate-600 whitespace-nowrap">
                        <div>{coord.email || coord.phone || coord.employeeCode}</div>
                        {coord.phone && coord.email && (
                          <div className="text-[11px] text-slate-400">
                            {coord.phone}
                          </div>
                        )}
                        {coord.originalPassword ? (
                          <div className="mt-1 inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px]">
                            <span className="font-mono text-slate-700">
                              {revealedIds[coord.id]
                                ? coord.originalPassword
                                : "••••••••"}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedIds((prev) => ({
                                  ...prev,
                                  [coord.id]: !prev[coord.id],
                                }))
                              }
                              aria-label="Toggle coordinator password"
                              className="text-slate-500 hover:text-emerald-700 cursor-pointer"
                            >
                              {revealedIds[coord.id] ? (
                                <EyeOffIcon className="h-3.5 w-3.5" />
                              ) : (
                                <EyeIcon className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (!coord.originalPassword) return;
                                void navigator.clipboard.writeText(
                                  coord.originalPassword
                                );
                                setCopiedId(coord.id);
                                window.setTimeout(
                                  () =>
                                    setCopiedId((cur) =>
                                      cur === coord.id ? null : cur
                                    ),
                                  1800
                                );
                              }}
                              className="text-[10px] font-bold text-emerald-700 hover:underline cursor-pointer"
                            >
                              {copiedId === coord.id ? "Copied" : "Copy"}
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10.5px] text-slate-400">
                            No password set
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-3 text-xs whitespace-nowrap">
                        <div className="font-semibold text-slate-800">
                          {formatINR(coord.baseSalary)} / mo
                        </div>
                        <div className="text-[11px] text-emerald-700">
                          + {coord.commissionPercent}% comm.
                        </div>
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <div className="text-xs font-semibold text-slate-800">
                          {formatINR(coord.achievedAmount)} /{" "}
                          {formatINR(coord.monthlyTarget)}
                        </div>
                        <div className="mt-1 h-1.5 w-28 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#0A8A2A]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {coord.approvalStatus === "Pending" && (
                            <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                              Signup Request
                            </span>
                          )}
                          {coord.approvalStatus === "Rejected" && (
                            <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                              Rejected
                            </span>
                          )}
                          {coord.joiningLetterStatus === "Issued" ? (
                            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                              Issued
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                              Pending Letter
                            </span>
                          )}
                        </div>
                        {coord.joiningLetterStatus === "Issued" && (
                          <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                            {coord.joiningLetterNumber}
                          </div>
                        )}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {(coord.onboardingType === "SelfSignup" ||
                            Boolean(coord.panNumber) ||
                            coord.approvalStatus === "Pending") && (
                            <button
                              type="button"
                              onClick={() => setKycCoordinator(coord)}
                              className={`rounded-md border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                                coord.approvalStatus === "Pending"
                                  ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-600 hover:text-white"
                                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                              }`}
                            >
                              {coord.approvalStatus === "Pending"
                                ? "Review KYC & Approve"
                                : "View KYC"}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setLetterCoordinator(coord)}
                            className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-[#0A8A2A] hover:bg-[#0A8A2A] hover:text-white cursor-pointer"
                          >
                            <FileTextIcon className="h-3.5 w-3.5" />
                            <span>
                              {coord.joiningLetterStatus === "Issued"
                                ? "View / Print Letter"
                                : "Assign Joining Letter"}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(coord)}
                            className="rounded-md border border-red-200 bg-red-50/70 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-600 hover:text-white cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add Coordinator Modal */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Add Branch Coordinator / Agent
                </h3>
                <p className="text-xs text-slate-500">
                  Onboard a field coordinator &amp; optionally issue their Joining Letter.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCoordinator} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Soumya Das"
                    className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Role / Designation
                  </label>
                  <select
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-emerald-600 focus:outline-none"
                  >
                    <option value="Solar Field Coordinator">
                      Solar Field Coordinator
                    </option>
                    <option value="Senior Solar Coordinator">
                      Senior Solar Coordinator
                    </option>
                    <option value="Site Survey Agent">Site Survey Agent</option>
                    <option value="Team Coordinator">Team Coordinator</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/45 p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-900">
                    Agent App Login Credentials (/agent/login)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const prefix =
                        fullName.trim().replace(/[^a-zA-Z]/g, "").slice(0, 3) ||
                        "Ag";
                      const cap =
                        prefix.charAt(0).toUpperCase() +
                        prefix.slice(1).toLowerCase();
                      setPassword(`${cap}@${Math.floor(1000 + Math.random() * 9000)}`);
                      setShowModalPwd(true);
                    }}
                    className="rounded-md border border-emerald-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                  >
                    Auto-Generate
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98300 00000"
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Login Email *
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="agent@spnsolar.com"
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Agent Login Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showModalPwd ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password (min 4 chars)"
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-3 pr-10 text-sm focus:border-emerald-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowModalPwd((prev) => !prev)}
                      aria-label={showModalPwd ? "Hide password" : "Show password"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showModalPwd ? (
                        <EyeOffIcon className="h-4 w-4" />
                      ) : (
                        <EyeIcon className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Territory / City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={session.city}
                    className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Joining Date
                  </label>
                  <input
                    type="date"
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Base Salary (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={baseSalary}
                    onChange={(e) => setBaseSalary(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Commission (%)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    value={commissionPercent}
                    onChange={(e) => setCommissionPercent(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Target (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={monthlyTarget}
                    onChange={(e) => setMonthlyTarget(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-2.5 text-xs font-semibold text-emerald-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={issueImmediately}
                  onChange={(e) => setIssueImmediately(e.target.checked)}
                  className="h-4 w-4 rounded border-emerald-300 text-[#0A8A2A]"
                />
                <span>Generate &amp; Assign Official Joining Letter right away</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-[#0A8A2A] px-4 py-2 text-xs font-bold text-white hover:bg-[#086E21] cursor-pointer"
                >
                  {submitting ? "Saving..." : "Save Coordinator"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Joining Letter Modal */}
      <JoiningLetterModal
        key={letterCoordinator?.id ?? "closed"}
        coordinator={letterCoordinator}
        branchAdminName={session.adminName}
        onClose={() => setLetterCoordinator(null)}
        onIssued={(updated) => {
          setCoordinators((prev) =>
            prev.map((c) => (c.id === updated.id ? updated : c))
          );
          setLetterCoordinator(updated);
          setBanner(
            `Joining Letter (${updated.joiningLetterNumber}) assigned to ${updated.fullName}.`
          );
        }}
      />

      {/* Agent KYC & Bank Review Modal */}
      <AgentKycReviewModal
        key={kycCoordinator?.id ?? "kyc-closed"}
        coordinator={kycCoordinator}
        onClose={() => setKycCoordinator(null)}
        onDecision={handleKycDecision}
      />
    </div>
  );
}
