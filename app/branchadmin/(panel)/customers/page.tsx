"use client";

import React, { useCallback, useEffect, useState } from "react";

interface CustomerRow {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  identityType: string;
  identityNumber: string;
  referralCode: string;
  referredByAgentName: string;
  assignedPanelName: string;
  assignedPanelKw: number;
  installationStatus: string;
  installationAgentId: string;
  installationAgentName: string;
  installationPhotoUrl: string;
  installationNotes: string;
}

interface CoordinatorOption {
  id: string;
  fullName: string;
  employeeCode: string;
  designation: string;
}

const STEPS = [
  "Pending",
  "Panel Assigned",
  "Agent Assigned",
  "Verification Pending",
  "Completed",
];

export default function BranchAdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [coordinators, setCoordinators] = useState<CoordinatorOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [panelDrafts, setPanelDrafts] = useState<
    Record<string, { name: string; kw: string }>
  >({});
  const [agentDrafts, setAgentDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [custRes, coordRes] = await Promise.all([
        fetch("/api/branchadmin/customers", { cache: "no-store" }),
        fetch("/api/branchadmin/coordinators", { cache: "no-store" }),
      ]);
      const custData = (await custRes.json()) as { customers?: CustomerRow[] };
      const coordData = (await coordRes.json()) as {
        coordinators?: CoordinatorOption[];
      };
      setCustomers(custData.customers ?? []);
      setCoordinators(coordData.coordinators ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const runAction = async (
    customerId: string,
    payload: Record<string, unknown>,
    successMsg: string
  ) => {
    setBusyId(customerId);
    setMessage(null);
    try {
      const res = await fetch("/api/branchadmin/customers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId, ...payload }),
      });
      if (res.ok) {
        setMessage(successMsg);
        await loadData();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">
          Branch Customers &amp; Solar Installations
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Track customers signed up via your branch agents, assign solar panels,
          assign installation agents, and approve completed installations.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-[#0E7A26]">
          {message}
        </div>
      )}

      {loading ? (
        <p className="text-xs text-slate-500">Loading customers...</p>
      ) : customers.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-xs text-slate-500">
          No customers have signed up under your branch agents yet.
        </div>
      ) : (
        <div className="space-y-4">
          {customers.map((c) => {
            const stepIndex = Math.max(0, STEPS.indexOf(c.installationStatus));
            const draftPanel = panelDrafts[c.id] ?? {
              name: c.assignedPanelName || "SPN 540W Mono PERC",
              kw: String(c.assignedPanelKw || 3),
            };
            const draftAgent =
              agentDrafts[c.id] ?? c.installationAgentId ?? "";

            return (
              <div
                key={c.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-extrabold text-slate-900">
                      {c.fullName}{" "}
                      <span className="text-xs font-semibold text-slate-500">
                        ({c.phone})
                      </span>
                    </h2>
                    <p className="text-xs text-slate-500">
                      {c.email} · {c.city || "N/A"} · {c.identityType}:{" "}
                      {c.identityNumber}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-[#0E7A26]">
                      Referred by: {c.referredByAgentName} ({c.referralCode})
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-[#0E7A26]">
                    {c.installationStatus}
                  </span>
                </div>

                {/* Step-by-Step Progress */}
                <div className="grid grid-cols-5 gap-1.5 text-center text-[10px]">
                  {STEPS.map((step, idx) => {
                    const done = idx <= stepIndex;
                    return (
                      <div
                        key={step}
                        className={`rounded-lg px-2 py-1.5 font-bold ${
                          done
                            ? "bg-[#0E7A26] text-white"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {idx + 1}. {step}
                      </div>
                    );
                  })}
                </div>

                {/* Actions */}
                <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 md:grid-cols-3">
                  {/* 1. Assign Solar Panel */}
                  <div className="space-y-1.5 rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-bold text-slate-700">
                      1. Assign Solar Panel
                    </p>
                    <input
                      type="text"
                      value={draftPanel.name}
                      onChange={(e) =>
                        setPanelDrafts((p) => ({
                          ...p,
                          [c.id]: { ...draftPanel, name: e.target.value },
                        }))
                      }
                      placeholder="Panel Model"
                      className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs"
                    />
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min={1}
                        value={draftPanel.kw}
                        onChange={(e) =>
                          setPanelDrafts((p) => ({
                            ...p,
                            [c.id]: { ...draftPanel, kw: e.target.value },
                          }))
                        }
                        placeholder="kW"
                        className="h-8 w-20 rounded-lg border border-slate-200 bg-white px-2 text-xs"
                      />
                      <button
                        type="button"
                        disabled={busyId === c.id}
                        onClick={() =>
                          void runAction(
                            c.id,
                            {
                              action: "assign_panel",
                              assignedPanelName: draftPanel.name,
                              assignedPanelKw: Number(draftPanel.kw) || 3,
                            },
                            `Solar panel assigned to ${c.fullName}.`
                          )
                        }
                        className="flex-1 rounded-lg bg-[#0E7A26] px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                      >
                        Assign Panel
                      </button>
                    </div>
                  </div>

                  {/* 2. Assign Installation Agent */}
                  <div className="space-y-1.5 rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-bold text-slate-700">
                      2. Assign Installation Agent
                    </p>
                    <select
                      value={draftAgent}
                      onChange={(e) =>
                        setAgentDrafts((p) => ({
                          ...p,
                          [c.id]: e.target.value,
                        }))
                      }
                      className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs"
                    >
                      <option value="">Select Agent...</option>
                      {coordinators.map((ag) => (
                        <option key={ag.id} value={ag.id}>
                          {ag.fullName} ({ag.designation})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={busyId === c.id || !draftAgent}
                      onClick={() =>
                        void runAction(
                          c.id,
                          {
                            action: "assign_agent",
                            installationAgentId: draftAgent,
                          },
                          `Installation agent assigned for ${c.fullName}.`
                        )
                      }
                      className="w-full rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-white disabled:opacity-50 cursor-pointer"
                    >
                      Assign Agent
                    </button>
                  </div>

                  {/* 3. Approve Installation */}
                  <div className="flex flex-col justify-between space-y-1.5 rounded-xl bg-emerald-50/60 p-3">
                    <div>
                      <p className="text-[11px] font-bold text-slate-700">
                        3. Complete Installation
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {c.installationPhotoUrl
                          ? "Installation photo uploaded ✓"
                          : "Approve once installation is verified."}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={
                        busyId === c.id || c.installationStatus === "Completed"
                      }
                      onClick={() =>
                        void runAction(
                          c.id,
                          { action: "approve_installation" },
                          `Installation completed for ${c.fullName}.`
                        )
                      }
                      className="w-full rounded-lg bg-[#0E7A26] px-2.5 py-1.5 text-[11px] font-bold text-white disabled:opacity-50 cursor-pointer"
                    >
                      {c.installationStatus === "Completed"
                        ? "Completed ✓"
                        : "Approve & Complete"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
