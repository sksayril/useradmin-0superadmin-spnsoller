"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CripcccodeLogo } from "@/components/brand/CripcccodeLogo";
import { DEMO_CREDENTIALS, saveDemoSession } from "@/lib/superadmin-auth";
import {
  ArrowRightIcon,
  CrownIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
} from "./AuthIcons";

/** MongoDB-backed Super Admin login form with Demo Login and security-question Forgot Password link. */
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const performLoginRequest = async (payload: {
    email?: string;
    password?: string;
    rememberMe?: boolean;
    isDemo?: boolean;
  }) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/superadmin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as {
        error?: string;
        user?: { name: string; email: string };
      };

      if (!response.ok || !data.user) {
        setStatusMessage(null);
        setError(data.error || "Invalid email or password.");
        return;
      }

      saveDemoSession(data.user.name, data.user.email);
      router.push("/superadmin/dashboard");
    } catch {
      setStatusMessage(null);
      setError("Unable to connect to authentication server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    await performLoginRequest({
      email: trimmedEmail,
      password,
      rememberMe,
      isDemo: false,
    });
  };

  const handleDemoLogin = async () => {
    setError(null);
    setStatusMessage("Signing in with demo Super Admin credentials...");
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    setRememberMe(true);
    await performLoginRequest({ isDemo: true, rememberMe: true });
  };

  return (
    <div className="w-full max-w-[430px] rounded-2xl border border-emerald-950/5 bg-white p-6 sm:p-8 shadow-[0_24px_60px_rgba(4,47,26,0.22)]">
      <div className="flex flex-col items-center text-center">
        <CripcccodeLogo subtitle="Business Management Portal" variant="dark" size="md" />

        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
          <CrownIcon className="h-3.5 w-3.5" />
          <span>Super Admin Login</span>
        </div>

        <h1 className="mt-3.5 text-[24px] sm:text-[26px] font-bold tracking-tight text-slate-900">
          Welcome Back
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Log in to your Super Admin account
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

      {statusMessage && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
        >
          {statusMessage}
        </div>
      )}

      {/* Top One-Click Demo Login Banner */}
      <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/80 p-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-left">
            <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-800">
              Quick Demo Access
            </p>
            <p className="text-xs text-slate-600">
              <span className="font-medium text-slate-800">{DEMO_CREDENTIALS.email}</span>
              {" · "}
              <span className="font-mono text-[11px]">{DEMO_CREDENTIALS.password}</span>
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleDemoLogin}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#0A7A25] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#08631D] disabled:opacity-60 cursor-pointer"
          >
            <span>Demo Login</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
        {/* Email Address */}
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-800"
          >
            <MailIcon className="h-3.5 w-3.5 text-emerald-700" />
            <span>Email Address</span>
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <MailIcon className="h-4 w-4" />
            </span>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Enter your email address"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-800"
          >
            <LockIcon className="h-3.5 w-3.5 text-emerald-700" />
            <span>Password</span>
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <LockIcon className="h-4 w-4" />
            </span>
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Enter your password"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showPassword ? <EyeIcon /> : <EyeOffIcon />}
            </button>
          </div>
        </div>

        {/* Remember & Forgot */}
        <div className="flex items-center justify-between pt-0.5 text-xs">
          <label className="inline-flex items-center gap-2 text-slate-600 select-none cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-[#0A7A25] cursor-pointer"
            />
            <span className="font-medium">Remember me</span>
          </label>

          <Link
            href="/superadmin/forgot-password"
            className="font-semibold text-[#0A7A25] hover:text-[#08631D] hover:underline"
          >
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0A7A25] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#08631D] focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:opacity-70 cursor-pointer"
        >
          <span>{isSubmitting ? "Logging In..." : "Log In"}</span>
          <ArrowRightIcon className="h-4 w-4" />
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        Don&apos;t have an account?{" "}
        <Link
          href="/superadmin/signup"
          className="font-semibold text-[#0A7A25] hover:text-[#08631D] hover:underline"
        >
          Sign Up
        </Link>
      </p>
    </div>
  );
}
