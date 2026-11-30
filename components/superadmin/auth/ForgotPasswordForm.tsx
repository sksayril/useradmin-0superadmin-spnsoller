"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CripcccodeLogo } from "@/components/brand/CripcccodeLogo";
import {
  ArrowRightIcon,
  CrownIcon,
  EyeIcon,
  EyeOffIcon,
  KeyRoundIcon,
  LockIcon,
  MailIcon,
  ShieldQuestionIcon,
} from "./AuthIcons";

/** Two-step Forgot Password recovery form verified against MongoDB security question & answer. */
export function ForgotPasswordForm() {
  const [step, setStep] = useState<"lookup" | "reset" | "done">("lookup");
  const [email, setEmail] = useState("");
  const [accountName, setAccountName] = useState("");
  const [securityQuestion, setSecurityQuestion] = useState("");
  const [securityAnswer, setSecurityAnswer] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLookup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid Super Admin email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/superadmin/forgot-password/question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      const data = (await response.json()) as {
        error?: string;
        email?: string;
        fullName?: string;
        securityQuestion?: string;
      };

      if (!response.ok || !data.securityQuestion) {
        setError(data.error || "Unable to find Super Admin account.");
        return;
      }

      setEmail(data.email || trimmedEmail);
      setAccountName(data.fullName || "");
      setSecurityQuestion(data.securityQuestion);
      setStep("reset");
    } catch {
      setError("Network error while looking up your account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!securityAnswer.trim()) {
      setError("Please answer your security question.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/superadmin/forgot-password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          securityAnswer,
          newPassword,
          confirmPassword,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        message?: string;
      };

      if (!response.ok) {
        setError(data.error || "Unable to reset password.");
        return;
      }

      setSuccess(
        data.message ||
          "Password reset successfully! You can now log in with your new password."
      );
      setStep("done");
    } catch {
      setError("Network error while resetting password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-[440px] rounded-2xl border border-emerald-950/5 bg-white p-6 sm:p-8 shadow-[0_24px_60px_rgba(4,47,26,0.22)]">
      <div className="flex flex-col items-center text-center">
        <CripcccodeLogo subtitle="Business Management Portal" variant="dark" size="md" />

        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
          <CrownIcon className="h-3.5 w-3.5" />
          <span>Password Recovery</span>
        </div>

        <h1 className="mt-3.5 text-[23px] sm:text-[25px] font-bold tracking-tight text-slate-900">
          {step === "lookup"
            ? "Forgot Password?"
            : step === "reset"
            ? "Verify Security Question"
            : "Password Updated"}
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          {step === "lookup"
            ? "Enter your Super Admin email to retrieve your security question."
            : step === "reset"
            ? `Answer the security question for ${accountName || email}.`
            : "Your Super Admin password has been updated in MongoDB."}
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

      {step === "lookup" && (
        <form onSubmit={handleLookup} className="mt-6 space-y-4" noValidate>
          <div>
            <label
              htmlFor="forgot-email"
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
                id="forgot-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Enter your Super Admin email"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0A7A25] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#08631D] focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:opacity-70 cursor-pointer"
          >
            <span>{isSubmitting ? "Checking Account..." : "Continue"}</span>
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={handleReset} className="mt-5 space-y-4" noValidate>
          {/* Retrieved Security Question */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/75 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-800">
              <ShieldQuestionIcon className="h-3.5 w-3.5" />
              <span>Your Security Question</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {securityQuestion}
            </p>
          </div>

          {/* Security Answer */}
          <div>
            <label
              htmlFor="forgot-answer"
              className="mb-1.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-800"
            >
              <KeyRoundIcon className="h-3.5 w-3.5 text-emerald-700" />
              <span>Security Answer</span>
            </label>
            <input
              id="forgot-answer"
              name="securityAnswer"
              type="text"
              required
              value={securityAnswer}
              onChange={(e) => {
                setSecurityAnswer(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Enter your security answer"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          {/* New Password */}
          <div>
            <label
              htmlFor="forgot-new-password"
              className="mb-1.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-800"
            >
              <LockIcon className="h-3.5 w-3.5 text-emerald-700" />
              <span>New Password</span>
            </label>
            <div className="relative">
              <input
                id="forgot-new-password"
                name="newPassword"
                type={showNewPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Enter new password (min 8 chars)"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showNewPassword ? <EyeIcon /> : <EyeOffIcon />}
              </button>
            </div>
          </div>

          {/* Confirm New Password */}
          <div>
            <label
              htmlFor="forgot-confirm-password"
              className="mb-1.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-800"
            >
              <LockIcon className="h-3.5 w-3.5 text-emerald-700" />
              <span>Confirm New Password</span>
            </label>
            <div className="relative">
              <input
                id="forgot-confirm-password"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Re-enter new password"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showConfirmPassword ? <EyeIcon /> : <EyeOffIcon />}
              </button>
            </div>
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                setStep("lookup");
                setError(null);
              }}
              className="h-11 rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#0A7A25] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#08631D] disabled:opacity-70 cursor-pointer"
            >
              <span>{isSubmitting ? "Resetting..." : "Reset Password"}</span>
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}

      {step === "done" && (
        <div className="mt-6">
          <Link
            href="/superadmin/login"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0A7A25] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#08631D]"
          >
            <span>Return to Log In</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      )}

      <p className="mt-5 text-center text-sm text-slate-500">
        Remembered your password?{" "}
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
