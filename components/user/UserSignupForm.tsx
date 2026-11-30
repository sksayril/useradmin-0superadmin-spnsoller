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
import { useUserApp } from "./UserAppContext";
import { AppleIcon, FacebookIcon, GoogleIcon } from "./UserIcons";

/** Mobile-style User Registration form routing into /user/home on completion. */
export function UserSignupForm() {
  const router = useRouter();
  const { setUserProfile } = useUserApp();

  const [fullName, setFullName] = useState("");
  const [identifier, setIdentifier] = useState("");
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
      setUserProfile(fullName.trim(), identifier.trim());
      await new Promise((resolve) => setTimeout(resolve, 250));
      router.push("/user/home");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSocialSignup = async () => {
    setUserProfile("Sayril Amed", "sayril@cripcccode.tech");
    router.push("/user/home");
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
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus-within:border-emerald-600 focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-500/15">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#15803D]">
            <UserIcon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <label
              htmlFor="user-signup-name"
              className="block text-[10.5px] font-medium text-slate-400"
            >
              Full Name
            </label>
            <input
              id="user-signup-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Sayril Amed"
              className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Email or Phone */}
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus-within:border-emerald-600 focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-500/15">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#15803D]">
            <MailIcon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <label
              htmlFor="user-signup-id"
              className="block text-[10.5px] font-medium text-slate-400"
            >
              Email or Phone Number
            </label>
            <input
              id="user-signup-id"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="sayril@cripcccode.tech"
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
            <label htmlFor="user-signup-password" className="sr-only">
              Password
            </label>
            <input
              id="user-signup-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create password"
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

        {/* Confirm Password */}
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus-within:border-emerald-600 focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-500/15">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#15803D]">
            <LockIcon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <label htmlFor="user-signup-confirm" className="sr-only">
              Confirm Password
            </label>
            <input
              id="user-signup-confirm"
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm password"
              className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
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

      {/* Divider */}
      <div className="my-4 flex items-center gap-3 text-[11px] font-medium text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        <span>Or Sign Up With</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      {/* Social Buttons */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => void handleSocialSignup()}
          aria-label="Sign up with Google"
          className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-2xs transition-colors hover:bg-slate-50 cursor-pointer"
        >
          <GoogleIcon />
        </button>
        <button
          type="button"
          onClick={() => void handleSocialSignup()}
          aria-label="Sign up with Apple"
          className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-900 shadow-2xs transition-colors hover:bg-slate-50 cursor-pointer"
        >
          <AppleIcon />
        </button>
        <button
          type="button"
          onClick={() => void handleSocialSignup()}
          aria-label="Sign up with Facebook"
          className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-2xs transition-colors hover:bg-slate-50 cursor-pointer"
        >
          <FacebookIcon />
        </button>
      </div>

      <p className="mt-4 text-center text-xs text-slate-600">
        Already have an account?{" "}
        <Link
          href="/user/login"
          className="font-bold text-[#15803D] hover:underline"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
