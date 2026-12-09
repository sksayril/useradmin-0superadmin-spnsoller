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

/** Mobile-style Customer Registration form with Identity Proof & Agent Referral Code. */
export function UserSignupForm() {
  const router = useRouter();
  const { setUserProfile } = useUserApp();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [identityType, setIdentityType] = useState<"Aadhaar" | "PAN" | "Voter ID">("Aadhaar");
  const [identityNumber, setIdentityNumber] = useState("");
  const [identityProofUrl, setIdentityProofUrl] = useState("");
  const [identityProofName, setIdentityProofName] = useState("");
  const [uploadingId, setUploadingId] = useState(false);
  const [referralCode, setReferralCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleIdentityUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingId(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "customer-kyc");
      const res = await fetch("/api/upload/s3", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        viewUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.viewUrl) {
        setError(data.error || "Failed to upload identity proof.");
        return;
      }
      setIdentityProofUrl(data.viewUrl);
      setIdentityProofName(file.name);
    } catch {
      setError("Network error uploading identity proof.");
    } finally {
      setUploadingId(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (phone.trim().length < 10) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }
    if (identityNumber.trim().length < 4) {
      setError("Please enter your identity proof number.");
      return;
    }
    if (!referralCode.trim()) {
      setError("Please enter your Agent Referral Code.");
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
      const res = await fetch("/api/user/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          city: city.trim(),
          address: address.trim(),
          identityType,
          identityNumber: identityNumber.trim(),
          identityProofUrl,
          referralCode: referralCode.trim(),
          password,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        customer?: { fullName: string; email: string };
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "Signup failed. Please try again.");
        return;
      }
      setUserProfile(fullName.trim(), email.trim());
      router.push("/user/home");
    } catch {
      setError("Network error during signup. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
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
          <div className="min-w-0 flex-1">
            <label
              htmlFor="user-signup-name"
              className="block text-[10.5px] font-medium text-slate-400"
            >
              Full Name *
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

        {/* Email & Phone */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus-within:border-emerald-600 focus-within:bg-white">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#15803D]">
              <MailIcon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <label className="block text-[10.5px] font-medium text-slate-400">
                Email *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-transparent text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus-within:border-emerald-600 focus-within:bg-white">
            <label className="block text-[10.5px] font-medium text-slate-400">
              Phone Number *
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full bg-transparent text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        </div>

        {/* City & Address */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 focus-within:border-emerald-600 focus-within:bg-white">
            <label className="block text-[10.5px] font-medium text-slate-400">
              City
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Kolkata"
              className="w-full bg-transparent text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 focus-within:border-emerald-600 focus-within:bg-white">
            <label className="block text-[10.5px] font-medium text-slate-400">
              Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Sector V, Salt Lake"
              className="w-full bg-transparent text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Identity Proof */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3 space-y-2.5">
          <p className="text-[11px] font-bold text-slate-700">
            Customer Identity Proof *
          </p>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={identityType}
              onChange={(e) =>
                setIdentityType(e.target.value as "Aadhaar" | "PAN" | "Voter ID")
              }
              className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800 focus:outline-none"
            >
              <option value="Aadhaar">Aadhaar Card</option>
              <option value="PAN">PAN Card</option>
              <option value="Voter ID">Voter ID</option>
            </select>
            <input
              type="text"
              value={identityNumber}
              onChange={(e) => setIdentityNumber(e.target.value)}
              placeholder="ID Number"
              className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed border-emerald-300 bg-white px-3 py-2 text-xs hover:bg-emerald-50/40">
            <span className="truncate text-slate-600">
              {uploadingId
                ? "Uploading..."
                : identityProofName || "Upload ID Photo (JPG/PNG/PDF)"}
            </span>
            <span className="shrink-0 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-[#0E7A26]">
              {uploadingId ? "..." : identityProofUrl ? "Uploaded ✓" : "Upload"}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => void handleIdentityUpload(e)}
              className="hidden"
            />
          </label>
        </div>

        {/* Agent Referral Code */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-2.5 focus-within:border-emerald-600 focus-within:bg-white">
          <label className="block text-[10.5px] font-bold uppercase tracking-wide text-[#0E7A26]">
            Agent Referral Code *
          </label>
          <input
            type="text"
            value={referralCode}
            onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
            placeholder="e.g. SPN-AGT-001"
            className="mt-0.5 w-full bg-transparent text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <p className="mt-0.5 text-[10px] text-slate-500">
            Enter the Field Sales Executive / Coordinator referral code.
          </p>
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
            placeholder="Create password (min 6 chars)"
            className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            {showPassword ? (
              <EyeOffIcon className="h-4 w-4" />
            ) : (
              <EyeIcon className="h-4 w-4" />
            )}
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
            placeholder="Confirm password"
            className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#0E7A26] text-sm font-bold text-white shadow-sm hover:bg-[#0A631D] disabled:opacity-60 cursor-pointer"
        >
          <span>{isSubmitting ? "Creating Account..." : "Create Customer Account"}</span>
          <ArrowRightIcon className="h-4 w-4" />
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-slate-500">
        Already have an account?{" "}
        <Link
          href="/user/login"
          className="font-bold text-[#0E7A26] hover:underline"
        >
          Sign In
        </Link>
      </p>
    </div>
  );
}
