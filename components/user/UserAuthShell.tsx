import React from "react";
import { CripcccodeLogo } from "@/components/brand/CripcccodeLogo";
import {
  CartIcon,
  ShieldCheckIcon,
  SolarHouseIllustration,
  WalletIcon,
} from "./UserIcons";

interface UserAuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

/** Mobile-application-style auth container matching the Cripcccode Solar User portal. */
export function UserAuthShell({ title, subtitle, children }: UserAuthShellProps) {
  return (
    <div className="min-h-screen w-full bg-[#E8F5EC] sm:flex sm:items-center sm:justify-center sm:p-4">
      <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#F7FCF8] to-[#ECF9F0] sm:min-h-[820px] sm:max-w-[430px] sm:rounded-[34px] sm:border sm:border-emerald-950/10 sm:shadow-[0_24px_70px_rgba(6,78,59,0.18)]">
        {/* Top-right sweeping emerald curve & solar house */}
        <div
          className="pointer-events-none absolute -right-10 -top-8 h-56 w-56 overflow-hidden"
          aria-hidden="true"
        >
          <svg viewBox="0 0 220 220" className="h-full w-full">
            <defs>
              <linearGradient id="userTopCurve" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.35" />
                <stop offset="55%" stopColor="#16A34A" />
                <stop offset="100%" stopColor="#065F46" />
              </linearGradient>
            </defs>
            <path
              d="M75 0C42 42 58 102 22 144C-2 172 34 210 124 202L220 190V0H75Z"
              fill="url(#userTopCurve)"
            />
          </svg>
          <div className="absolute right-10 top-14 overflow-hidden rounded-2xl border-2 border-white/80 shadow-md">
            <SolarHouseIllustration className="h-24 w-28" />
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
          {/* Header Logo */}
          <CripcccodeLogo
            subtitle="Solar • E-commerce • Wallet"
            variant="dark"
            size="sm"
          />

          {/* Greeting */}
          <div className="mt-6 max-w-[235px]">
            <h1 className="flex items-center gap-1.5 text-[24px] font-extrabold tracking-tight text-slate-900">
              <span>{title}</span>
              <span aria-hidden="true">👋</span>
            </h1>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600">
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
              <CartIcon className="h-5 w-5 text-[#15803D]" />
              <span className="mt-1.5 text-[11px] font-semibold leading-tight text-slate-700">
                Shop Solar Products
              </span>
            </div>
            <div className="flex flex-col items-center px-1.5">
              <WalletIcon className="h-5 w-5 text-[#15803D]" />
              <span className="mt-1.5 text-[11px] font-semibold leading-tight text-slate-700">
                Manage Your Wallet
              </span>
            </div>
            <div className="flex flex-col items-center px-1.5">
              <ShieldCheckIcon className="h-5 w-5 text-[#15803D]" />
              <span className="mt-1.5 text-[11px] font-semibold leading-tight text-slate-700">
                Track Warranty &amp; Service
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
