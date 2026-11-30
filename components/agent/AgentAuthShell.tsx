import React from "react";
import {
  CalendarCheckIcon,
  ClipboardCheckIcon,
  GrowthIcon,
  SolarFieldIllustration,
} from "./AgentIcons";

interface AgentAuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

/** Mobile-application-style auth container matching the Cripcccode Solar Agent App. */
export function AgentAuthShell({
  title,
  subtitle,
  children,
}: AgentAuthShellProps) {
  return (
    <div className="min-h-screen w-full bg-[#E8F5EC] sm:flex sm:items-center sm:justify-center sm:p-4">
      <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#F7FCF8] to-[#ECF9F0] sm:min-h-[820px] sm:max-w-[430px] sm:rounded-[34px] sm:border sm:border-emerald-950/10 sm:shadow-[0_24px_70px_rgba(6,78,59,0.18)]">
        {/* Top-right sweeping emerald curve & solar field illustration */}
        <div
          className="pointer-events-none absolute -right-10 -top-6 h-56 w-60 overflow-hidden"
          aria-hidden="true"
        >
          <svg viewBox="0 0 240 220" className="h-full w-full">
            <defs>
              <linearGradient id="agentTopCurve" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.35" />
                <stop offset="55%" stopColor="#16A34A" />
                <stop offset="100%" stopColor="#065F46" />
              </linearGradient>
            </defs>
            <path
              d="M80 0C48 45 64 102 28 144C4 172 40 212 135 204L240 190V0H80Z"
              fill="url(#agentTopCurve)"
            />
          </svg>
          <div className="absolute right-10 top-14 overflow-hidden rounded-2xl border-2 border-white/80 shadow-md">
            <SolarFieldIllustration className="h-24 w-32" />
          </div>
        </div>

        {/* Bottom flowing green wave */}
        <svg
          viewBox="0 0 430 90"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 left-0 h-14 w-full"
          aria-hidden="true"
        >
          <path
            d="M0 32C95 5 180 58 290 36C355 22 395 10 430 22V90H0V32Z"
            fill="#16A34A"
            fillOpacity="0.22"
          />
          <path
            d="M0 48C110 72 230 18 430 46V90H0V48Z"
            fill="#15803D"
          />
        </svg>

        {/* Main Scrollable Auth Content */}
        <div className="relative z-10 flex flex-1 flex-col px-5 pb-16 pt-6">
          {/* Header Logo + Agent App Badge */}
          <div className="flex items-start gap-2.5">
            <svg
              viewBox="0 0 48 48"
              fill="none"
              className="h-10 w-10 shrink-0 drop-shadow-xs"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="agentHex" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#34D399" />
                  <stop offset="50%" stopColor="#16A34A" />
                  <stop offset="100%" stopColor="#065F46" />
                </linearGradient>
              </defs>
              <path
                d="M24 3L42.1865 13.5V34.5L24 45L5.81347 34.5V13.5L24 3Z"
                fill="url(#agentHex)"
              />
              <path
                d="M27.5 14.2C22.2 12.7 16.5 15.6 14.8 21C13.1 26.4 16 32.1 21.4 33.8C25.2 35 29.2 33.7 31.6 30.8L27.4 27.6C26 29.1 23.8 29.6 21.8 28.8C18.9 27.6 17.5 24.3 18.6 21.4C19.7 18.5 23 17.1 25.9 18.2C27.1 18.7 28 19.5 28.6 20.6L33.4 18.4C32.1 16.4 30 15 27.5 14.2Z"
                fill="#FFFFFF"
              />
            </svg>
            <div className="leading-tight">
              <div className="text-lg font-extrabold tracking-tight text-slate-900">
                Cripcccode
              </div>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-700">
                  Solar
                </span>
                <span className="rounded-full bg-[#0E7A26] px-2 py-0.5 text-[10px] font-bold text-white">
                  Agent App
                </span>
              </div>
            </div>
          </div>

          <p className="mt-2 max-w-[205px] text-[11px] font-medium leading-snug text-slate-600">
            Solar Sales &amp; Field Management for Agents
          </p>

          {/* Greeting */}
          <div className="mt-5 max-w-[235px]">
            <h1 className="flex items-center gap-1.5 text-[24px] font-extrabold tracking-tight text-slate-900">
              <span>{title}</span>
              <span aria-hidden="true">👋</span>
            </h1>
            <p className="mt-1 text-[12.5px] leading-relaxed text-slate-600">
              {subtitle}
            </p>
          </div>

          {/* Floating Form Card */}
          <div className="mt-5 rounded-[26px] border border-emerald-950/5 bg-white p-5 shadow-[0_14px_38px_rgba(16,185,129,0.12)]">
            {children}
          </div>

          {/* Bottom 3 Feature Strip */}
          <div className="mt-6 grid grid-cols-3 divide-x divide-slate-200/80 text-center">
            <div className="flex flex-col items-center px-1.5">
              <ClipboardCheckIcon className="h-5 w-5 text-[#15803D]" />
              <span className="mt-1.5 text-[11px] font-semibold leading-tight text-slate-700">
                Track Your Target
              </span>
            </div>
            <div className="flex flex-col items-center px-1.5">
              <GrowthIcon className="h-5 w-5 text-[#15803D]" />
              <span className="mt-1.5 text-[11px] font-semibold leading-tight text-slate-700">
                Manage Sales &amp; Leads
              </span>
            </div>
            <div className="flex flex-col items-center px-1.5">
              <CalendarCheckIcon className="h-5 w-5 text-[#15803D]" />
              <span className="mt-1.5 text-[11px] font-semibold leading-tight text-slate-700">
                Mark Attendance
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
