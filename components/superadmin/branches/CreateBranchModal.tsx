"use client";

import React, { useState } from "react";
import type { BranchDTO, BranchStatus } from "@/lib/branch-types";
import { formatINR, formatMargin } from "@/lib/formatters";
import { EyeIcon, EyeOffIcon } from "../auth/AuthIcons";
import { CloseIcon } from "../panel/PanelIcons";

interface CreateBranchModalProps {
  open: boolean;
  onClose: () => void;
  initialBranch?: BranchDTO | null;
  onCreated?: (branch: BranchDTO) => void;
  onSaved?: (branch: BranchDTO, mode: "create" | "edit") => void;
}

/** Modal form to create or edit a branch persisted in MongoDB. */
export function CreateBranchModal({
  open,
  onClose,
  initialBranch = null,
  onCreated,
  onSaved,
}: CreateBranchModalProps) {
  const isEditing = Boolean(initialBranch);

  const [name, setName] = useState(initialBranch?.name ?? "");
  const [code, setCode] = useState(initialBranch?.code ?? "");
  const [city, setCity] = useState(initialBranch?.city ?? "");
  const [state, setState] = useState(initialBranch?.state ?? "West Bengal");
  const [address, setAddress] = useState(initialBranch?.address ?? "");
  const [phone, setPhone] = useState(initialBranch?.phone ?? "");
  const [email, setEmail] = useState(initialBranch?.email ?? "");
  const [adminName, setAdminName] = useState(
    initialBranch?.adminName && initialBranch.adminName !== "Unassigned"
      ? initialBranch.adminName
      : ""
  );
  const [adminEmail, setAdminEmail] = useState(
    initialBranch?.adminEmail ?? ""
  );
  const [adminPassword, setAdminPassword] = useState(
    initialBranch?.adminOriginalPassword ?? ""
  );
  const [showPassword, setShowPassword] = useState(false);
  const [monthlyTarget, setMonthlyTarget] = useState(
    String(initialBranch?.monthlyTarget ?? 500000)
  );
  const [agentsCount, setAgentsCount] = useState(
    String(initialBranch?.agentsCount ?? 0)
  );
  const [revenue, setRevenue] = useState(String(initialBranch?.revenue ?? 0));
  const [cost, setCost] = useState(String(initialBranch?.cost ?? 0));
  const [status, setStatus] = useState<BranchStatus>(
    initialBranch?.status ?? "Active"
  );
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!open) return null;

  const numericRevenue = Math.max(0, Number(revenue) || 0);
  const numericCost = Math.max(0, Number(cost) || 0);
  const previewPnl = numericRevenue - numericCost;
  const previewMargin =
    numericRevenue > 0 ? (previewPnl / numericRevenue) * 100 : 0;

  const resetForm = () => {
    setName("");
    setCode("");
    setCity("");
    setState("West Bengal");
    setAddress("");
    setPhone("");
    setEmail("");
    setAdminName("");
    setAdminEmail("");
    setAdminPassword("");
    setShowPassword(false);
    setMonthlyTarget("500000");
    setAgentsCount("0");
    setRevenue("0");
    setCost("0");
    setStatus("Active");
    setError(null);
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setError(null);
    onClose();
  };

  const handleGeneratePassword = () => {
    const cleanPrefix = (name.trim().replace(/[^a-zA-Z]/g, "").slice(0, 3) || "Spn");
    const cap = cleanPrefix.charAt(0).toUpperCase() + cleanPrefix.slice(1).toLowerCase();
    const digits = Math.floor(1000 + Math.random() * 9000);
    setAdminPassword(`${cap}@${digits}`);
    setShowPassword(true);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Branch name must be at least 2 characters.");
      return;
    }
    if (city.trim().length < 2) {
      setError("City is required.");
      return;
    }
    const cleanAdminName = adminName.trim();
    const cleanAdminEmail = (adminEmail.trim() || email.trim()).toLowerCase();
    const cleanAdminPassword = adminPassword.trim();

    if (!isEditing && (cleanAdminName || cleanAdminEmail) && !cleanAdminPassword) {
      setError("Please enter a Branch Admin password (min 4 chars) or click Auto-Generate.");
      return;
    }
    if (cleanAdminPassword && cleanAdminPassword.length < 4) {
      setError("Branch Admin password must be at least 4 characters.");
      return;
    }
    if (cleanAdminPassword && !cleanAdminEmail) {
      setError("Please enter a Branch Admin login email (or branch email).");
      return;
    }

    setIsSubmitting(true);
    try {
      const endpoint = isEditing
        ? `/api/superadmin/branches/${initialBranch!.id}`
        : "/api/superadmin/branches";
      const method = isEditing ? "PATCH" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          code: code.trim() || undefined,
          city: city.trim(),
          state: state.trim() || "West Bengal",
          address: address.trim(),
          phone: phone.trim(),
          email: email.trim(),
          adminName: cleanAdminName || "Unassigned",
          adminEmail: cleanAdminEmail,
          ...(cleanAdminPassword ? { adminPassword: cleanAdminPassword } : {}),
          monthlyTarget: Math.max(0, Number(monthlyTarget) || 500000),
          agentsCount: Math.max(0, Number(agentsCount) || 0),
          revenue: numericRevenue,
          cost: numericCost,
          status,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        branch?: BranchDTO;
      };

      if (!response.ok || !data.branch) {
        setError(
          data.error ||
            (isEditing ? "Unable to update branch." : "Unable to create branch.")
        );
        return;
      }

      const savedBranch = data.branch;
      if (!isEditing) {
        resetForm();
        onCreated?.(savedBranch);
      }
      onSaved?.(savedBranch, isEditing ? "edit" : "create");
      onClose();
    } catch {
      setError(
        isEditing
          ? "Network error while updating branch."
          : "Network error while creating branch."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-branch-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div>
            <h3
              id="create-branch-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              {isEditing ? "Edit Branch" : "Create New Branch"}
            </h3>
            <p className="text-xs text-slate-500">
              {isEditing
                ? "Update branch details and financials in MongoDB."
                : "Add a new branch directly to MongoDB."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5" noValidate>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="branch-name"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Branch Name *
              </label>
              <input
                id="branch-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Siliguri Central Branch"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="branch-code"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Branch Code
              </label>
              <input
                id="branch-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Auto (e.g. SIL-13)"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm uppercase text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="branch-city"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                City *
              </label>
              <input
                id="branch-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g., Siliguri"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="branch-state"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                State
              </label>
              <input
                id="branch-state"
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="West Bengal"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          {/* Branch Admin Credentials Section */}
          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/45 p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-emerald-900">
                Branch Admin Login Credentials
              </p>
              <button
                type="button"
                onClick={handleGeneratePassword}
                className="rounded-md border border-emerald-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
              >
                Auto-Generate Password
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="branch-admin"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Branch Admin Name
                </label>
                <input
                  id="branch-admin"
                  type="text"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  placeholder="e.g., Rohan Mukherjee"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="branch-status"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Status
                </label>
                <select
                  id="branch-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as BranchStatus)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                >
                  <option value="Active">Active</option>
                  <option value="Growing">Growing</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="branch-admin-email"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Branch Admin Login Email
                </label>
                <input
                  id="branch-admin-email"
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin.branch@spnsolar.com"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="branch-admin-password"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Branch Admin Password
                </label>
                <div className="relative">
                  <input
                    id="branch-admin-password"
                    type={showPassword ? "text" : "password"}
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder={
                      isEditing
                        ? "Set or update password"
                        : "Enter login password (min 4 chars)"
                    }
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-3 pr-10 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOffIcon className="h-4 w-4" />
                    ) : (
                      <EyeIcon className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="branch-phone"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Phone Number
              </label>
              <input
                id="branch-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98300 00000"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="branch-email"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Branch Email
              </label>
              <input
                id="branch-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="branch@cripcccode.com"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="branch-address"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Address
            </label>
            <input
              id="branch-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street address or landmark"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-4">
            <div>
              <label
                htmlFor="branch-agents"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Agents Count
              </label>
              <input
                id="branch-agents"
                type="number"
                min={0}
                value={agentsCount}
                onChange={(e) => setAgentsCount(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="branch-target"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Monthly Target (₹)
              </label>
              <input
                id="branch-target"
                type="number"
                min={0}
                value={monthlyTarget}
                onChange={(e) => setMonthlyTarget(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="branch-revenue"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Revenue (₹)
              </label>
              <input
                id="branch-revenue"
                type="number"
                min={0}
                value={revenue}
                onChange={(e) => setRevenue(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="branch-cost"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Cost (₹)
              </label>
              <input
                id="branch-cost"
                type="number"
                min={0}
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2.5 text-xs">
            <span className="font-medium text-slate-600">
              Calculated PnL:{" "}
              <strong className="text-[#0A8A2A]">{formatINR(previewPnl)}</strong>
            </span>
            <span className="font-medium text-slate-600">
              Margin:{" "}
              <strong className="text-slate-900">
                {formatMargin(previewMargin)}
              </strong>
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-[#0A8A2A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#086E21] disabled:opacity-65 cursor-pointer"
            >
              {isSubmitting
                ? isEditing
                  ? "Saving Changes..."
                  : "Creating Branch..."
                : isEditing
                ? "Save Changes"
                : "Create Branch"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
