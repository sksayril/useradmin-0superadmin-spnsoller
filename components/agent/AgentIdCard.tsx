"use client";

import React from "react";
import Image from "next/image";
import type { AgentSessionProfile } from "./AgentAppContext";

const BARCODE_WIDTHS = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 3, 1, 2, 1, 2, 1];
const BARCODE_BARS = BARCODE_WIDTHS.reduce<{ x: number; w: number; opaque: boolean }[]>(
  (acc, w, idx) => {
    const prev = acc[idx - 1];
    const x = prev ? prev.x + prev.w + 1.8 : 2;
    acc.push({ x, w, opaque: idx % 2 === 0 });
    return acc;
  },
  []
);

/** Official SPN Services Pvt. Ltd. laminated ID Card component for the Agent Profile. */
export function AgentIdCard({
  agent,
  onPrintId,
}: {
  agent: AgentSessionProfile;
  onPrintId?: () => void;
}) {
  return (
    <div className="space-y-2.5">
      <div
        id="agent-official-id-card"
        className="relative mx-auto w-full max-w-[360px] overflow-hidden rounded-3xl border border-emerald-900/15 bg-white shadow-[0_18px_42px_rgba(4,47,26,0.16)] print:shadow-none print:border-slate-300"
      >
        {/* Top Green Corporate Header + Lanyard Punch Slot */}
        <div className="relative bg-gradient-to-br from-[#032413] via-[#064A25] to-[#0B7324] px-4 pb-11 pt-3 text-white">
          {/* Lanyard Hole */}
          <div className="mx-auto mb-2.5 h-2 w-12 rounded-full bg-white/30 shadow-inner" />

          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center rounded-lg bg-white/95 px-2 py-1 shadow-xs">
              <Image
                src="/images/spn-logo.png"
                alt="SPN Services Pvt. Ltd."
                width={974}
                height={440}
                className="h-7 w-auto object-contain"
              />
            </div>

            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 ring-1 ring-amber-300/40">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
              ACTIVE ID
            </span>
          </div>

          <p className="mt-2 text-center text-[9.5px] font-bold uppercase tracking-[0.18em] text-emerald-200/90">
            Authorized Solar Field Coordinator
          </p>
        </div>

        {/* Overlapping Circular Photo / Avatar */}
        <div className="relative -mt-9 flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-emerald-500 to-[#053B1D] p-1 shadow-lg">
            {agent.profilePhotoUrl ? (
              <img
                src={agent.profilePhotoUrl}
                alt={agent.name}
                className="h-full w-full rounded-full object-cover bg-white"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-full bg-[#0A7A25] text-2xl font-extrabold text-white">
                {agent.initials}
              </div>
            )}
          </div>
          <span
            title="Verified SPN Coordinator"
            className="absolute bottom-0 ml-14 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-amber-400 text-[11px] font-extrabold text-slate-950 shadow-xs"
          >
            ✓
          </span>
        </div>

        {/* Identity Name & Code */}
        <div className="px-5 pt-2.5 text-center">
          <h3 className="text-lg font-extrabold tracking-tight text-slate-900">
            {agent.name}
          </h3>
          <p className="text-xs font-semibold text-[#0E7A26]">
            {agent.designation}
          </p>
          <div className="mt-1.5 inline-block rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-0.5 font-mono text-xs font-extrabold tracking-wider text-slate-900">
            ID: {agent.agentCode}
          </div>
        </div>

        {/* Details Grid */}
        <div className="mt-4 mx-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-3 text-[11px]">
          <div className="grid grid-cols-2 gap-x-3 gap-y-2">
            <div>
              <p className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
                Branch
              </p>
              <p className="truncate font-bold text-slate-900">
                {agent.branch}
              </p>
            </div>
            <div>
              <p className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
                Branch Code
              </p>
              <p className="font-mono font-bold text-[#0E7A26]">
                {agent.branchCode}
              </p>
            </div>
            <div>
              <p className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
                Reporting To
              </p>
              <p className="truncate font-bold text-slate-800">
                {agent.branchAdminName}
              </p>
            </div>
            <div>
              <p className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
                Joined Date
              </p>
              <p className="font-bold text-slate-800">
                {agent.joiningDate || "—"}
              </p>
            </div>
            <div>
              <p className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
                Phone
              </p>
              <p className="truncate font-semibold text-slate-800">
                {agent.phone || "—"}
              </p>
            </div>
            <div>
              <p className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
                Zone / City
              </p>
              <p className="truncate font-semibold text-slate-800">
                {agent.city || "West Bengal"}
              </p>
            </div>
          </div>

          <div className="mt-2 border-t border-slate-200/70 pt-2">
            <p className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
              Official Email &amp; Appointment Ref
            </p>
            <p className="truncate font-semibold text-slate-800">
              {agent.email || "—"}
            </p>
            <p className="mt-0.5 font-mono text-[10px] font-bold text-[#0E7A26]">
              {agent.joiningLetterStatus === "Issued"
                ? `Letter Ref: ${agent.joiningLetterNumber}`
                : "Appointment Letter: Pending"}
            </p>
          </div>
        </div>

        {/* Barcode & Signature Footer */}
        <div className="mt-3.5 px-5 pb-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <svg
                viewBox="0 0 92 22"
                className="h-6 w-28 text-slate-800"
                aria-hidden="true"
              >
                {BARCODE_BARS.map((bar, idx) => (
                  <rect
                    key={idx}
                    x={bar.x}
                    y={1}
                    width={bar.w}
                    height={20}
                    fill="currentColor"
                    opacity={bar.opaque ? 0.92 : 0.45}
                  />
                ))}
              </svg>
              <p className="mt-0.5 font-mono text-[8.5px] tracking-widest text-slate-400">
                {agent.agentCode}-{agent.branchCode}
              </p>
            </div>

            <div className="text-right">
              <div className="ml-auto w-24 border-b border-slate-300" />
              <p className="mt-1 text-[9.5px] font-bold text-slate-700">
                {agent.branchAdminName}
              </p>
              <p className="text-[8.5px] text-slate-400">Authorized Signatory</p>
            </div>
          </div>
        </div>

        {/* Bottom Accent Bar */}
        <div className="bg-[#032413] px-4 py-2 text-center text-[9px] font-semibold tracking-wide text-emerald-200">
          SPN Services Pvt. Ltd. · Helpline: +91 87773 76112 · spnsolarenergy.com
        </div>
      </div>

      {onPrintId && (
        <div className="flex justify-center print:hidden">
          <button
            type="button"
            onClick={onPrintId}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-[#0E7A26] hover:bg-[#0E7A26] hover:text-white transition-colors cursor-pointer"
          >
            <span>Print / Save Official ID Card</span>
          </button>
        </div>
      )}
    </div>
  );
}
