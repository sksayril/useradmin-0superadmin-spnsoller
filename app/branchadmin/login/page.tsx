import React from "react";
import type { Metadata } from "next";
import { BranchAdminLoginForm } from "@/components/branchadmin/BranchAdminLoginForm";

export const metadata: Metadata = {
  title: "Branch Admin Login | SPN Solar Energy",
  description:
    "Sign in to the SPN Branch Admin portal to manage branch coordinators, joining letters, targets, and PnL.",
};

export default function BranchAdminLoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#021C0D] via-[#053B1D] to-[#0B662F] px-4 py-10">
      <div
        className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-amber-300/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center justify-center gap-10 lg:flex-row lg:justify-between">
        <div className="hidden max-w-md space-y-5 text-white lg:block">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-white/10 px-3.5 py-1 text-xs font-bold text-amber-300">
            <span className="h-2 w-2 rounded-full bg-amber-300" />
            SPN Branch Operations
          </span>
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Manage Your Branch Coordinators, Targets &amp; PnL
          </h2>
          <p className="text-sm leading-relaxed text-emerald-100/85">
            Dedicated portal for SPN Branch Admins assigned by Super Admin.
            Onboard field coordinators, issue official joining letters, monitor
            monthly solar targets, and track branch profitability in real time.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
            <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
              <p className="font-bold text-amber-300">Coordinators &amp; Letters</p>
              <p className="mt-1 text-emerald-100/80">
                Assign roles &amp; printable SPN Joining Letters
              </p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
              <p className="font-bold text-amber-300">My Target &amp; My PnL</p>
              <p className="mt-1 text-emerald-100/80">
                Track branch kW targets &amp; live net profit
              </p>
            </div>
          </div>
        </div>

        <BranchAdminLoginForm />
      </div>
    </main>
  );
}
