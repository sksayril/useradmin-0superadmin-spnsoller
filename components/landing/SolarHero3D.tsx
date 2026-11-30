"use client";

import React, { useState } from "react";

type SunMode = "peak" | "morning" | "golden";

const SUN_MODES: Record<
  SunMode,
  {
    label: string;
    kw: string;
    efficiency: string;
    beamOpacity: string;
    glowScale: string;
    sunColor: string;
  }
> = {
  peak: {
    label: "Peak Noon",
    kw: "5.42 kW",
    efficiency: "98%",
    beamOpacity: "opacity-90",
    glowScale: "scale-110",
    sunColor: "from-[#FEF9C3] via-[#FACC15] to-[#EA580C]",
  },
  morning: {
    label: "Morning Sun",
    kw: "3.85 kW",
    efficiency: "76%",
    beamOpacity: "opacity-65",
    glowScale: "scale-95",
    sunColor: "from-[#FEF08A] via-[#FBBF24] to-[#D97706]",
  },
  golden: {
    label: "Golden Hour",
    kw: "2.40 kW",
    efficiency: "54%",
    beamOpacity: "opacity-55",
    glowScale: "scale-90",
    sunColor: "from-[#FDE68A] via-[#F97316] to-[#C2410C]",
  },
};

const SOLAR_CELLS = Array.from({ length: 24 }, (_, idx) => idx);

/** Interactive 3D-perspective solar panel illuminated by a glowing animated 3D sun. */
export function SolarHero3D() {
  const [sunMode, setSunMode] = useState<SunMode>("peak");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const active = SUN_MODES[sunMode];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: Number((-ny * 10).toFixed(2)),
      y: Number((nx * 12).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      className="relative mx-auto flex h-[430px] w-full max-w-[540px] flex-col justify-between overflow-hidden rounded-[32px] border border-emerald-400/20 bg-gradient-to-br from-[#021C0F] via-[#063A1F] to-[#0A532C] p-5 shadow-[0_30px_80px_rgba(2,44,24,0.45)] sm:h-[470px] sm:p-6"
      style={{ perspective: "1150px" }}
    >
      {/* Atmospheric night/sky stars & ambient radial aura */}
      <div
        className={`pointer-events-none absolute -right-12 -top-12 h-72 w-72 rounded-full bg-amber-400/25 blur-3xl transition-transform duration-700 ${active.glowScale}`}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-16 bottom-0 h-64 w-64 rounded-full bg-emerald-400/20 blur-3xl"
        aria-hidden="true"
      />

      {/* Volumetric Diagonal Sunbeams Casting onto the Panel */}
      <div
        className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-500 ${active.beamOpacity}`}
        aria-hidden="true"
      >
        <div
          className="animate-sunbeam-pulse absolute -top-10 right-6 h-[420px] w-[260px] origin-top-right rotate-[28deg] bg-gradient-to-b from-amber-300/40 via-yellow-200/15 to-transparent blur-xl"
        />
        <svg
          viewBox="0 0 540 470"
          className="h-full w-full"
          fill="none"
        >
          <path
            d="M425 75 L130 295"
            stroke="#FDE047"
            strokeOpacity="0.45"
            strokeWidth="2"
            className="animate-photon-flow"
          />
          <path
            d="M440 95 L220 335"
            stroke="#FEF08A"
            strokeOpacity="0.38"
            strokeWidth="1.8"
            className="animate-photon-flow"
          />
          <path
            d="M405 60 L95 245"
            stroke="#FACC15"
            strokeOpacity="0.32"
            strokeWidth="1.5"
            className="animate-photon-flow"
          />
        </svg>
      </div>

      {/* Top Row: Live Telemetry HUD + Animated 3D Sun */}
      <div className="relative z-20 flex items-start justify-between">
        <div className="rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-white backdrop-blur-md">
          <div className="flex items-center gap-2 text-[11px] font-medium text-emerald-200">
            <span className="h-2 w-2 rounded-full bg-[#4ADE80] animate-pulse" />
            <span>Live Solar Output</span>
          </div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="text-xl font-extrabold tracking-tight text-white">
              {active.kw}
            </span>
            <span className="text-[11px] font-semibold text-amber-300">
              {active.efficiency} peak
            </span>
          </div>
        </div>

        {/* 3D Volumetric Animated Sun */}
        <div
          className="animate-sun-float relative flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Outer Rotating Corona Rays */}
          <svg
            viewBox="0 0 120 120"
            className="animate-corona-spin absolute inset-0 h-full w-full text-amber-300/75"
            fill="none"
            aria-hidden="true"
          >
            {Array.from({ length: 12 }).map((_, idx) => (
              <line
                key={idx}
                x1="60"
                y1="4"
                x2="60"
                y2="16"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                transform={`rotate(${idx * 30} 60 60)`}
              />
            ))}
          </svg>

          {/* Bloom Ring */}
          <div className="absolute h-20 w-20 rounded-full bg-amber-400/45 blur-md" />

          {/* 3D Sun Sphere */}
          <div
            className={`relative h-16 w-16 rounded-full bg-gradient-to-br ${active.sunColor} shadow-[0_0_45px_rgba(250,204,21,0.85),inset_-6px_-8px_14px_rgba(194,65,12,0.55),inset_4px_4px_10px_rgba(255,255,255,0.85)] sm:h-[72px] sm:w-[72px]`}
          />
        </div>
      </div>

      {/* Center: 3D Tilted Monocrystalline Solar Panel Model */}
      <div
        className="relative z-10 my-auto flex items-center justify-center py-2"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div
          className="relative transition-transform duration-300 ease-out"
          style={{
            transform: `rotateX(${34 + tilt.x}deg) rotateY(${-16 + tilt.y}deg) rotateZ(4deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          {/* Glowing Base Shadow under 3D Panel */}
          <div
            className="pointer-events-none absolute -bottom-7 left-4 right-4 h-10 rounded-full bg-emerald-400/25 blur-xl"
            aria-hidden="true"
          />

          {/* Metallic 3D Panel Frame */}
          <div className="relative w-[290px] rounded-2xl border-[4px] border-slate-300/90 bg-gradient-to-br from-slate-900 via-[#091E3A] to-[#062922] p-2.5 shadow-[0_22px_0_-4px_#334155,0_26px_40px_rgba(0,0,0,0.55)] sm:w-[340px]">
            {/* Sunlight Glint Sweep across Glass */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
              <div className="animate-panel-glint absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-amber-200/35 to-transparent" />
            </div>

            {/* 6x4 Photovoltaic Silicon Cells Grid */}
            <div className="relative grid grid-cols-6 gap-1.5">
              {SOLAR_CELLS.map((cell) => (
                <div
                  key={cell}
                  className="relative h-8 overflow-hidden rounded-[3px] border border-sky-400/25 bg-gradient-to-br from-[#0F2A56] via-[#0B1F42] to-[#08332E] shadow-inner sm:h-9"
                >
                  {/* Busbar lines */}
                  <span className="absolute inset-y-0 left-1/3 w-px bg-sky-200/20" />
                  <span className="absolute inset-y-0 left-2/3 w-px bg-sky-200/20" />
                  <span className="absolute inset-x-0 top-1/2 h-px bg-sky-200/15" />
                </div>
              ))}
            </div>

            {/* Active Energy Output Strip */}
            <div className="mt-2 flex items-center justify-between rounded-lg bg-emerald-950/80 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
              <span>MONO-PERC TOPCon 540W</span>
              <span className="inline-flex items-center gap-1 text-amber-300">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-300 animate-ping" />
                Charging Grid
              </span>
            </div>
          </div>

          {/* 3D Mounting Stand Legs */}
          <div className="mx-auto flex w-56 justify-between px-4">
            <div className="h-6 w-2.5 rounded-b bg-gradient-to-b from-slate-400 to-slate-600" />
            <div className="h-6 w-2.5 rounded-b bg-gradient-to-b from-slate-400 to-slate-600" />
          </div>
        </div>
      </div>

      {/* Bottom Interactive Sunlight Controls & Telemetry */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-black/25 p-2 backdrop-blur-md">
        <div className="flex items-center gap-1">
          {(Object.keys(SUN_MODES) as SunMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setSunMode(mode)}
              className={`rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                sunMode === mode
                  ? "bg-amber-400 text-slate-950 shadow-xs"
                  : "text-emerald-100/80 hover:bg-white/10"
              }`}
            >
              {SUN_MODES[mode].label}
            </button>
          ))}
        </div>

        <span className="px-2 text-[11px] font-semibold text-emerald-300">
          Move cursor for 3D tilt
        </span>
      </div>
    </div>
  );
}
