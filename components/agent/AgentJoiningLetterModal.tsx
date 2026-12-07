"use client";

import React from "react";
import Image from "next/image";
import { formatINR } from "@/lib/formatters";
import { CloseIcon } from "@/components/superadmin/panel/PanelIcons";
import type { AgentSessionProfile } from "./AgentAppContext";

/** Read-only Official Appointment & Joining Letter modal inside the Agent panel. */
export function AgentJoiningLetterModal({
  open,
  agent,
  onClose,
}: {
  open: boolean;
  agent: AgentSessionProfile;
  onClose: () => void;
}) {
  if (!open) return null;

  const isIssued = agent.joiningLetterStatus === "Issued";
  const issueDate = agent.joiningLetterIssuedAt
    ? agent.joiningLetterIssuedAt.slice(0, 10)
    : agent.joiningDate || "—";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-5 backdrop-blur-xs print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="agent-joining-letter-title"
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl print:max-h-none print:overflow-visible print:border-0 print:shadow-none">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-100 bg-white/95 px-5 py-3.5 backdrop-blur-xs print:hidden">
          <div>
            <h3
              id="agent-joining-letter-title"
              className="text-sm font-extrabold text-slate-900 sm:text-base"
            >
              My Official Joining Letter
            </h3>
            <p className="text-[11px] text-slate-500">
              {agent.branch} ({agent.branchCode}) · Issued by {agent.branchAdminName}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isIssued && (
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-lg bg-[#0E7A26] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#0A611D] cursor-pointer"
              >
                Print / Save PDF
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close joining letter"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {!isIssued ? (
          <div className="p-6 sm:p-8 text-center">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-lg font-bold text-amber-700">
              ⏳
            </div>
            <h4 className="mt-3 text-base font-extrabold text-slate-900">
              Joining Letter Pending Branch Admin Approval
            </h4>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-600">
              Your Branch Admin (<strong>{agent.branchAdminName}</strong>) for{" "}
              <strong>
                {agent.branch} ({agent.branchCode})
              </strong>{" "}
              has not issued your formal appointment letter yet. Once issued from
              the Branch Admin panel, your official printable letter will appear
              here automatically.
            </p>
          </div>
        ) : (
          <div className="p-6 sm:p-9 text-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#0E7A26] pb-4">
              <Image
                src="/images/spn-logo.png"
                alt="SPN Services Private Limited"
                width={974}
                height={440}
                className="h-12 w-auto object-contain sm:h-14"
              />
              <div className="text-right text-[11px] text-slate-600">
                <p className="font-extrabold text-slate-900">
                  SPN SERVICES PRIVATE LIMITED
                </p>
                <p>Solar Installation, PM Surya Ghar &amp; EPC Operations</p>
                <p>
                  Branch: {agent.branch} ({agent.branchCode})
                </p>
                <p>Helpline: +91 87773 76112</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
              <span>
                Ref No:{" "}
                <strong className="font-mono text-slate-900">
                  {agent.joiningLetterNumber}
                </strong>
              </span>
              <span>
                Issued Date: <strong className="text-slate-900">{issueDate}</strong>
              </span>
            </div>

            <h4 className="mt-5 text-center text-base font-extrabold uppercase tracking-wide text-[#0E7A26] underline underline-offset-4 sm:text-lg">
              Official Appointment &amp; Joining Letter
            </h4>

            <div className="mt-5 space-y-3.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
              <p>
                To,
                <br />
                <strong className="text-slate-950">{agent.name}</strong>
                <br />
                Coordinator ID:{" "}
                <span className="font-mono font-bold text-slate-900">
                  {agent.agentCode}
                </span>
                <br />
                {agent.city}
                {agent.phone ? ` · Ph: ${agent.phone}` : ""}
              </p>

              <p>
                Dear <strong className="text-slate-900">{agent.name}</strong>,
              </p>

              <p>
                We are delighted to confirm your appointment as{" "}
                <strong className="text-slate-900">{agent.designation}</strong> at{" "}
                <strong className="text-slate-900">
                  SPN Services Private Limited (SPN Solar Energy)
                </strong>
                , operating under{" "}
                <strong className="text-slate-900">
                  {agent.branch} ({agent.branchCode})
                </strong>{" "}
                effective from{" "}
                <strong className="text-slate-900">
                  {agent.joiningDate || issueDate}
                </strong>
                .
              </p>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/55 p-4 text-xs sm:text-sm">
                <p className="font-bold text-[#0E7A26]">
                  Role, Compensation &amp; Branch Target Summary
                </p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <p>
                    • Monthly Base Pay:{" "}
                    <strong className="text-slate-900">
                      {formatINR(agent.baseSalary)}
                    </strong>
                  </p>
                  <p>
                    • Sales Commission:{" "}
                    <strong className="text-slate-900">
                      {agent.commissionPercent}% on closed orders
                    </strong>
                  </p>
                  <p>
                    • Personal Monthly Target:{" "}
                    <strong className="text-slate-900">
                      {formatINR(agent.monthlyTarget)}
                    </strong>
                  </p>
                  <p>
                    • Branch Target ({agent.branchCode}):{" "}
                    <strong className="text-slate-900">
                      {formatINR(agent.branchTarget)}
                    </strong>
                  </p>
                </div>
              </div>

              <p>
                <strong>Responsibilities:</strong> {agent.joiningLetterRemarks}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-6 border-t border-slate-200 pt-5 text-xs">
              <div>
                <p className="font-bold text-slate-900">For SPN Services Pvt. Ltd.</p>
                <div className="mt-7 w-40 border-b border-slate-400" />
                <p className="mt-1.5 font-bold text-slate-900">
                  {agent.branchAdminName}
                </p>
                <p className="text-slate-500">
                  Branch Admin · {agent.branch} ({agent.branchCode})
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-900">Accepted By Coordinator</p>
                <div className="ml-auto mt-7 w-40 border-b border-slate-400" />
                <p className="mt-1.5 font-bold text-slate-900">{agent.name}</p>
                <p className="text-slate-500">Signature &amp; Date</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
