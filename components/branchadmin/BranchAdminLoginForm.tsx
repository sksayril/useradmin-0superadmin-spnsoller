"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveBranchAdminClientSession } from "@/lib/branchadmin-client-auth";
import {
  ArrowRightIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
} from "@/components/superadmin/auth/AuthIcons";
import { BuildingIcon } from "@/components/superadmin/panel/PanelIcons";

/** MongoDB-backed Branch Admin login form supporting Super Admin-created credentials and Demo Login. */
export function BranchAdminLoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const performLogin = async (payload: {
    identifier?: string;
    password?: string;
    rememberMe?: boolean;
    isDemo?: boolean;
  }) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/branchadmin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as {
        error?: string;
        user?: {
          branchId: string;
          branchCode: string;
          branchName: string;
          city: string;
          adminName: string;
          adminEmail: string;
        };
      };

      if (!response.ok || !data.user) {
        setStatusMessage(null);
        setError(data.error || "Invalid Branch Admin credentials.");
        return;
      }

      saveBranchAdminClientSession(data.user);
      router.push("/branchadmin/dashboard");
    } catch {
      setStatusMessage(null);
      setError("Unable to reach authentication server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    if (!identifier.trim()) {
      setError("Please enter your Branch Admin login email or branch code.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    await performLogin({
      identifier: identifier.trim(),
      password,
      rememberMe,
      isDemo: false,
    });
  };

  const handleDemoLogin = async () => {
    setError(null);
    setStatusMessage("Signing into active Branch Admin portal...");
    await performLogin({ isDemo: true, rememberMe: true });
  };

  return (
    <div className="w-full max-w-[440px] rounded-2xl border border-emerald-950/5 bg-white p-6 sm:p-8 shadow-[0_24px_60px_rgba(4,47,26,0.22)]">
      <div className="flex flex-col items-center text-center">
        <Link href="/" className="inline-flex items-center">
          <Image
            src="/images/spn-logo.png"
            alt="SPN Services Pvt. Ltd."
            width={974}
            height={440}
            className="h-14 w-auto object-contain"
          />
        </Link>

        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
          <BuildingIcon className="h-3.5 w-3.5" />
          <span>Branch Admin Portal</span>
        </div>

        <h1 className="mt-3.5 text-[24px] sm:text-[26px] font-bold tracking-tight text-slate-900">
          Branch Admin Sign In
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Log in with the email/code &amp; password assigned by Super Admin
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {statusMessage && !error && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
        >
          {statusMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
        <div>
          <label
            htmlFor="ba-identifier"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Branch Admin Email or Branch Code
          </label>
          <div className="relative">
            <MailIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="ba-identifier"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="admin.branch@spnsolar.com or KOL-01"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="ba-password"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Password
          </label>
          <div className="relative">
            <LockIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="ba-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password set by Super Admin"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              {showPassword ? (
                <EyeOffIcon className="h-4 w-4" />
              ) : (
                <EyeIcon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
          />
          <span>Keep me signed in for 7 days</span>
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0A8A2A] text-sm font-bold text-white shadow-md shadow-emerald-700/20 transition-colors hover:bg-[#086E21] disabled:opacity-65 cursor-pointer"
        >
          <span>{isSubmitting ? "Signing In..." : "Sign In to Branch Portal"}</span>
          <ArrowRightIcon className="h-4 w-4" />
        </button>

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-[11px] uppercase">
            <span className="bg-white px-2 text-slate-400">or quick preview</span>
          </div>
        </div>

        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => void handleDemoLogin()}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 text-xs font-bold text-[#0A8A2A] transition-colors hover:bg-emerald-100 disabled:opacity-60 cursor-pointer"
        >
          <span>Demo Branch Admin Login</span>
        </button>
      </form>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
        <Link href="/" className="hover:text-[#0A8A2A]">
          ← Back to Website
        </Link>
        <Link href="/superadmin/login" className="font-semibold text-[#0A8A2A] hover:underline">
          Super Admin Portal →
        </Link>
      </div>
    </div>
  );
}
