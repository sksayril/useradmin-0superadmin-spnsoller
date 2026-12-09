"use client";

import React, { useState } from "react";
import type { CoordinatorDTO } from "@/lib/branchadmin-types";
import { CloseIcon } from "@/components/superadmin/panel/PanelIcons";

interface AgentKycReviewModalProps {
  coordinator: CoordinatorDTO | null;
  onClose: () => void;
  onDecision: (input: {
    id: string;
    decision: "approve" | "reject";
    rejectionReason?: string;
    monthlyTarget: number;
    baseSalary: number;
    commissionPercent: number;
    issueJoiningLetter: boolean;
  }) => Promise<void>;
}

function DocPreviewCard({
  label,
  url,
}: {
  label: string;
  url?: string;
}) {
  if (!url) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-center text-[11px] text-slate-400">
        {label}: Not uploaded
      </div>
    );
  }
  const isPdf = url.toLowerCase().includes(".pdf");
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-2.5 space-y-2">
      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-700">
        <span>{label}</span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-700 hover:underline"
        >
          Open Full ↗
        </a>
      </div>
      {isPdf ? (
        <div className="flex h-28 items-center justify-center rounded-lg bg-emerald-50 text-xs font-bold text-[#0A8A2A]">
          PDF Document (Click Open Full)
        </div>
      ) : (
        <img
          src={url}
          alt={label}
          className="h-28 w-full rounded-lg border border-slate-100 object-cover bg-slate-50"
        />
      )}
    </div>
  );
}

/** Shared KYC (PAN, Aadhaar, Photo) + Bank Verification & Approval Modal. */
export function AgentKycReviewModal({
  coordinator,
  onClose,
  onDecision,
}: AgentKycReviewModalProps) {
  const [monthlyTarget, setMonthlyTarget] = useState(
    String(coordinator?.monthlyTarget ?? 250000)
  );
  const [baseSalary, setBaseSalary] = useState(
    String(coordinator?.baseSalary ?? 18000)
  );
  const [commissionPercent, setCommissionPercent] = useState(
    String(coordinator?.commissionPercent ?? 3.5)
  );
  const [issueJoiningLetter, setIssueJoiningLetter] = useState(true);
  const [rejectionReason, setRejectionReason] = useState(
    coordinator?.rejectionReason || ""
  );
  const [busy, setBusy] = useState(false);

  if (!coordinator) return null;

  const isPending = coordinator.approvalStatus === "Pending";

  const submitDecision = async (decision: "approve" | "reject") => {
    setBusy(true);
    try {
      await onDecision({
        id: coordinator.id,
        decision,
        rejectionReason: rejectionReason.trim(),
        monthlyTarget: Math.max(0, Number(monthlyTarget) || 0),
        baseSalary: Math.max(0, Number(baseSalary) || 0),
        commissionPercent: Math.max(0, Number(commissionPercent) || 0),
        issueJoiningLetter,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kyc-review-title"
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3
                id="kyc-review-title"
                className="text-lg font-extrabold text-slate-900"
              >
                Agent KYC &amp; Bank Verification
              </h3>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  coordinator.approvalStatus === "Approved"
                    ? "bg-emerald-50 text-emerald-700"
                    : coordinator.approvalStatus === "Rejected"
                    ? "bg-red-50 text-red-700"
                    : "bg-amber-50 text-amber-800"
                }`}
              >
                {coordinator.approvalStatus || "Approved"}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {coordinator.fullName} ({coordinator.employeeCode}) · Requested Branch:{" "}
              <strong className="text-slate-800">
                {coordinator.branchName} ({coordinator.branchCode})
              </strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Applicant Contact & Identity Numbers */}
        <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs sm:grid-cols-3">
          <div>
            <p className="text-slate-400 font-semibold uppercase text-[10px]">
              Email &amp; Phone
            </p>
            <p className="font-bold text-slate-900">{coordinator.email || "—"}</p>
            <p className="text-slate-600">{coordinator.phone || "—"}</p>
          </div>
          <div>
            <p className="text-slate-400 font-semibold uppercase text-[10px]">
              PAN Card Number
            </p>
            <p className="font-mono text-sm font-extrabold text-slate-900">
              {coordinator.panNumber || "Not provided"}
            </p>
          </div>
          <div>
            <p className="text-slate-400 font-semibold uppercase text-[10px]">
              Aadhaar Number
            </p>
            <p className="font-mono text-sm font-extrabold text-slate-900">
              {coordinator.aadhaarNumber || "Not provided"}
            </p>
          </div>
        </div>

        {/* S3 KYC Document Previews */}
        <div>
          <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            Uploaded KYC Documents (AWS S3)
          </h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <DocPreviewCard label="PAN Card" url={coordinator.panCardUrl} />
            <DocPreviewCard
              label="Aadhaar Front"
              url={coordinator.aadhaarFrontUrl}
            />
            <DocPreviewCard
              label="Aadhaar Back"
              url={coordinator.aadhaarBackUrl}
            />
            <DocPreviewCard
              label="Passport Photo"
              url={coordinator.profilePhotoUrl}
            />
          </div>
        </div>

        {/* Bank Account Details */}
        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
            Bank Account Details for Payouts
          </h4>
          <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-[10px] font-semibold text-slate-500">
                Account Holder
              </p>
              <p className="font-bold text-slate-900">
                {coordinator.bankAccountHolder || "—"}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold text-slate-500">
                Bank Name
              </p>
              <p className="font-bold text-slate-900">
                {coordinator.bankName || "—"}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold text-slate-500">
                Account Number
              </p>
              <p className="font-mono font-extrabold text-slate-900">
                {coordinator.bankAccountNumber || "—"}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold text-slate-500">
                IFSC Code
              </p>
              <p className="font-mono font-extrabold text-[#0A8A2A]">
                {coordinator.bankIfscCode || "—"}
              </p>
            </div>
          </div>

          {coordinator.cancelledChequeUrl && (
            <div className="mt-3 max-w-xs">
              <DocPreviewCard
                label="Cancelled Cheque / Passbook"
                url={coordinator.cancelledChequeUrl}
              />
            </div>
          )}
        </div>

        {/* Onboarding & Approval Controls */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <h4 className="text-xs font-bold text-slate-900">
            {isPending
              ? "Approve & Assign Branch Terms"
              : "Update Terms or Change Approval Status"}
          </h4>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Monthly Target (₹)
              </label>
              <input
                type="number"
                min={0}
                value={monthlyTarget}
                onChange={(e) => setMonthlyTarget(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-xs font-semibold focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Base Salary (₹)
              </label>
              <input
                type="number"
                min={0}
                value={baseSalary}
                onChange={(e) => setBaseSalary(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-xs font-semibold focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Commission (%)
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                value={commissionPercent}
                onChange={(e) => setCommissionPercent(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-xs font-semibold focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-emerald-900 cursor-pointer">
            <input
              type="checkbox"
              checked={issueJoiningLetter}
              onChange={(e) => setIssueJoiningLetter(e.target.checked)}
              className="h-4 w-4 rounded border-emerald-300 text-[#0A8A2A]"
            />
            <span>Issue Official SPN Joining Letter immediately on approval</span>
          </label>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Rejection Reason (if rejecting)
            </label>
            <input
              type="text"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Blurry PAN image or invalid IFSC code"
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-xs focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void submitDecision("reject")}
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-600 hover:text-white disabled:opacity-60 cursor-pointer"
            >
              {busy ? "Processing..." : "Reject Application"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void submitDecision("approve")}
              className="rounded-lg bg-[#0A8A2A] px-5 py-2 text-xs font-bold text-white hover:bg-[#086E21] disabled:opacity-60 cursor-pointer"
            >
              {busy
                ? "Approving..."
                : `Approve for ${coordinator.branchCode}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
