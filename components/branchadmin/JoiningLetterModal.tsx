"use client";

import React, { useState } from "react";
import Image from "next/image";
import type { CoordinatorDTO } from "@/lib/branchadmin-types";
import { formatINR } from "@/lib/formatters";
import { CloseIcon } from "@/components/superadmin/panel/PanelIcons";

interface JoiningLetterModalProps {
  coordinator: CoordinatorDTO | null;
  branchAdminName: string;
  onClose: () => void;
  onIssued: (updated: CoordinatorDTO) => void;
}

/**
 * Modal allowing Branch Admin to customize compensation/terms, issue & persist
 * an official SPN Services Pvt. Ltd. Joining Letter, and print/save as PDF.
 */
export function JoiningLetterModal({
  coordinator,
  branchAdminName,
  onClose,
  onIssued,
}: JoiningLetterModalProps) {
  const [joiningDate, setJoiningDate] = useState(
    coordinator?.joiningDate || ""
  );
  const [designation, setDesignation] = useState(
    coordinator?.designation || "Solar Field Coordinator"
  );
  const [baseSalary, setBaseSalary] = useState(
    String(coordinator?.baseSalary ?? 18000)
  );
  const [commissionPercent, setCommissionPercent] = useState(
    String(coordinator?.commissionPercent ?? 3.5)
  );
  const [monthlyTarget, setMonthlyTarget] = useState(
    String(coordinator?.monthlyTarget ?? 250000)
  );
  const [remarks, setRemarks] = useState(
    coordinator?.joiningLetterRemarks ||
      "Responsible for residential & commercial rooftop solar surveys, PM Surya Ghar onboarding, and branch sales growth."
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!coordinator) return null;

  const letterNumber =
    coordinator.joiningLetterNumber ||
    `SPN/JL/2026/${coordinator.employeeCode}`;
  const isAlreadyIssued = coordinator.joiningLetterStatus === "Issued";

  const handleIssue = async () => {
    setSaving(true);
    setError(null);
    setStatusMessage(null);
    try {
      const response = await fetch(
        `/api/branchadmin/coordinators/${coordinator.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            designation: designation.trim() || coordinator.designation,
            joiningDate,
            baseSalary: Math.max(0, Number(baseSalary) || 0),
            commissionPercent: Math.max(0, Number(commissionPercent) || 0),
            monthlyTarget: Math.max(0, Number(monthlyTarget) || 0),
            joiningLetterRemarks: remarks.trim(),
            issueJoiningLetter: true,
          }),
        }
      );

      const data = (await response.json()) as {
        error?: string;
        coordinator?: CoordinatorDTO;
      };

      if (!response.ok || !data.coordinator) {
        setError(data.error || "Unable to issue joining letter.");
        return;
      }

      setStatusMessage(
        `Joining Letter ${data.coordinator.joiningLetterNumber} issued and saved!`
      );
      onIssued(data.coordinator);
    } catch {
      setError("Network error while saving joining letter.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-5 backdrop-blur-xs print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="joining-letter-title"
    >
      <div className="max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl print:max-h-none print:overflow-visible print:border-0 print:shadow-none">
        {/* Top Action Bar (Hidden when Printing) */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-white/95 px-5 py-3.5 backdrop-blur-xs print:hidden">
          <div>
            <h3
              id="joining-letter-title"
              className="text-base font-bold text-slate-900"
            >
              Coordinator Appointment &amp; Joining Letter
            </h3>
            <p className="text-xs text-slate-500">
              {coordinator.fullName} ({coordinator.employeeCode}) ·{" "}
              {coordinator.branchName}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Print / Save PDF
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleIssue()}
              className="rounded-lg bg-[#0A8A2A] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#086E21] disabled:opacity-60 cursor-pointer"
            >
              {saving
                ? "Saving..."
                : isAlreadyIssued
                ? "Update & Re-Issue Letter"
                : "Assign & Issue Joining Letter"}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close joining letter"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Editable Assignment Controls (Hidden when Printing) */}
        <div className="border-b border-slate-100 bg-emerald-50/45 px-5 py-4 print:hidden">
          {error && (
            <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}
          {statusMessage && (
            <div className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
              {statusMessage}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Designation
              </label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Joining Date
              </label>
              <input
                type="date"
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Monthly Stipend / Salary (₹)
              </label>
              <input
                type="number"
                min={0}
                value={baseSalary}
                onChange={(e) => setBaseSalary(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Sales Commission (%)
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                value={commissionPercent}
                onChange={(e) => setCommissionPercent(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Monthly Target (₹)
              </label>
              <input
                type="number"
                min={0}
                value={monthlyTarget}
                onChange={(e) => setMonthlyTarget(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-3">
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Scope &amp; Special Remarks
            </label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Printable Official Letterhead Preview */}
        <div className="p-6 sm:p-10 text-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#0A7A25] pb-5">
            <Image
              src="/images/spn-logo.png"
              alt="SPN Services Private Limited"
              width={974}
              height={440}
              className="h-14 w-auto object-contain"
            />
            <div className="text-right text-xs text-slate-600">
              <p className="font-extrabold text-slate-900">
                SPN SERVICES PRIVATE LIMITED
              </p>
              <p>Solar Installation, PM Surya Ghar &amp; EPC Operations</p>
              <p>Branch: {coordinator.branchName} ({coordinator.branchCode})</p>
              <p>Helpline: +91 87773 76112 · +91 91432 53680</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
            <span>
              Ref No:{" "}
              <strong className="font-mono text-slate-900">{letterNumber}</strong>
            </span>
            <span>
              Date:{" "}
              <strong className="text-slate-900">
                {coordinator.joiningLetterIssuedAt
                  ? coordinator.joiningLetterIssuedAt.slice(0, 10)
                  : joiningDate || "On Issue"}
              </strong>
            </span>
          </div>

          <h4 className="mt-6 text-center text-lg font-extrabold uppercase tracking-wide text-[#0A7A25] underline underline-offset-4">
            Official Appointment &amp; Joining Letter
          </h4>

          <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
            <p>
              To,
              <br />
              <strong className="text-slate-950">{coordinator.fullName}</strong>
              <br />
              Coordinator Code:{" "}
              <span className="font-mono font-semibold text-slate-900">
                {coordinator.employeeCode}
              </span>
              <br />
              {coordinator.city || coordinator.branchName}
              {coordinator.phone ? ` · Ph: ${coordinator.phone}` : ""}
            </p>

            <p>
              Dear <strong className="text-slate-900">{coordinator.fullName}</strong>,
            </p>

            <p>
              We are pleased to appoint you as{" "}
              <strong className="text-slate-900">{designation}</strong> at{" "}
              <strong className="text-slate-900">
                SPN Services Private Limited (SPN Solar Energy)
              </strong>
              , assigned to our{" "}
              <strong className="text-slate-900">
                {coordinator.branchName} ({coordinator.branchCode})
              </strong>{" "}
              branch effective from{" "}
              <strong className="text-slate-900">{joiningDate}</strong>.
            </p>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-xs sm:text-sm">
              <p className="font-bold text-[#0A7A25]">
                Compensation &amp; Role Summary
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <p>
                  • Fixed Monthly Base Pay:{" "}
                  <strong className="text-slate-900">
                    {formatINR(Number(baseSalary) || 0)}
                  </strong>
                </p>
                <p>
                  • Performance Commission:{" "}
                  <strong className="text-slate-900">
                    {commissionPercent}% on closed solar orders
                  </strong>
                </p>
                <p>
                  • Monthly Branch Sales Target:{" "}
                  <strong className="text-slate-900">
                    {formatINR(Number(monthlyTarget) || 0)}
                  </strong>
                </p>
                <p>
                  • Reporting Manager:{" "}
                  <strong className="text-slate-900">
                    {branchAdminName} (Branch Admin)
                  </strong>
                </p>
              </div>
            </div>

            <p>
              <strong>Key Responsibilities:</strong> {remarks}
            </p>

            <p>
              You will strictly adhere to SPN Services quality, safety, and
              customer documentation standards under the supervision of your
              Branch Admin. Either party may terminate this engagement with 15
              days prior written notice.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-8 border-t border-slate-200 pt-6 text-xs">
            <div>
              <p className="font-bold text-slate-900">For SPN Services Pvt. Ltd.</p>
              <div className="mt-8 w-44 border-b border-slate-400" />
              <p className="mt-1.5 font-bold text-slate-900">{branchAdminName}</p>
              <p className="text-slate-500">
                Branch Admin · {coordinator.branchName} ({coordinator.branchCode})
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold text-slate-900">Accepted By Coordinator</p>
              <div className="ml-auto mt-8 w-44 border-b border-slate-400" />
              <p className="mt-1.5 font-bold text-slate-900">
                {coordinator.fullName}
              </p>
              <p className="text-slate-500">Signature &amp; Date</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
