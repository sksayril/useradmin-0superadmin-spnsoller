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
  addMoneyOpen?: boolean;
  onCloseAddMoney?: () => void;
}

/** Mobile-application viewport shell with sticky 5-tab Agent navigation bar. */
export function AgentMobileShell({
  children,
  addMoneyOpen = false,
  onCloseAddMoney,
}: AgentMobileShellProps) {
  const pathname = usePathname();
  const { addMoney, toastMessage, clearToast } = useAgentApp();
  const [customAmount, setCustomAmount] = useState("2500");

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
          {AGENT_TABS.map(({ label, href, Icon }) => {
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

        {/* Add Money Sheet */}
        {addMoneyOpen && onCloseAddMoney && (
          <div className="absolute inset-0 z-40 flex flex-col justify-end bg-slate-950/45 backdrop-blur-xs">
            <div className="rounded-t-3xl bg-white p-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">
                  Add Money to Agent Wallet
                </h3>
                <button
                  type="button"
                  onClick={onCloseAddMoney}
                  className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  Close
                </button>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-2">
                {[1000, 2500, 5000, 10000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setCustomAmount(String(amt))}
                    className={`rounded-xl border py-2 text-xs font-bold cursor-pointer ${
                      Number(customAmount) === amt
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    +₹{amt.toLocaleString("en-IN")}
                  </button>
                ))}
              </div>

              <div className="mt-3">
                <label
                  htmlFor="agent-wallet-add"
                  className="mb-1 block text-xs font-semibold text-slate-600"
                >
                  Amount (₹)
                </label>
                <input
                  id="agent-wallet-add"
                  type="number"
                  min={100}
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm font-bold text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  const val = Math.max(0, Number(customAmount) || 0);
                  if (val > 0) {
                    addMoney(val);
                    onCloseAddMoney();
                  }
                }}
                className="mt-4 flex h-11 w-full items-center justify-center rounded-xl bg-[#0E7A26] text-sm font-bold text-white shadow-sm hover:bg-[#0A631D] cursor-pointer"
              >
                Add ₹{(Number(customAmount) || 0).toLocaleString("en-IN")} Now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
