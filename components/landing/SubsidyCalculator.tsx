"use client";

import React, { useState } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/formatters";
import { SOLAR_IMAGES } from "@/lib/spn-solar-data";
import { CardBackdropImage } from "./CardBackdropImage";

const KW_OPTIONS = [1, 2, 3, 5, 8, 10] as const;

function calculateCfaSubsidy(kw: number): number {
  if (kw <= 1) return 30000;
  if (kw === 2) return 60000;
  return 78000;
}

/** Interactive PM Surya Ghar: Muft Bijli Yojana subsidy & savings calculator. */
export function SubsidyCalculator() {
  const [kw, setKw] = useState<number>(3);

  const estimatedGross = kw === 1 ? 65000 : kw === 2 ? 125000 : kw * 58000;
  const subsidy = calculateCfaSubsidy(kw);
  const netCost = Math.max(0, estimatedGross - subsidy);
  const monthlyUnits = kw * 120;
  const annualSavings = monthlyUnits * 12 * 7.5;
  const paybackYears = (netCost / annualSavings).toFixed(1);

  return (
    <div className="group relative overflow-hidden rounded-3xl border border-emerald-200/80 p-6 shadow-[0_14px_40px_rgba(16,185,129,0.10)] sm:p-8">
      <CardBackdropImage src={SOLAR_IMAGES.residential} tone="light" />

      <div className="relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-emerald-100/90 px-3 py-1 text-[11px] font-bold text-[#0A7A25]">
              PM Surya Ghar Calculator
            </span>
            <h3 className="mt-2 text-xl font-extrabold text-slate-900">
              Select System Capacity (kW)
            </h3>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-600">Selected Plant</p>
            <p className="text-2xl font-extrabold text-[#0A7A25]">{kw} kW</p>
          </div>
        </div>

        {/* Capacity Selector */}
        <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {KW_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setKw(option)}
              className={`rounded-xl border py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                kw === option
                  ? "border-[#0A7A25] bg-[#0A7A25] text-white shadow-xs"
                  : "border-slate-200 bg-white/90 text-slate-700 hover:border-emerald-300"
              }`}
            >
              {option} kW
            </button>
          ))}
        </div>

        {/* Metrics Grid */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 p-4">
            <CardBackdropImage src={SOLAR_IMAGES.commercial} tone="light" />
            <div className="relative z-10">
              <p className="text-xs text-slate-600">Est. Plant Cost</p>
              <p className="mt-1 text-lg font-extrabold text-slate-900">
                {formatINR(estimatedGross)}
              </p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl border border-emerald-300 p-4">
            <CardBackdropImage src={SOLAR_IMAGES.closeup} tone="light" />
            <div className="relative z-10">
              <p className="text-xs font-semibold text-emerald-800">
                Govt. CFA Subsidy
              </p>
              <p className="mt-1 text-lg font-extrabold text-[#0A7A25]">
                {formatINR(subsidy)}
              </p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 p-4">
            <CardBackdropImage src={SOLAR_IMAGES.hybrid} tone="light" />
            <div className="relative z-10">
              <p className="text-xs text-slate-600">Net Effective Cost</p>
              <p className="mt-1 text-lg font-extrabold text-slate-900">
                {formatINR(netCost)}
              </p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl border border-amber-300/80 p-4">
            <CardBackdropImage src={SOLAR_IMAGES.grid} tone="light" />
            <div className="relative z-10">
              <p className="text-xs font-semibold text-amber-800">
                Annual Bill Savings
              </p>
              <p className="mt-1 text-lg font-extrabold text-amber-700">
                {formatINR(annualSavings)} / yr
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-4 text-xs text-slate-700">
          <span>
            Est. Generation: <strong className="text-slate-900">{monthlyUnits} Units/month</strong>
            {" · "}
            Est. Payback: <strong className="text-slate-900">{paybackYears} years</strong>
          </span>
          <Link
            href="/contact"
            className="rounded-xl bg-[#0A7A25] px-4 py-2 font-bold text-white hover:bg-[#08631D]"
          >
            Apply for {kw} kW Subsidy →
          </Link>
        </div>
      </div>
    </div>
  );
}
