"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRightIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  UserIcon,
} from "@/components/superadmin/auth/AuthIcons";
import { GoogleIcon } from "@/components/user/UserIcons";
import { useAgentApp } from "./AgentAppContext";

/** Mobile-style Agent Registration form routing into /agent/home. */
export function AgentSignupForm() {
  const router = useRouter();
  const { setAgentProfile } = useAgentApp();

  const [fullName, setFullName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [branch, setBranch] = useState("Kolkata Branch");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!identifier.trim()) {
      setError("Please enter your email or phone number.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      setAgentProfile(fullName.trim(), identifier.trim(), branch);
      await new Promise((resolve) => setTimeout(resolve, 250));
      router.push("/agent/home");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignup = () => {
    setAgentProfile("Sayril Amed", "agent.sayril@cripcccode.tech", branch);
    router.push("/agent/home");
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

      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        {/* Full Name */}
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus-within:border-emerald-600 focus-within:bg-white">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#15803D]">
            <UserIcon className="h-4 w-4" />
          </div>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full Name"
            aria-label="Full Name"
            className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        {/* Email or Phone */}
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus-within:border-emerald-600 focus-within:bg-white">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#15803D]">
            <MailIcon className="h-4 w-4" />
          </div>
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Email or Phone Number"
            aria-label="Email or Phone Number"
            className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        {/* Branch / Territory */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus-within:border-emerald-600 focus-within:bg-white">
          <label
            htmlFor="agent-signup-branch"
            className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400"
          >
            Assigned Branch
          </label>
          <input
            id="agent-signup-branch"
            type="text"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            placeholder="e.g. Siliguri Branch"
            className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        {/* Password */}
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus-within:border-emerald-600 focus-within:bg-white">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#15803D]">
            <LockIcon className="h-4 w-4" />
          </div>
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            aria-label="Password"
            className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            {showPassword ? <EyeIcon /> : <EyeOffIcon />}
          </button>
        </div>

        {/* Confirm Password */}
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus-within:border-emerald-600 focus-within:bg-white">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#15803D]">
            <LockIcon className="h-4 w-4" />
          </div>
          <input
            type={showPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm Password"
            aria-label="Confirm Password"
            className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F7A29] via-[#16A34A] to-[#22C55E] text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition-transform active:scale-[0.99] disabled:opacity-70 cursor-pointer"
        >
          <span>{isSubmitting ? "Creating Account..." : "Sign Up"}</span>
          <ArrowRightIcon className="h-4 w-4" />
        </button>
      </form>

      <div className="my-4 flex items-center gap-3 text-[11px] font-medium text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        <span>Or Sign Up with</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <button
        type="button"
        onClick={handleGoogleSignup}
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-2xl border border-slate-200 bg-white text-xs font-bold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 cursor-pointer"
      >
        <GoogleIcon className="h-4 w-4" />
        <span>Continue with Google</span>
      </button>

      <p className="mt-4 text-center text-xs text-slate-600">
        Already have an account?{" "}
        <Link
          href="/agent/login"
          className="font-bold text-[#15803D] hover:underline"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
