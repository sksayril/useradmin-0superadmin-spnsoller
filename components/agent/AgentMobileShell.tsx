"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HomeIcon, UserIcon } from "@/components/user/UserIcons";
import { useAgentApp } from "./AgentAppContext";
import {
  ActivityBarIcon,
  CalendarCheckIcon,
  TargetIcon,
} from "./AgentIcons";

const AGENT_TABS = [
  { label: "Home", href: "/agent/home", Icon: HomeIcon },
  { label: "Target", href: "/agent/target", Icon: TargetIcon },
  { label: "Activity", href: "/agent/activity", Icon: ActivityBarIcon },
  { label: "Attendance", href: "/agent/attendance", Icon: CalendarCheckIcon },
  { label: "Profile", href: "/agent/profile", Icon: UserIcon },
];

interface AgentMobileShellProps {
  children: React.ReactNode;
}

/** Mobile-application viewport shell with sticky 5-tab Agent navigation bar. */
export function AgentMobileShell({
  children,
}: AgentMobileShellProps) {
  const pathname = usePathname();
  const { agent, toastMessage, clearToast } = useAgentApp();
  const visibleTabs =
    agent.designation === "Office Employee"
      ? AGENT_TABS.filter((tab) => tab.label !== "Target")
      : AGENT_TABS;

  return (
    <div className="min-h-screen w-full bg-[#E8F5EC] sm:flex sm:items-center sm:justify-center sm:p-4">
      <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#F7FBF8] sm:h-[844px] sm:min-h-0 sm:max-w-[430px] sm:rounded-[34px] sm:border sm:border-emerald-950/10 sm:shadow-[0_24px_70px_rgba(6,78,59,0.20)]">
        {/* Scrollable Screen Body */}
        <div className="flex-1 overflow-y-auto pb-24">{children}</div>

        {/* Toast Notification */}
        {toastMessage && (
          <div className="pointer-events-auto absolute bottom-20 left-4 right-4 z-30 flex items-center justify-between rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-medium text-white shadow-lg">
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={clearToast}
              className="ml-2 font-semibold text-emerald-400 cursor-pointer"
            >
              OK
            </button>
          </div>
        )}

        {/* Sticky Bottom Tab Bar */}
        <nav
          aria-label="Agent Mobile Navigation"
          className="sticky bottom-0 z-20 grid grid-cols-5 border-t border-slate-200/80 bg-white/95 px-2 py-2 backdrop-blur-sm"
        >
          {visibleTabs.map(({ label, href, Icon }) => {
            const isActive =
              pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[11px] transition-colors ${
                  isActive
                    ? "font-bold text-[#15803D]"
                    : "font-medium text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
