"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CripcccodeLogo } from "@/components/brand/CripcccodeLogo";
import { SECURITY_QUESTIONS } from "@/lib/security-questions";
import { saveDemoSession } from "@/lib/superadmin-auth";
import {
  EyeIcon,
  EyeOffIcon,
  KeyRoundIcon,
  LockIcon,
  MailIcon,
  ShieldQuestionIcon,
  UserIcon,
  UserPlusIcon,
} from "./AuthIcons";

interface SignupFormState {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  securityQuestion: string;
  securityAnswer: string;
}

/** Super Admin registration form connected to MongoDB with security question recovery setup. */
export function SignupForm() {
  const router = useRouter();
  const [form, setForm] = useState<SignupFormState>({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    securityQuestion: SECURITY_QUESTIONS[0],
    securityAnswer: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field: keyof SignupFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError(null);
    if (success) setSuccess(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedName = form.fullName.trim();
    const trimmedEmail = form.email.trim();
    const trimmedAnswer = form.securityAnswer.trim();

    if (trimmedName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!form.securityQuestion) {
      setError("Please select a security question.");
      return;
    }
    if (trimmedAnswer.length < 2) {
      setError("Please enter an answer to your security question.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/superadmin/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: trimmedName,
          email: trimmedEmail,
          password: form.password,
          confirmPassword: form.confirmPassword,
          securityQuestion: form.securityQuestion,
          securityAnswer: trimmedAnswer,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        user?: { name: string; email: string };
      };

      if (!response.ok || !data.user) {
        setError(data.error || "Unable to create Super Admin account.");
        return;
      }

      saveDemoSession(data.user.name, data.user.email);
      setSuccess(`Account created for ${data.user.name}. Redirecting to dashboard...`);
      router.push("/superadmin/dashboard");
    } catch {
      setError("Network error while creating your account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-[460px] rounded-2xl border border-emerald-950/5 bg-white p-6 sm:p-7 shadow-[0_20px_50px_rgba(6,78,59,0.12)]">
      <div className="flex flex-col items-center text-center">
        <CripcccodeLogo subtitle="Business Management Platform" variant="dark" size="sm" />
        <h1 className="mt-4 text-[22px] sm:text-[24px] font-bold tracking-tight text-slate-900">
          Create Super Admin Account
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Get started by creating your Super Admin account.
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

      {success && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
        >
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-3.5" noValidate>
        {/* Full Name */}
        <div className="flex items-end gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-emerald-700 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <UserIcon className="h-[18px] w-[18px]" />
          </div>
          <div className="flex-1">
            <label
              htmlFor="signup-full-name"
              className="mb-1 block text-[12.5px] font-semibold text-slate-800"
            >
              Full Name
            </label>
            <input
              id="signup-full-name"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              value={form.fullName}
              onChange={(e) => handleChange("fullName", e.target.value)}
              placeholder="Enter your full name"
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50/75 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        {/* Email Address */}
        <div className="flex items-end gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-emerald-700 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <MailIcon className="h-[18px] w-[18px]" />
          </div>
          <div className="flex-1">
            <label
              htmlFor="signup-email"
              className="mb-1 block text-[12.5px] font-semibold text-slate-800"
            >
              Email Address
            </label>
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="Enter your email address"
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50/75 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        {/* Password & Confirm Password */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="flex items-end gap-2.5">
            <div className="flex h-10 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-emerald-700 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <LockIcon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <label
                htmlFor="signup-password"
                className="mb-1 block text-[12.5px] font-semibold text-slate-800"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={form.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                  placeholder="Min 8 chars"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50/75 pl-3 pr-8 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeIcon /> : <EyeOffIcon />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-end gap-2.5">
            <div className="flex h-10 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-emerald-700 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <LockIcon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <label
                htmlFor="signup-confirm-password"
                className="mb-1 block text-[12.5px] font-semibold text-slate-800"
              >
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="signup-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={form.confirmPassword}
                  onChange={(e) => handleChange("confirmPassword", e.target.value)}
                  placeholder="Re-enter"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50/75 pl-3 pr-8 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? "Hide confirm password" : "Show confirm password"
                  }
                  className="absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showConfirmPassword ? <EyeIcon /> : <EyeOffIcon />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Security Question */}
        <div className="flex items-end gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-emerald-700 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <ShieldQuestionIcon className="h-[18px] w-[18px]" />
          </div>
          <div className="flex-1 min-w-0">
            <label
              htmlFor="signup-security-question"
              className="mb-1 block text-[12.5px] font-semibold text-slate-800"
            >
              Security Question
            </label>
            <select
              id="signup-security-question"
              name="securityQuestion"
              value={form.securityQuestion}
              onChange={(e) => handleChange("securityQuestion", e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50/75 px-3 text-sm text-slate-900 transition-colors focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              {SECURITY_QUESTIONS.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Security Answer */}
        <div className="flex items-end gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-emerald-700 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <KeyRoundIcon className="h-[18px] w-[18px]" />
          </div>
          <div className="flex-1">
            <label
              htmlFor="signup-security-answer"
              className="mb-1 block text-[12.5px] font-semibold text-slate-800"
            >
              Security Answer{" "}
              <span className="font-normal text-slate-400">(for password recovery)</span>
            </label>
            <input
              id="signup-security-answer"
              name="securityAnswer"
              type="text"
              required
              value={form.securityAnswer}
              onChange={(e) => handleChange("securityAnswer", e.target.value)}
              placeholder="Enter your answer"
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50/75 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0A7A25] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#08631D] focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:opacity-70 cursor-pointer"
        >
          <UserPlusIcon className="h-4 w-4" />
          <span>{isSubmitting ? "Creating Account..." : "Sign Up"}</span>
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          href="/superadmin/login"
          className="font-semibold text-[#0A7A25] hover:text-[#08631D] hover:underline"
        >
          Log In
        </Link>
      </p>
    </div>
  );
}
