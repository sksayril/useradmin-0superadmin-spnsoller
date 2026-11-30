"use client";

import React, { useEffect, useState } from "react";

type LoaderPhase = "charging" | "shutter" | "done";

const INTRO_CELLS = Array.from({ length: 18 }, (_, i) => i);
const CHARGE_DURATION_MS = 2300;
const SHUTTER_DURATION_MS = 780;

/**
 * Full-screen intro loader: morning sun rises, casts light onto a tilted
 * solar panel charging from 10% to 100%, then opens like a split shutter.
 */
export function SolarIntroLoader() {
  const [phase, setPhase] = useState<LoaderPhase>("charging");
  const [percent, setPercent] = useState<number>(10);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const doneTimer = window.setTimeout(() => {
        setPercent(100);
        setPhase("done");
      }, 60);
      return () => window.clearTimeout(doneTimer);
    }

    let frameId = 0;
    let shutterTimer = 0;
    let doneTimer = 0;
    let startTime: number | null = null;

    const tick = (timestamp: number) => {
      if (startTime === null) {
        startTime = timestamp;
      }

      const elapsed = timestamp - startTime;
      const t = Math.min(1, elapsed / CHARGE_DURATION_MS);
      const eased = 1 - Math.pow(1 - t, 2.2);
      const nextPercent = Math.round(10 + eased * 90);
      setPercent(nextPercent);

      if (t < 1) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        shutterTimer = window.setTimeout(() => {
          setPhase("shutter");
          doneTimer = window.setTimeout(() => {
            setPhase("done");
          }, SHUTTER_DURATION_MS);
        }, 200);
      }
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(shutterTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  const isShutterOpen = phase === "shutter";
  const ratio = (percent - 10) / 90; // 0 -> 1
  const sunRiseOffsetPx = Math.round((1 - ratio) * 76); // rises up smoothly
  const litCellsCount = Math.max(
    2,
    Math.round((percent / 100) * INTRO_CELLS.length)
  );

  const statusText =
    percent < 38
      ? "Morning sun rising..."
      : percent < 76
      ? "Sunlight charging solar panel..."
      : percent < 100
      ? "Powering up clean energy..."
      : "100% Charged · Opening Portal";

  return (
    <div
      className="fixed inset-0 z-[100] overflow-hidden"
      role="status"
      aria-live="polite"
      aria-label={`Loading SPN Solar Energy ${percent}%`}
    >
      {/* Top Shutter Door */}
      <div
        className={`absolute inset-x-0 top-0 h-1/2 border-b border-amber-300/40 bg-gradient-to-b from-[#042414] via-[#073B20] to-[#0B532D] transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] ${
          isShutterOpen ? "-translate-y-full" : "translate-y-0"
        }`}
      />

      {/* Bottom Shutter Door */}
      <div
        className={`absolute inset-x-0 bottom-0 h-1/2 border-t border-amber-300/40 bg-gradient-to-t from-[#031B0E] via-[#06341C] to-[#0B532D] transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] ${
          isShutterOpen ? "translate-y-full" : "translate-y-0"
        }`}
      />

      {/* Center Seam Glow Flash when Shutter Opens */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-gradient-to-r from-transparent via-amber-300 to-transparent blur-[2px] transition-opacity duration-300 ${
          isShutterOpen ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden="true"
      />

      {/* Intro Stage Content (fades cleanly as shutters split) */}
      <div
        className={`relative z-10 flex h-full w-full flex-col items-center justify-center px-6 transition-all duration-300 ${
          isShutterOpen ? "scale-105 opacity-0" : "scale-100 opacity-100"
        }`}
      >
        {/* Skip Button */}
        <button
          type="button"
          onClick={() => setPhase("shutter")}
          className="absolute right-5 top-5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold text-emerald-100 backdrop-blur-sm transition-colors hover:bg-white/20 cursor-pointer"
        >
          Skip Intro →
        </button>

        {/* Morning Sun + Sunbeam + Solar Panel Stage */}
        <div className="relative flex w-full max-w-md flex-col items-center">
          {/* Rising Morning Sun */}
          <div
            className="relative flex h-28 w-28 items-center justify-center transition-transform duration-150 ease-out"
            style={{
              transform: `translateY(${sunRiseOffsetPx}px) scale(${
                0.85 + ratio * 0.2
              })`,
            }}
          >
            <svg
              viewBox="0 0 120 120"
              className="animate-corona-spin absolute inset-0 h-full w-full text-amber-300/85"
              fill="none"
              aria-hidden="true"
            >
              {Array.from({ length: 14 }).map((_, idx) => (
                <line
                  key={idx}
                  x1="60"
                  y1="4"
                  x2="60"
                  y2="16"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  transform={`rotate(${idx * (360 / 14)} 60 60)`}
                />
              ))}
            </svg>
            <div
              className="absolute h-20 w-20 rounded-full bg-amber-300/45 blur-xl"
              style={{ opacity: 0.4 + ratio * 0.6 }}
            />
            <div
              className="relative h-14 w-14 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 38% 35%, #FFFDF5 0%, #FEF08A 40%, #FED766 72%, #F59E0B 100%)",
                boxShadow: `0 0 ${24 + ratio * 30}px ${
                  10 + ratio * 14
                }px rgba(254, 215, 102, ${0.4 + ratio * 0.35})`,
              }}
            />
          </div>

          {/* Glowing Sunbeams Striking the Solar Panel */}
          <div
            className="pointer-events-none -mt-3 h-14 w-56 bg-gradient-to-b from-amber-300/45 via-yellow-200/20 to-emerald-400/10 blur-md transition-opacity duration-200"
            style={{
              clipPath: "polygon(34% 0%, 66% 0%, 100% 100%, 0% 100%)",
              opacity: 0.35 + ratio * 0.65,
            }}
            aria-hidden="true"
          />

          {/* Tilted 3D Solar Panel Charging */}
          <div style={{ perspective: "900px" }}>
            <div
              className="relative w-64 rounded-2xl border-[3px] border-slate-300/90 bg-gradient-to-br from-slate-900 via-[#0A2245] to-[#063226] p-2.5 shadow-[0_18px_0_-4px_#1E293B,0_25px_45px_rgba(0,0,0,0.55)] sm:w-72"
              style={{ transform: "rotateX(34deg)" }}
            >
              <div className="grid grid-cols-6 gap-1.5">
                {INTRO_CELLS.map((idx) => {
                  const isLit = idx < litCellsCount;
                  return (
                    <div
                      key={idx}
                      className={`h-7 rounded-[3px] border transition-all duration-200 ${
                        isLit
                          ? "border-amber-300/70 bg-gradient-to-br from-emerald-500/70 via-sky-700/60 to-amber-300/45 shadow-[0_0_10px_rgba(74,222,128,0.45)]"
                          : "border-sky-400/20 bg-[#0B1E3D]"
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Brand & Charging Percentage Readout */}
          <div className="mt-8 w-full max-w-xs text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-300">
              SPN Solar Energy
            </p>

            <div className="mt-2 flex items-baseline justify-center gap-1.5">
              <span className="text-4xl font-extrabold tabular-nums tracking-tight text-white">
                {percent}%
              </span>
              <span className="text-xs font-semibold text-amber-300">
                CHARGED
              </span>
            </div>

            {/* Progress Bar */}
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full border border-white/15 bg-black/35 p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 via-[#4ADE80] to-[#16A34A] transition-all duration-75"
                style={{ width: `${percent}%` }}
              />
            </div>

            <p className="mt-2.5 text-xs font-medium text-emerald-100/85">
              {statusText}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
