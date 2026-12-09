"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  UserIcon,
} from "@/components/superadmin/auth/AuthIcons";

interface PublicBranch {
  id: string;
  name: string;
  code: string;
  city: string;
  state: string;
  adminName: string;
}

interface UploadedDoc {
  url: string;
  key: string;
  name: string;
}

interface SubmittedApplication {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  branchName: string;
  branchCode: string;
}

function S3DocUploadField({
  label,
  required = false,
  folder,
  value,
  onUploaded,
}: {
  label: string;
  required?: boolean;
  folder: string;
  value: UploadedDoc | null;
  onUploaded: (doc: UploadedDoc) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      const res = await fetch("/api/upload/s3", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        key?: string;
        viewUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.viewUrl || !data.key) {
        setUploadError(data.error || "Upload failed. Please try again.");
        return;
      }
      onUploaded({ url: data.viewUrl, key: data.key, name: file.name });
    } catch {
      setUploadError("Network error uploading document to AWS S3.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-slate-700">
          {label} {required && <span className="text-red-500">*</span>}
        </span>
        {value && (
          <a
            href={value.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10.5px] font-bold text-[#15803D] hover:underline"
          >
            Uploaded ✓ View
          </a>
        )}
      </div>

      <label className="mt-2 flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-dashed border-emerald-300 bg-white px-3 py-2 text-xs hover:bg-emerald-50/40">
        <span className="truncate text-slate-600">
          {uploading
            ? "Uploading to AWS S3..."
            : value
            ? value.name
            : "Choose JPG, PNG, or PDF"}
        </span>
        <span className="shrink-0 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-[#0E7A26]">
          {uploading ? "..." : value ? "Replace" : "Upload"}
        </span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={(e) => void handleFileChange(e)}
          className="hidden"
        />
      </label>

      {uploadError && (
        <p className="mt-1 text-[10.5px] font-medium text-red-600">
          {uploadError}
        </p>
      )}
    </div>
  );
}

/**
 * 3-Step Agent / Coordinator Self-Signup Wizard with Branch Selection,
 * AWS S3 PAN/Aadhaar KYC upload, and Bank Account details submission.
 */
export function AgentSignupForm() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [branches, setBranches] = useState<PublicBranch[]>([]);
  const [loadingBranches, setLoadingBranches] = useState(true);

  // Step 1: Basic Info + Branch
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [designation, setDesignation] = useState("Solar Field Coordinator");
  const [branchId, setBranchId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Step 2: PAN & Aadhaar KYC + Photo
  const [panNumber, setPanNumber] = useState("");
  const [panDoc, setPanDoc] = useState<UploadedDoc | null>(null);
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [aadhaarFrontDoc, setAadhaarFrontDoc] = useState<UploadedDoc | null>(
    null
  );
  const [aadhaarBackDoc, setAadhaarBackDoc] = useState<UploadedDoc | null>(
    null
  );
  const [photoDoc, setPhotoDoc] = useState<UploadedDoc | null>(null);

  // Step 3: Bank Account Details
  const [bankAccountHolder, setBankAccountHolder] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [confirmAccountNumber, setConfirmAccountNumber] = useState("");
  const [bankIfscCode, setBankIfscCode] = useState("");
  const [chequeDoc, setChequeDoc] = useState<UploadedDoc | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedApplication | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/branches/public", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as { branches?: PublicBranch[] };
        if (!cancelled && res.ok && data.branches) {
          setBranches(data.branches);
          if (data.branches.length > 0) {
            setBranchId(data.branches[0].id);
          }
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingBranches(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedBranch = branches.find((b) => b.id === branchId);

  const validateStep1 = (): boolean => {
    setError(null);
    if (fullName.trim().length < 2) {
      setError("Please enter your full name (min 2 characters).");
      return false;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return false;
    }
    if (phone.replace(/\D/g, "").length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return false;
    }
    if (!branchId) {
      setError("Please select the branch you want to apply under.");
      return false;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return false;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return false;
    }
    if (!bankAccountHolder.trim()) {
      setBankAccountHolder(fullName.trim());
    }
    return true;
  };

  const validateStep2 = (): boolean => {
    setError(null);
    const cleanPan = panNumber.trim().toUpperCase();
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(cleanPan)) {
      setError("Please enter a valid 10-character PAN number (e.g. ABCDE1234F).");
      return false;
    }
    if (!panDoc) {
      setError("Please upload your PAN Card image/PDF.");
      return false;
    }
    const cleanUid = aadhaarNumber.replace(/\s+/g, "");
    if (!/^\d{12}$/.test(cleanUid)) {
      setError("Please enter a valid 12-digit Aadhaar number.");
      return false;
    }
    if (!aadhaarFrontDoc) {
      setError("Please upload your Aadhaar Card front document.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const cleanAcc = bankAccountNumber.replace(/\s+/g, "");
    const cleanConfirmAcc = confirmAccountNumber.replace(/\s+/g, "");
    const cleanIfsc = bankIfscCode.trim().toUpperCase();

    if (bankAccountHolder.trim().length < 2 || bankName.trim().length < 2) {
      setError("Please enter Bank Account Holder Name and Bank Name.");
      return;
    }
    if (!/^\d{9,18}$/.test(cleanAcc)) {
      setError("Please enter a valid Bank Account Number (9–18 digits).");
      return;
    }
    if (cleanAcc !== cleanConfirmAcc) {
      setError("Bank Account Numbers do not match.");
      return;
    }
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(cleanIfsc)) {
      setError("Please enter a valid 11-character IFSC Code (e.g. SBIN0001234).");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/agent/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          city: city.trim(),
          designation,
          branchId,
          password,
          panNumber: panNumber.trim().toUpperCase(),
          panCardUrl: panDoc?.url || "",
          panCardKey: panDoc?.key || "",
          aadhaarNumber: aadhaarNumber.replace(/\s+/g, ""),
          aadhaarFrontUrl: aadhaarFrontDoc?.url || "",
          aadhaarFrontKey: aadhaarFrontDoc?.key || "",
          aadhaarBackUrl: aadhaarBackDoc?.url || "",
          aadhaarBackKey: aadhaarBackDoc?.key || "",
          profilePhotoUrl: photoDoc?.url || "",
          profilePhotoKey: photoDoc?.key || "",
          bankAccountHolder: bankAccountHolder.trim(),
          bankName: bankName.trim(),
          bankAccountNumber: cleanAcc,
          bankIfscCode: cleanIfsc,
          cancelledChequeUrl: chequeDoc?.url || "",
          cancelledChequeKey: chequeDoc?.key || "",
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        application?: SubmittedApplication;
        error?: string;
      };

      if (!response.ok || !data.application) {
        setError(data.error || "Unable to submit Agent registration request.");
        return;
      }

      setSubmitted(data.application);
    } catch {
      setError("Network error while submitting registration request.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/75 p-5 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0E7A26] text-xl font-bold text-white shadow-sm">
          ✓
        </div>
        <div>
          <h3 className="text-base font-extrabold text-slate-900">
            Application Submitted for Approval
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Your KYC (PAN, Aadhaar &amp; Bank Details) request has been sent to{" "}
            <strong className="text-[#0E7A26]">
              {submitted.branchName} ({submitted.branchCode})
            </strong>{" "}
            &amp; Super Admin.
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-white p-3 text-xs space-y-1">
          <p className="text-slate-500">Request Reference ID</p>
          <p className="font-mono text-sm font-extrabold text-[#0E7A26]">
            {submitted.employeeCode}
          </p>
          <p className="text-[11px] text-slate-500">
            Once approved, log in at Agent Login using{" "}
            <strong>{submitted.email}</strong>
          </p>
        </div>

        <Link
          href="/agent/login"
          className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#0E7A26] text-xs font-bold text-white shadow-sm hover:bg-[#0A611D]"
        >
          Go to Agent Login →
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* 3-Step Progress Indicator */}
      <div className="mb-4 grid grid-cols-3 gap-1.5">
        {[
          { num: 1 as const, label: "1. Branch & Info" },
          { num: 2 as const, label: "2. PAN & Aadhaar" },
          { num: 3 as const, label: "3. Bank & Submit" },
        ].map((item) => {
          const active = step === item.num;
          const done = step > item.num;
          return (
            <button
              key={item.num}
              type="button"
              onClick={() => {
                if (item.num < step) setStep(item.num);
              }}
              className={`rounded-xl border px-2 py-2 text-center text-[10.5px] font-bold transition-colors ${
                active
                  ? "border-[#0E7A26] bg-[#0E7A26] text-white shadow-xs"
                  : done
                  ? "border-emerald-200 bg-emerald-50 text-[#0E7A26] cursor-pointer"
                  : "border-slate-200 bg-slate-50 text-slate-400"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        {step === 1 && (
          <>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus-within:border-emerald-600 focus-within:bg-white">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#15803D]">
                <UserIcon className="h-4 w-4" />
              </div>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name *"
                className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus-within:border-emerald-600 focus-within:bg-white">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#15803D]">
                <MailIcon className="h-4 w-4" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address *"
                className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Mobile Number *"
                className="h-11 w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City / Area"
                className="h-11 w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            {/* Select Target Branch */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/45 px-3.5 py-2.5">
              <label
                htmlFor="agent-signup-branch"
                className="block text-[10px] font-bold uppercase tracking-wide text-[#0E7A26]"
              >
                Select Branch to Join *
              </label>
              <select
                id="agent-signup-branch"
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                disabled={loadingBranches}
                className="mt-1 w-full bg-transparent text-sm font-bold text-slate-900 focus:outline-none"
              >
                {loadingBranches ? (
                  <option value="">Loading active branches...</option>
                ) : branches.length === 0 ? (
                  <option value="">No active branches found</option>
                ) : (
                  branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.code}) — {b.city}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2">
              <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Role / Designation
              </label>
              <select
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="mt-0.5 w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none"
              >
                <option value="Field Sales Agent">Field Sales Agent</option>
                <option value="Site Survey Agent">Site Survey Agent</option>
                <option value="Office Employee">Office Employee</option>
                <option value="Solar Field Coordinator">
                  Solar Field Coordinator
                </option>
                <option value="Senior Solar Coordinator">
                  Senior Solar Coordinator
                </option>
              </select>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus-within:border-emerald-600 focus-within:bg-white">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#15803D]">
                <LockIcon className="h-4 w-4" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create Password (min 6 chars) *"
                className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeIcon /> : <EyeOffIcon />}
              </button>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus-within:border-emerald-600 focus-within:bg-white">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#15803D]">
                <LockIcon className="h-4 w-4" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password *"
                className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                if (validateStep1()) setStep(2);
              }}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F7A29] via-[#16A34A] to-[#22C55E] text-sm font-bold text-white shadow-md shadow-emerald-600/20 cursor-pointer"
            >
              <span>Next: PAN &amp; Aadhaar KYC</span>
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                PAN Card Number *
              </label>
              <input
                type="text"
                maxLength={10}
                value={panNumber}
                onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                placeholder="ABCDE1234F"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-sm font-bold uppercase text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <S3DocUploadField
              label="Upload PAN Card Image / PDF"
              required
              folder="pan"
              value={panDoc}
              onUploaded={setPanDoc}
            />

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Aadhaar Card Number (12 digits) *
              </label>
              <input
                type="text"
                maxLength={14}
                value={aadhaarNumber}
                onChange={(e) =>
                  setAadhaarNumber(e.target.value.replace(/[^\d\s]/g, ""))
                }
                placeholder="1234 5678 9012"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-sm font-bold text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <S3DocUploadField
                label="Aadhaar Front"
                required
                folder="aadhaar"
                value={aadhaarFrontDoc}
                onUploaded={setAadhaarFrontDoc}
              />
              <S3DocUploadField
                label="Aadhaar Back"
                folder="aadhaar"
                value={aadhaarBackDoc}
                onUploaded={setAadhaarBackDoc}
              />
            </div>

            <S3DocUploadField
              label="Passport Photo (for ID Card)"
              folder="photo"
              value={photoDoc}
              onUploaded={setPhotoDoc}
            />

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep(1);
                }}
                className="h-11 rounded-2xl border border-slate-200 bg-white text-xs font-bold text-slate-700 cursor-pointer"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => {
                  if (validateStep2()) setStep(3);
                }}
                className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-[#0E7A26] text-xs font-bold text-white cursor-pointer"
              >
                <span>Next: Bank Details</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Account Holder Name *
              </label>
              <input
                type="text"
                value={bankAccountHolder}
                onChange={(e) => setBankAccountHolder(e.target.value)}
                placeholder="Name as in Bank Passbook"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Bank Name *
                </label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="e.g. SBI / HDFC"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  IFSC Code *
                </label>
                <input
                  type="text"
                  maxLength={11}
                  value={bankIfscCode}
                  onChange={(e) => setBankIfscCode(e.target.value.toUpperCase())}
                  placeholder="SBIN0001234"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm font-bold uppercase text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Bank Account Number *
              </label>
              <input
                type="text"
                value={bankAccountNumber}
                onChange={(e) =>
                  setBankAccountNumber(e.target.value.replace(/\D/g, ""))
                }
                placeholder="Enter 9–18 digit account number"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-sm font-bold text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Confirm Account Number *
              </label>
              <input
                type="text"
                value={confirmAccountNumber}
                onChange={(e) =>
                  setConfirmAccountNumber(e.target.value.replace(/\D/g, ""))
                }
                placeholder="Re-enter account number"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-sm font-bold text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <S3DocUploadField
              label="Cancelled Cheque / Passbook (Optional)"
              folder="bank"
              value={chequeDoc}
              onUploaded={setChequeDoc}
            />

            {selectedBranch && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-[11px] text-emerald-900">
                Request will be routed to{" "}
                <strong>
                  {selectedBranch.name} ({selectedBranch.code})
                </strong>{" "}
                &amp; Super Admin for KYC approval.
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep(2);
                }}
                className="h-11 rounded-2xl border border-slate-200 bg-white text-xs font-bold text-slate-700 cursor-pointer"
              >
                ← Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#0F7A29] via-[#16A34A] to-[#22C55E] text-xs font-bold text-white shadow-md shadow-emerald-600/20 disabled:opacity-65 cursor-pointer"
              >
                <span>{submitting ? "Submitting..." : "Submit KYC Request"}</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </>
        )}
      </form>

      <p className="mt-4 text-center text-xs text-slate-600">
        Already approved?{" "}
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
