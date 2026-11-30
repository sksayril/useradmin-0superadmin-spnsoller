"use client";

import React, { useEffect, useId, useState } from "react";
import type { BranchDTO } from "@/lib/branch-types";
import { formatINR } from "@/lib/formatters";

const WIDTH = 640;
const HEIGHT = 215;
const PAD_LEFT = 54;
const PAD_RIGHT = 20;
const PAD_TOP = 16;
const PAD_BOTTOM = 30;
const ANIMATION_DURATION_MS = 1050;

function getX(index: number, total: number): number {
  const usableWidth = WIDTH - PAD_LEFT - PAD_RIGHT;
  if (total <= 1) {
    return PAD_LEFT + usableWidth / 2;
  }
  return PAD_LEFT + (index / (total - 1)) * usableWidth;
}

function getY(value: number, maxValue: number): number {
  const usableHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const safeMax = maxValue > 0 ? maxValue : 100000;
  const clamped = Math.max(0, value);
  return PAD_TOP + usableHeight - (clamped / safeMax) * usableHeight;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function clamp01(val: number): number {
  return Math.min(1, Math.max(0, val));
}

function formatAxisINR(value: number): string {
  if (value === 0) return "₹0";
  if (value >= 100000) {
    const lakhs = value / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)}L`;
  }
  if (value >= 1000) {
    return `₹${Math.round(value / 1000)}K`;
  }
  return `₹${Math.round(value)}`;
}

interface RevenuePnlChartProps {
  branches: BranchDTO[];
  loading?: boolean;
}

/** Interactive Revenue & PnL area/line chart driven exclusively by MongoDB branch records. */
export function RevenuePnlChart({
  branches,
  loading = false,
}: RevenuePnlChartProps) {
  const uid = useId().replace(/:/g, "");
  const clipId = `chartReveal-${uid}`;
  const revGradId = `dashRevArea-${uid}`;
  const pnlGradId = `dashPnlArea-${uid}`;

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [animationRun, setAnimationRun] = useState(0);
  const [showRevenue, setShowRevenue] = useState(true);
  const [showPnl, setShowPnl] = useState(true);

  const series = [...branches]
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )
    .slice(0, 12);

  useEffect(() => {
    if (series.length === 0) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let frameId = 0;
    let startTime: number | null = null;

    const tick = (timestamp: number) => {
      if (prefersReduced) {
        setProgress(1);
        return;
      }

      if (startTime === null) {
        startTime = timestamp;
      }

      const elapsed = timestamp - startTime;
      const raw = clamp01(elapsed / ANIMATION_DURATION_MS);
      setProgress(raw);

      if (raw < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [animationRun, series.length]);

  const rawMax = series.reduce(
    (max, b) => Math.max(max, b.revenue, Math.max(0, b.pnl)),
    0
  );
  const maxValue = rawMax > 0 ? Math.ceil((rawMax * 1.15) / 10000) * 10000 : 100000;
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => maxValue * ratio);

  const sweepProgress = easeOutCubic(progress);
  const totalPoints = series.length;
  const baselineY = getY(0, maxValue);
  const plotWidth = WIDTH - PAD_LEFT - PAD_RIGHT;

  const coords = series.map((branch, index) => {
    const stagger = totalPoints > 1 ? (index / (totalPoints - 1)) * 0.28 : 0;
    const localProgress = easeOutCubic(
      clamp01((progress - stagger) / (1 - 0.28))
    );

    const animatedRevenue = branch.revenue * localProgress;
    const animatedPnl = Math.max(0, branch.pnl) * localProgress;

    return {
      ...branch,
      shortLabel:
        branch.code ||
        branch.name.split(" ")[0].slice(0, 8),
      x: getX(index, totalPoints),
      yRev: getY(animatedRevenue, maxValue),
      yPnl: getY(animatedPnl, maxValue),
      dotScale: localProgress,
    };
  });

  const revenueLinePath = coords
    .map((p, idx) => `${idx === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.yRev.toFixed(1)}`)
    .join(" ");

  const pnlLinePath = coords
    .map((p, idx) => `${idx === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.yPnl.toFixed(1)}`)
    .join(" ");

  const revenueAreaPath =
    coords.length > 1
      ? `${revenueLinePath} L${coords[coords.length - 1].x.toFixed(1)} ${baselineY.toFixed(
          1
        )} L${coords[0].x.toFixed(1)} ${baselineY.toFixed(1)} Z`
      : "";

  const pnlAreaPath =
    coords.length > 1
      ? `${pnlLinePath} L${coords[coords.length - 1].x.toFixed(1)} ${baselineY.toFixed(
          1
        )} L${coords[0].x.toFixed(1)} ${baselineY.toFixed(1)} Z`
      : "";

  const activePoint = hoveredIdx !== null ? coords[hoveredIdx] : null;
  const isAnimationDone = progress >= 0.99;

  const handleToggleSeries = (seriesKey: "revenue" | "pnl") => {
    if (seriesKey === "revenue") {
      if (showRevenue && !showPnl) return;
      setShowRevenue((prev) => !prev);
    } else {
      if (showPnl && !showRevenue) return;
      setShowPnl((prev) => !prev);
    }
    setProgress(0);
    setAnimationRun((prev) => prev + 1);
  };

  const handleReplay = () => {
    if (series.length === 0) return;
    setProgress(0);
    setAnimationRun((prev) => prev + 1);
  };

  return (
    <div className="relative w-full">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[15px] font-bold text-slate-900">
          Revenue &amp; PnL Overview
        </h2>

        <div className="flex items-center gap-3 text-xs font-medium text-slate-600">
          <button
            type="button"
            onClick={() => handleToggleSeries("revenue")}
            aria-pressed={showRevenue}
            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 transition-opacity cursor-pointer ${
              showRevenue ? "opacity-100" : "opacity-40"
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[#15803D]" />
            <span>Revenue</span>
          </button>

          <button
            type="button"
            onClick={() => handleToggleSeries("pnl")}
            aria-pressed={showPnl}
            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 transition-opacity cursor-pointer ${
              showPnl ? "opacity-100" : "opacity-40"
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[#74E384]" />
            <span>PnL</span>
          </button>

          <button
            type="button"
            onClick={handleReplay}
            disabled={series.length === 0}
            title="Replay chart animation"
            aria-label="Replay chart animation"
            className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-500 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-40 cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-[210px] w-full animate-pulse rounded-xl bg-slate-100" />
      ) : series.length === 0 ? (
        <div className="flex h-[210px] w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 text-center">
          <p className="text-sm font-semibold text-slate-700">
            No branch data in MongoDB yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Create a branch with Revenue &amp; Cost to visualize live Revenue and PnL charts.
          </p>
        </div>
      ) : (
        <div className="relative w-full">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="h-[210px] w-full overflow-visible"
            role="img"
            aria-label="Animated Revenue and PnL chart from MongoDB branches"
          >
            <defs>
              <linearGradient
                id={revGradId}
                x1="0"
                y1="0"
                x2="0"
                y2={HEIGHT}
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#16A34A" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#16A34A" stopOpacity="0.01" />
              </linearGradient>
              <linearGradient
                id={pnlGradId}
                x1="0"
                y1="0"
                x2="0"
                y2={HEIGHT}
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.30" />
                <stop offset="100%" stopColor="#4ADE80" stopOpacity="0.03" />
              </linearGradient>
              <clipPath id={clipId}>
                <rect
                  x={PAD_LEFT - 10}
                  y={0}
                  width={(plotWidth + 20) * sweepProgress}
                  height={HEIGHT}
                />
              </clipPath>
            </defs>

            {/* Horizontal Grid & Y Labels */}
            {yTicks.map((tick) => {
              const y = getY(tick, maxValue);
              return (
                <g key={tick}>
                  <line
                    x1={PAD_LEFT}
                    y1={y}
                    x2={WIDTH - PAD_RIGHT}
                    y2={y}
                    stroke={tick === 0 ? "#CBD5E1" : "#E2E8F0"}
                    strokeWidth="1"
                    strokeDasharray={tick === 0 ? undefined : "3 3"}
                  />
                  <text
                    x={PAD_LEFT - 10}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="#64748B"
                    fontSize="10.5"
                  >
                    {formatAxisINR(tick)}
                  </text>
                </g>
              );
            })}

            {/* Area Fills & Lines */}
            <g clipPath={`url(#${clipId})`}>
              {showRevenue && coords.length > 1 && (
                <>
                  <path d={revenueAreaPath} fill={`url(#${revGradId})`} />
                  <path
                    d={revenueLinePath}
                    fill="none"
                    stroke="#15803D"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              )}

              {showPnl && coords.length > 1 && (
                <>
                  <path d={pnlAreaPath} fill={`url(#${pnlGradId})`} />
                  <path
                    d={pnlLinePath}
                    fill="none"
                    stroke="#6EE787"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              )}
            </g>

            {/* Active Guide Line */}
            {activePoint && (
              <line
                x1={activePoint.x}
                y1={PAD_TOP}
                x2={activePoint.x}
                y2={baselineY}
                stroke="#15803D"
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.55"
              />
            )}

            {/* Data Points & X-axis Labels */}
            {coords.map((p, index) => {
              const isActive = hoveredIdx === index;
              const isLast = index === totalPoints - 1;
              const pointVisible =
                totalPoints === 1 || sweepProgress > index / (totalPoints - 1) - 0.04;

              return (
                <g
                  key={p.id}
                  onMouseEnter={() => setHoveredIdx(index)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={p.x - 16}
                    y={PAD_TOP}
                    width="32"
                    height={baselineY - PAD_TOP}
                    fill="transparent"
                  />

                  {pointVisible && showRevenue && (
                    <>
                      {isLast && isAnimationDone && (
                        <circle
                          cx={p.x}
                          cy={p.yRev}
                          r={5}
                          fill="#15803D"
                          className="animate-chart-pulse pointer-events-none"
                        />
                      )}
                      <circle
                        cx={p.x}
                        cy={p.yRev}
                        r={(isActive ? 5.5 : 3.8) * Math.max(0.35, p.dotScale)}
                        fill="#15803D"
                        stroke="#FFFFFF"
                        strokeWidth="1.6"
                        style={{ opacity: p.dotScale }}
                      />
                    </>
                  )}

                  {pointVisible && showPnl && (
                    <circle
                      cx={p.x}
                      cy={p.yPnl}
                      r={(isActive ? 5 : 3.5) * Math.max(0.35, p.dotScale)}
                      fill="#6EE787"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                      style={{ opacity: p.dotScale }}
                    />
                  )}

                  <text
                    x={p.x}
                    y={HEIGHT - 6}
                    textAnchor="middle"
                    fill="#64748B"
                    fontSize="10"
                  >
                    {p.shortLabel}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Hover Tooltip */}
          {activePoint && (
            <div
              className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 rounded-lg border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-md backdrop-blur-xs"
              style={{
                left: `${Math.min(Math.max((activePoint.x / WIDTH) * 100, 14), 86)}%`,
              }}
            >
              <p className="font-bold text-slate-900">{activePoint.name}</p>
              {showRevenue && (
                <p className="mt-0.5 font-medium text-emerald-700">
                  Revenue: {formatINR(activePoint.revenue)}
                </p>
              )}
              {showPnl && (
                <p className="font-medium text-emerald-600">
                  PnL: {formatINR(activePoint.pnl)}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
