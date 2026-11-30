import React from "react";
import { CripcccodeLogo } from "@/components/brand/CripcccodeLogo";
import {
  AgentIcon,
  BoxIcon,
  BuildingIcon,
  ChartBarIcon,
  UsersIcon,
} from "./AuthIcons";
import { LoginForm } from "./LoginForm";

const LOGIN_FEATURES = [
  { label: "Branch Management", Icon: BuildingIcon },
  { label: "Admin & User Control", Icon: UsersIcon },
  { label: "Product Management", Icon: BoxIcon },
  { label: "Agent Management", Icon: AgentIcon },
  { label: "PnL & Reports", Icon: ChartBarIcon },
];

/** Split-screen Super Admin login layout with feature highlights and login card. */
export function LoginView() {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-white lg:grid lg:grid-cols-12">
      {/* Flowing bottom green waves spanning the portal backdrop */}
      <svg
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 left-0 z-0 h-40 w-full sm:h-52"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="loginWave1" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#16A34A" stopOpacity="0.22" />
            <stop offset="50%" stopColor="#4ADE80" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#065F46" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id="loginWave2" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#15803D" />
            <stop offset="45%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#064E3B" />
          </linearGradient>
        </defs>
        <path
          d="M0 110C220 40 440 160 720 120C980 82 1210 15 1440 70V260H0V110Z"
          fill="url(#loginWave1)"
        />
        <path
          d="M0 155C260 215 470 115 760 165C1040 210 1250 110 1440 130V260H0V155Z"
          fill="url(#loginWave2)"
        />
      </svg>

      {/* Left Brand & Features Panel */}
      <section className="relative z-10 flex flex-col justify-center px-6 py-10 sm:px-12 lg:col-span-6 lg:px-14 lg:py-16">
        {/* Subtle glass building silhouette watermark */}
        <svg
          viewBox="0 0 240 280"
          fill="none"
          className="pointer-events-none absolute right-6 top-20 hidden h-72 w-60 text-emerald-900/[0.05] md:block"
          aria-hidden="true"
        >
          <path d="M50 260V55L135 20V260H50Z" fill="currentColor" />
          <path d="M135 20L195 52V260H135V20Z" fill="currentColor" fillOpacity="0.65" />
          <path
            d="M72 75H115M72 100H115M72 125H115M72 150H115M72 175H115M72 200H115"
            stroke="white"
            strokeWidth="4"
          />
        </svg>

        <div className="relative max-w-xl">
          <CripcccodeLogo
            subtitle="Business Management Portal"
            variant="dark"
            size="md"
          />

          <div className="mt-8 h-1 w-11 rounded-full bg-[#0A7A25]" />

          <h2 className="mt-6 text-3xl font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-4xl xl:text-[44px]">
            Manage Your <br />
            Business from <br />
            <span className="text-[#0A7A25]">One Powerful Platform</span>
          </h2>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-500 sm:text-base">
            Control branches, admins, products, agents, and profit &amp; loss —
            all in one place.
          </p>

          {/* 5 Feature Cards */}
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {LOGIN_FEATURES.map(({ label, Icon }) => (
              <div
                key={label}
                className="flex flex-col items-center rounded-xl border border-emerald-100 bg-[#F3FBF5] px-2.5 py-3.5 text-center shadow-[0_2px_8px_rgba(16,185,129,0.05)]"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#0A7A25] shadow-xs">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="mt-2.5 text-[11px] font-semibold leading-tight text-slate-700">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Right Green Wave & Login Card Panel */}
      <section className="relative flex items-center justify-center px-4 py-10 sm:px-8 lg:col-span-6">
        {/* Sweeping emerald wave backdrop on the right side */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 720 900"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="rightWaveBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#16A34A" stopOpacity="0.22" />
                <stop offset="45%" stopColor="#047857" />
                <stop offset="100%" stopColor="#022C22" />
              </linearGradient>
            </defs>
            <path
              d="M170 0C75 185 160 365 75 560C15 700 45 815 0 900H720V0H170Z"
              fill="url(#rightWaveBg)"
            />
            <path
              d="M275 0C205 150 285 305 215 475C160 610 190 770 110 900H720V0H275Z"
              fill="#064E3B"
              fillOpacity="0.45"
            />
          </svg>
        </div>

        <div className="relative z-10 flex w-full justify-center">
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
