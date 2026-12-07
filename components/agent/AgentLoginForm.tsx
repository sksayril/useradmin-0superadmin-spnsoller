"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DEMO_AGENT_PROFILE } from "@/lib/agent-dummy-data";
import {
  ArrowRightIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
} from "@/components/superadmin/auth/AuthIcons";
import { GoogleIcon } from "@/components/user/UserIcons";
import { useAgentApp } from "./AgentAppContext";

/** Mobile-style Agent Login form backed by Branch Coordinator MongoDB auth + Demo Login. */
export function AgentLoginForm() {
  const router = useRouter();
  const { hydrateFromServerPayload } = useAgentApp();

  const [identifier, setIdentifier] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const performLogin = async (payload: {
    identifier?: string;
    password?: string;
    isDemo?: boolean;
  }) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/agent/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as {
        error?: string;
        isDemo?: boolean;
        agent?: Record<string, unknown>;
        branch?: Record<string, unknown>;
      };

      if (!response.ok) {
        setInfo(null);
        setError(data.error || "Invalid Coordinator / Agent credentials.");
        return;
      }

      hydrateFromServerPayload(data);
      router.push("/agent/home");
    } catch {
      setInfo(null);
      setError("Unable to reach authentication server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!identifier.trim()) {
      setError("Please enter your Email, Phone Number, or Coordinator Code.");
      return;
    }
    if (!password) {
      setError("Please enter your password or tap Use Demo Agent.");
      return;
    }

    await performLogin({
      identifier: identifier.trim(),
      password,
      isDemo: false,
    });
  };

  const handleDemoLogin = async () => {
    setError(null);
    setIdentifier(DEMO_AGENT_PROFILE.email);
    setPassword(DEMO_AGENT_PROFILE.password);
    setInfo("Signing in to Agent App...");
    await performLogin({ isDemo: true });
  };

  return (
    <div>
      {error && (
        <div
          role="alert"
          className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {info && (
        <div
          role="status"
          className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800"
        >
          {info}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        {/* Email or Phone */}
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus-within:border-emerald-600 focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-500/15">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#15803D]">
            <MailIcon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <label htmlFor="agent-login-id" className="sr-only">
              Email or Phone Number
            </label>
            <input
              id="agent-login-id"
              type="text"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Email, Phone, or Coordinator Code"
              className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Password */}
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus-within:border-emerald-600 focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-500/15">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#15803D]">
            <LockIcon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <label htmlFor="agent-login-password" className="sr-only">
              Password
            </label>
            <input
              id="agent-login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Password"
              className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            {showPassword ? <EyeIcon /> : <EyeOffIcon />}
          </button>
        </div>

        <div className="flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => void handleDemoLogin()}
            className="font-semibold text-emerald-700 hover:underline cursor-pointer"
          >
            Use Demo Agent
          </button>
          <button
            type="button"
            onClick={() =>
              setInfo("Demo Agent password: Agent@1234 — or tap Use Demo Agent.")
            }
            className="font-semibold text-[#15803D] hover:underline cursor-pointer"
          >
            Forgot Password?
          </button>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F7A29] via-[#16A34A] to-[#22C55E] text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition-transform active:scale-[0.99] disabled:opacity-70 cursor-pointer"
        >
          <span>{isSubmitting ? "Signing In..." : "Login"}</span>
          <ArrowRightIcon className="h-4 w-4" />
        </button>
      </form>

      {/* Divider */}
      <div className="my-4 flex items-center gap-3 text-[11px] font-medium text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        <span>Or Login with</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      {/* Continue with Google */}
      <button
        type="button"
        onClick={() => void handleDemoLogin()}
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-2xl border border-slate-200 bg-white text-xs font-bold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 cursor-pointer"
      >
        <GoogleIcon className="h-4 w-4" />
        <span>Continue with Google</span>
      </button>

      <p className="mt-4 text-center text-xs text-slate-600">
        Don&apos;t have an account?{" "}
        <Link
          href="/agent/signup"
          className="font-bold text-[#15803D] hover:underline"
        >
          Sign Up
        </Link>
      </p>
    </div>
  );
}
