"use client";

import React, { createContext, useContext, useState } from "react";
import {
  DEMO_AGENT_PROFILE,
  INITIAL_ATTENDANCE_LOG,
  MONTH_ACTIVITY_METRICS,
} from "@/lib/agent-dummy-data";

export interface AgentSessionProfile {
  name: string;
  email: string;
  phone: string;
  branch: string;
  agentCode: string;
  initials: string;
}

export interface AttendanceRow {
  date: string;
  checkIn: string;
  checkOut: string;
  status: string;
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

export function AgentAppProvider({ children }: { children: React.ReactNode }) {
  const [agent, setAgent] = useState<AgentSessionProfile>({
    name: DEMO_AGENT_PROFILE.name,
    email: DEMO_AGENT_PROFILE.email,
    phone: DEMO_AGENT_PROFILE.phone,
    branch: DEMO_AGENT_PROFILE.branch,
    agentCode: DEMO_AGENT_PROFILE.agentCode,
    initials: DEMO_AGENT_PROFILE.initials,
  });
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

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const setAgentProfile = (
    name: string,
    emailOrPhone: string,
    branch: string = DEMO_AGENT_PROFILE.branch
  ) => {
    const cleanName = name.trim() || DEMO_AGENT_PROFILE.name;
    const isEmail = emailOrPhone.includes("@");
    setAgent({
      name: cleanName,
      email: isEmail ? emailOrPhone.trim() : DEMO_AGENT_PROFILE.email,
      phone: isEmail ? DEMO_AGENT_PROFILE.phone : emailOrPhone.trim(),
      branch: branch.trim() || DEMO_AGENT_PROFILE.branch,
      agentCode: DEMO_AGENT_PROFILE.agentCode,
      initials: makeInitials(cleanName),
    });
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
