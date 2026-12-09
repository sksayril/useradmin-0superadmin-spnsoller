"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CripcccodeLogo } from "@/components/brand/CripcccodeLogo";
import {
  clearDemoSession,
  getDefaultDemoSession,
  getDemoSession,
  subscribeDemoSession,
} from "@/lib/superadmin-auth";
import {
  AdminUserIcon,
  BellIcon,
  BoxIcon,
  BuildingIcon,
  CalendarIcon,
  ChartBarIcon,
  ChevronDownIcon,
  CloseIcon,
  CrownIcon,
  FileTextIcon,
  HomeIcon,
  LogOutIcon,
  MenuIcon,
  SettingsIcon,
  UsersIcon,
} from "./PanelIcons";

interface NavItem {
  label: string;
  href: string;
  Icon: React.ComponentType<{ className?: string }>;
  children?: { label: string; href: string }[];
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/superadmin/dashboard", Icon: HomeIcon },
  {
    label: "Branches",
    href: "/superadmin/branches",
    Icon: BuildingIcon,
    children: [
      { label: "All Branches", href: "/superadmin/branches" },
      { label: "Branch Performance", href: "/superadmin/branches#performance" },
    ],
  },
  {
    label: "Branch Admins",
    href: "/superadmin/branch-admins",
    Icon: AdminUserIcon,
  },
  { label: "My Products", href: "/superadmin/products", Icon: BoxIcon },
  { label: "My Agents", href: "/superadmin/agents", Icon: UsersIcon },
  { label: "Targets & Commission", href: "/superadmin/targets", Icon: ChartBarIcon },
  { label: "My PnL", href: "/superadmin/pnl", Icon: ChartBarIcon },
  {
    label: "Reports",
    href: "/superadmin/reports",
    Icon: FileTextIcon,
    children: [
      { label: "Financial Reports", href: "/superadmin/reports" },
      { label: "Activity Logs", href: "/superadmin/reports#activities" },
    ],
  },
  { label: "Settings", href: "/superadmin/settings", Icon: SettingsIcon },
];

const DATE_RANGES = [
  "Nov 1, 2026 – Nov 29, 2026",
  "Oct 1, 2026 – Oct 31, 2026",
  "Last 90 Days",
];

/** Persistent Super Admin sidebar + header shell shared across all panel routes. */
export function SuperAdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [selectedRange, setSelectedRange] = useState(DATE_RANGES[0]);
  const [rangeOpen, setRangeOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const session = useSyncExternalStore(
    subscribeDemoSession,
    getDemoSession,
    getDefaultDemoSession
  );

  const toggleGroup = (label: string) => {
    setExpandedGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/superadmin/logout", { method: "POST" });
    } catch {
      // Ignore network errors while clearing local session
    }
    clearDemoSession();
    setProfileOpen(false);
    router.push("/superadmin/login");
  };

  const sidebarContent = (
    <div className="relative flex h-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#032613] via-[#053B1D] to-[#085229] px-4 py-5 text-white">
      {/* Bottom-left green wave accent */}
      <div
        className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-emerald-400/20 blur-3xl"
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 240 120"
        className="pointer-events-none absolute bottom-0 left-0 w-full opacity-25"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M0 70C55 30 120 95 240 45V120H0V70Z"
          fill="#22C55E"
        />
      </svg>

      {/* Top Logo & Navigation */}
      <div className="relative z-10">
        <div className="flex items-center justify-between px-1">
          <Link href="/superadmin/dashboard" onClick={() => setMobileOpen(false)}>
            <CripcccodeLogo subtitle="Super Admin Panel" variant="light" size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-emerald-100 hover:bg-white/10 lg:hidden cursor-pointer"
            aria-label="Close navigation menu"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-7 space-y-1.5" aria-label="Super Admin Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/superadmin/dashboard" &&
                pathname.startsWith(item.href));
            const hasChildren = Boolean(item.children?.length);
            const isExpanded = Boolean(expandedGroups[item.label]);

            return (
              <div key={item.label}>
                <div
                  className={`group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13.5px] transition-all ${
                    isActive
                      ? "bg-[#DDF7E4] text-[#054A24] font-semibold shadow-sm"
                      : "text-emerald-50/85 font-medium hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex flex-1 items-center gap-3 min-w-0"
                  >
                    <item.Icon
                      className={`h-[18px] w-[18px] shrink-0 ${
                        isActive ? "text-[#0A7A25]" : "text-emerald-200/80 group-hover:text-white"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>

                  {hasChildren && (
                    <button
                      type="button"
                      onClick={() => toggleGroup(item.label)}
                      aria-label={`Toggle ${item.label} submenu`}
                      aria-expanded={isExpanded}
                      className={`ml-2 rounded p-0.5 transition-transform cursor-pointer ${
                        isExpanded ? "rotate-180" : ""
                      } ${isActive ? "text-[#054A24]" : "text-emerald-200/80 hover:text-white"}`}
                    >
                      <ChevronDownIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {hasChildren && isExpanded && (
                  <div className="mt-1 ml-7 space-y-1 border-l border-emerald-400/25 pl-3">
                    {item.children!.map((sub) => (
                      <Link
                        key={sub.label}
                        href={sub.href}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded-lg px-2.5 py-1.5 text-xs text-emerald-100/80 hover:bg-white/10 hover:text-white"
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom Super Admin Badge */}
      <div className="relative z-10 mt-6 rounded-xl border border-emerald-400/20 bg-emerald-950/55 p-3 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#22C55E] to-[#15803D] text-white shadow-sm">
            <CrownIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-xs font-bold text-white">Super Admin</p>
            <p className="truncate text-[11px] text-emerald-200/80">Full Access</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F4F7F5] text-slate-900">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-[238px] lg:shrink-0">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-[250px] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden cursor-pointer"
                aria-label="Open navigation menu"
              >
                <MenuIcon className="h-5 w-5" />
              </button>
              <div>
                <h1 className="flex items-center gap-1.5 text-base font-bold text-slate-900 sm:text-lg">
                  <span aria-hidden="true">👋</span>
                  <span>Hi, Super Admin</span>
                </h1>
                <p className="text-xs text-slate-500">
                  Here&apos;s what&apos;s happening across all branches.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Date Range Selector */}
              <div className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => {
                    setRangeOpen((prev) => !prev);
                    setNotifOpen(false);
                    setProfileOpen(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 cursor-pointer"
                >
                  <CalendarIcon className="h-4 w-4 text-emerald-700" />
                  <span>{selectedRange}</span>
                  <ChevronDownIcon className="h-3.5 w-3.5 text-slate-400" />
                </button>

                {rangeOpen && (
                  <div className="absolute right-0 mt-1.5 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                    {DATE_RANGES.map((range) => (
                      <button
                        key={range}
                        type="button"
                        onClick={() => {
                          setSelectedRange(range);
                          setRangeOpen(false);
                        }}
                        className={`block w-full rounded-lg px-3 py-2 text-left text-xs font-medium cursor-pointer ${
                          selectedRange === range
                            ? "bg-emerald-50 text-emerald-800"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {range}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((prev) => !prev);
                    setRangeOpen(false);
                    setProfileOpen(false);
                  }}
                  aria-label="Notifications"
                  className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 cursor-pointer"
                >
                  <BellIcon className="h-[18px] w-[18px]" />
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-1.5 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-xs font-bold text-slate-900">
                        Notifications
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        Live DB
                      </span>
                    </div>
                    <div className="mt-2.5 rounded-lg bg-slate-50 p-3 text-center text-xs text-slate-500">
                      No unread notifications.
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((prev) => !prev);
                    setRangeOpen(false);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2.5 rounded-xl border border-transparent px-1.5 py-1 transition-colors hover:border-slate-200 hover:bg-slate-50 cursor-pointer"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0A7A25] text-xs font-bold text-white shadow-xs">
                    {session.initials}
                  </div>
                  <div className="hidden text-left sm:block">
                    <p className="text-xs font-bold text-slate-900 leading-tight">
                      {session.name}
                    </p>
                    <p className="text-[11px] text-slate-500 leading-tight">
                      {session.role}
                    </p>
                  </div>
                  <ChevronDownIcon className="h-3.5 w-3.5 text-slate-400" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-1.5 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {session.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {session.email}
                      </p>
                    </div>
                    <Link
                      href="/superadmin/settings"
                      onClick={() => setProfileOpen(false)}
                      className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <SettingsIcon className="h-3.5 w-3.5 text-slate-500" />
                      <span>Account Settings</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <LogOutIcon className="h-3.5 w-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Page Content */}
        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
