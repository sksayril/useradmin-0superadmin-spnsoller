"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  DEMO_AGENT_PROFILE,
  INITIAL_ATTENDANCE_LOG,
  MONTHLY_TARGET_SUMMARY,
  MONTH_ACTIVITY_METRICS,
} from "@/lib/agent-dummy-data";

export interface AgentSessionProfile {
  name: string;
  email: string;
  phone: string;
  city: string;
  branch: string;
  branchCode: string;
  branchAdminName: string;
  agentCode: string;
  designation: string;
  initials: string;
  monthlyTarget: number;
  achievedAmount: number;
  totalSales: number;
  totalOrders: number;
  branchTarget: number;
  branchAchieved: number;
  baseSalary: number;
  commissionPercent: number;
  joiningDate: string;
  joiningLetterStatus: "Issued" | "Not Issued";
  joiningLetterNumber: string;
  joiningLetterIssuedAt: string | null;
  joiningLetterRemarks: string;
  profilePhotoUrl: string;
  isBranchLinked: boolean;
}

export interface AttendanceRow {
  date: string;
  checkIn: string;
  checkOut: string;
  status: string;
}

interface ServerAgentPayload {
  isDemo?: boolean;
  authenticated?: boolean;
  agent?: {
    coordinatorId?: string;
    employeeCode?: string;
    fullName?: string;
    email?: string;
    phone?: string;
    city?: string;
    designation?: string;
    branchCode?: string;
    branchName?: string;
    monthlyTarget?: number;
    achievedAmount?: number;
    totalSalesCount?: number;
    totalOrdersCount?: number;
    walletBalance?: number;
    baseSalary?: number;
    commissionPercent?: number;
    joiningDate?: string;
    joiningLetterStatus?: string;
    joiningLetterNumber?: string;
    joiningLetterIssuedAt?: string | null;
    joiningLetterRemarks?: string;
    profilePhotoUrl?: string;
  };
  branch?: {
    code?: string;
    name?: string;
    adminName?: string;
    monthlyTarget?: number;
    monthlyAchieved?: number;
  };
}

interface AgentAppContextValue {
  agent: AgentSessionProfile;
  walletBalance: number;
  checkInTime: string;
  checkOutTime: string;
  meetingsCount: number;
  newLeadsCount: number;
  followUpsCount: number;
  attendanceLog: AttendanceRow[];
  toastMessage: string | null;
  setAgentProfile: (name: string, emailOrPhone: string, branch?: string) => void;
  hydrateFromServerPayload: (payload: ServerAgentPayload) => void;
  refreshAgentFromServer: () => Promise<void>;
  logSolarSale: (input: { title: string; amount: number; kw: number }) => Promise<boolean>;
  logoutAgent: () => Promise<void>;
  addMoney: (amount: number) => void;
  markCheckOut: () => void;
  addQuickLead: () => void;
  clearToast: () => void;
}

const AgentAppContext = createContext<AgentAppContextValue | null>(null);

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const DEFAULT_AGENT_PROFILE: AgentSessionProfile = {
  name: DEMO_AGENT_PROFILE.name,
  email: DEMO_AGENT_PROFILE.email,
  phone: DEMO_AGENT_PROFILE.phone,
  city: "Kolkata",
  branch: DEMO_AGENT_PROFILE.branch,
  branchCode: "KOL-01",
  branchAdminName: "Arjun Chatterjee",
  agentCode: DEMO_AGENT_PROFILE.agentCode,
  designation: "Solar Field Coordinator",
  initials: DEMO_AGENT_PROFILE.initials,
  monthlyTarget: MONTHLY_TARGET_SUMMARY.targetAmount,
  achievedAmount: MONTHLY_TARGET_SUMMARY.achievedAmount,
  totalSales: MONTHLY_TARGET_SUMMARY.totalSales,
  totalOrders: MONTHLY_TARGET_SUMMARY.totalOrders,
  branchTarget: 600000,
  branchAchieved: 420000,
  baseSalary: 20000,
  commissionPercent: 3.5,
  joiningDate: "2026-10-15",
  joiningLetterStatus: "Issued",
  joiningLetterNumber: "SPN/JL/2026/DEMO-101",
  joiningLetterIssuedAt: "2026-10-15T09:00:00.000Z",
  joiningLetterRemarks:
    "Authorized Solar Sales & Field Coordinator for rooftop solar surveys, PM Surya Ghar onboarding, and branch customer follow-ups.",
  profilePhotoUrl: "",
  isBranchLinked: false,
};

export function AgentAppProvider({ children }: { children: React.ReactNode }) {
  const [agent, setAgent] = useState<AgentSessionProfile>(DEFAULT_AGENT_PROFILE);
  const [walletBalance, setWalletBalance] = useState<number>(
    DEMO_AGENT_PROFILE.initialWalletBalance
  );
  const [checkInTime] = useState("09:02 AM");
  const [checkOutTime, setCheckOutTime] = useState("--");
  const [meetingsCount, setMeetingsCount] = useState(3);
  const [newLeadsCount, setNewLeadsCount] = useState<number>(
    MONTH_ACTIVITY_METRICS.newLeads
  );
  const [followUpsCount] = useState<number>(MONTH_ACTIVITY_METRICS.followUps);
  const [attendanceLog, setAttendanceLog] = useState<AttendanceRow[]>(
    INITIAL_ATTENDANCE_LOG
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  const hydrateFromServerPayload = useCallback((payload: ServerAgentPayload) => {
    if (!payload.agent || payload.isDemo) {
      setAgent(DEFAULT_AGENT_PROFILE);
      setWalletBalance(DEMO_AGENT_PROFILE.initialWalletBalance);
      return;
    }

    const a = payload.agent;
    const b = payload.branch;
    const cleanName = a.fullName?.trim() || DEMO_AGENT_PROFILE.name;

    setAgent({
      name: cleanName,
      email: a.email || "",
      phone: a.phone || "",
      city: a.city || "West Bengal",
      branch: b?.name || a.branchName || DEMO_AGENT_PROFILE.branch,
      branchCode: b?.code || a.branchCode || "BR-01",
      branchAdminName: b?.adminName || "Branch Admin",
      agentCode: a.employeeCode || DEMO_AGENT_PROFILE.agentCode,
      designation: a.designation || "Solar Field Coordinator",
      initials: makeInitials(cleanName),
      monthlyTarget: a.monthlyTarget ?? 250000,
      achievedAmount: a.achievedAmount ?? 0,
      totalSales: a.totalSalesCount ?? 0,
      totalOrders: a.totalOrdersCount ?? 0,
      branchTarget: b?.monthlyTarget ?? 500000,
      branchAchieved: b?.monthlyAchieved ?? 0,
      baseSalary: a.baseSalary ?? 18000,
      commissionPercent: a.commissionPercent ?? 3.5,
      joiningDate: a.joiningDate || "2026-12-01",
      joiningLetterStatus:
        a.joiningLetterStatus === "Issued" ? "Issued" : "Not Issued",
      joiningLetterNumber: a.joiningLetterNumber || "",
      joiningLetterIssuedAt: a.joiningLetterIssuedAt ?? null,
      joiningLetterRemarks:
        a.joiningLetterRemarks ||
        "Responsible for rooftop solar customer surveys, PM Surya Ghar subsidy guidance, and branch installations.",
      profilePhotoUrl: a.profilePhotoUrl || "",
      isBranchLinked: true,
    });

    if (typeof a.walletBalance === "number") {
      setWalletBalance(a.walletBalance);
    }
  }, []);

  const refreshAgentFromServer = useCallback(async () => {
    try {
      const res = await fetch("/api/agent/me", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as ServerAgentPayload;
      if (data.authenticated && data.agent) {
        hydrateFromServerPayload(data);
      }
    } catch {
      // Keep existing client state if offline
    }
  }, [hydrateFromServerPayload]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/agent/me", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as ServerAgentPayload;
        if (!cancelled && data.authenticated && data.agent) {
          hydrateFromServerPayload(data);
        }
      })
      .catch(() => {
        // Ignore offline errors
      });
    return () => {
      cancelled = true;
    };
  }, [hydrateFromServerPayload]);

  const setAgentProfile = (
    name: string,
    emailOrPhone: string,
    branch: string = DEMO_AGENT_PROFILE.branch
  ) => {
    const cleanName = name.trim() || DEMO_AGENT_PROFILE.name;
    const isEmail = emailOrPhone.includes("@");
    setAgent((prev) => ({
      ...prev,
      name: cleanName,
      email: isEmail ? emailOrPhone.trim() : prev.email,
      phone: isEmail ? prev.phone : emailOrPhone.trim(),
      branch: branch.trim() || prev.branch,
      initials: makeInitials(cleanName),
    }));
  };

  const logSolarSale = async (input: {
    title: string;
    amount: number;
    kw: number;
  }): Promise<boolean> => {
    if (!agent.isBranchLinked) {
      const comm = Math.round(input.amount * (agent.commissionPercent / 100));
      setAgent((prev) => ({
        ...prev,
        achievedAmount: prev.achievedAmount + input.amount,
        branchAchieved: prev.branchAchieved + input.amount,
        totalSales: prev.totalSales + 1,
        totalOrders: prev.totalOrders + 1,
      }));
      setWalletBalance((prev) => prev + comm);
      showToast(
        `Sale recorded! +₹${comm.toLocaleString("en-IN")} commission added.`
      );
      return true;
    }

    try {
      const res = await fetch("/api/agent/log-sale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const json = (await res.json()) as {
        error?: string;
        commissionEarned?: number;
        agent?: {
          achievedAmount: number;
          totalSalesCount: number;
          totalOrdersCount: number;
          walletBalance: number;
        };
        branch?: {
          monthlyTarget: number;
          monthlyAchieved: number;
        };
      };
      if (!res.ok) {
        showToast(json.error || "Unable to record sale.");
        return false;
      }

      if (json.agent && json.branch) {
        setAgent((prev) => ({
          ...prev,
          achievedAmount: json.agent!.achievedAmount,
          totalSales: json.agent!.totalSalesCount,
          totalOrders: json.agent!.totalOrdersCount,
          branchTarget: json.branch!.monthlyTarget,
          branchAchieved: json.branch!.monthlyAchieved,
        }));
        setWalletBalance(json.agent.walletBalance);
      } else {
        await refreshAgentFromServer();
      }

      showToast(
        `Sale synced to ${agent.branchCode}! +₹${(
          json.commissionEarned ?? 0
        ).toLocaleString("en-IN")} commission.`
      );
      return true;
    } catch {
      showToast("Network error while logging solar sale.");
      return false;
    }
  };

  const logoutAgent = async () => {
    try {
      await fetch("/api/agent/logout", { method: "POST" });
    } catch {
      // Ignore network errors
    }
    setAgent(DEFAULT_AGENT_PROFILE);
    setWalletBalance(DEMO_AGENT_PROFILE.initialWalletBalance);
  };

  const addMoney = (amount: number) => {
    if (amount <= 0) return;
    setWalletBalance((prev) => prev + amount);
    showToast(`₹${amount.toLocaleString("en-IN")} added to Agent Wallet`);
  };

  const markCheckOut = () => {
    const nowLabel = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setCheckOutTime(nowLabel);
    setAttendanceLog((prev) =>
      prev.map((row, idx) =>
        idx === 0 ? { ...row, checkOut: nowLabel, status: "Completed" } : row
      )
    );
    showToast(`Checked out at ${nowLabel}`);
  };

  const addQuickLead = () => {
    setNewLeadsCount((prev) => prev + 1);
    setMeetingsCount((prev) => prev + 1);
    showToast("New field lead & client meeting logged");
  };

  return (
    <AgentAppContext.Provider
      value={{
        agent,
        walletBalance,
        checkInTime,
        checkOutTime,
        meetingsCount,
        newLeadsCount,
        followUpsCount,
        attendanceLog,
        toastMessage,
        setAgentProfile,
        hydrateFromServerPayload,
        refreshAgentFromServer,
        logSolarSale,
        logoutAgent,
        addMoney,
        markCheckOut,
        addQuickLead,
        clearToast: () => setToastMessage(null),
      }}
    >
      {children}
    </AgentAppContext.Provider>
  );
}

export function useAgentApp() {
  const ctx = useContext(AgentAppContext);
  if (!ctx) {
    throw new Error("useAgentApp must be used inside AgentAppProvider");
  }
  return ctx;
}
