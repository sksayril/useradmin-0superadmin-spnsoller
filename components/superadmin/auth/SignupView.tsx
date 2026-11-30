import React from "react";
import { CripcccodeLogo } from "@/components/brand/CripcccodeLogo";
import {
  BoxIcon,
  BranchIcon,
  ChartBarIcon,
  CrownIcon,
  UsersIcon,
} from "./AuthIcons";
import { DashboardPreview } from "./DashboardPreview";
import { SignupForm } from "./SignupForm";

const SIGNUP_FEATURES = [
  { label: "Multi-Branch Management", Icon: BranchIcon },
  { label: "Admin & Agent Control", Icon: UsersIcon },
  { label: "Product Management", Icon: BoxIcon },
  { label: "Real-time PnL & Reports", Icon: ChartBarIcon },
];

/** Split-screen Super Admin registration layout with platform preview and signup card. */
export function SignupView() {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#F3FAF5] lg:grid lg:grid-cols-12">
      {/* Left Showcase Panel */}
      <section className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#022413] via-[#064A25] to-[#0B6633] px-6 py-8 text-white sm:px-10 lg:col-span-6 lg:px-12 lg:py-10">
        {/* Ambient green glow waves */}
        <div
          className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute right-6 top-16 h-64 w-64 rounded-full bg-green-500/15 blur-3xl"
          aria-hidden="true"
        />

        {/* S-Curve divider on large screens */}
        <svg
          viewBox="0 0 120 900"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-y-0 -right-1 hidden h-full w-24 text-[#F3FAF5] lg:block"
          aria-hidden="true"
        >
          <path
            d="M120 0H42C82 190 8 340 42 540C66 680 18 790 64 900H120V0Z"
            fill="currentColor"
          />
        </svg>

        <div className="relative z-10 max-w-lg">
          <CripcccodeLogo
            subtitle="Business Management Platform"
            variant="light"
            size="md"
          />

          <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-900/50 px-3.5 py-1.5 text-xs font-medium text-emerald-200 backdrop-blur-sm">
            <CrownIcon className="h-3.5 w-3.5 text-emerald-300" />
            <span>Super Admin Panel</span>
          </div>

          <h2 className="mt-4 text-3xl font-extrabold leading-[1.15] tracking-tight sm:text-4xl xl:text-[42px]">
            Manage Your Entire <br />
            Business from{" "}
            <span className="relative inline-block text-[#5EE86F]">
              One Place
              <svg
                viewBox="0 0 210 14"
                fill="none"
                className="absolute -bottom-2 left-0 w-full"
                aria-hidden="true"
              >
                <path
                  d="M2 10.5C58 2.5 148 1.5 208 8.5"
                  stroke="#4ADE80"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h2>

          <p className="mt-5 max-w-md text-sm leading-relaxed text-emerald-100/80 sm:text-[15px]">
            Control branches, admins, products, agents, and PnL with a powerful
            and easy-to-use Super Admin dashboard.
          </p>

          {/* 4 Feature Tiles */}
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {SIGNUP_FEATURES.map(({ label, Icon }) => (
              <div key={label} className="flex flex-col items-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-950/55 text-[#5EE86F] shadow-inner">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="mt-2 text-[11px] font-medium leading-snug text-emerald-50/90">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Laptop Dashboard Preview */}
        <div className="relative z-10 mt-8 hidden sm:flex justify-center lg:justify-start lg:pr-12">
          <DashboardPreview />
        </div>
      </section>

      {/* Right Form Panel */}
      <section className="relative flex items-center justify-center bg-[#F3FAF5] px-4 py-10 sm:px-8 lg:col-span-6">
        {/* Soft corner wave accents */}
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-200/50 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 right-10 h-64 w-64 rounded-full bg-green-200/40 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex w-full justify-center">
          <SignupForm />
        </div>
      </section>
    </main>
  );
}
