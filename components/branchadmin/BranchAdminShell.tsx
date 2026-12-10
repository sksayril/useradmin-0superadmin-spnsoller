"use client";

import React, { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  clearBranchAdminClientSession,
  getBranchAdminClientSession,
  getDefaultBranchAdminClientSession,
  subscribeBranchAdminClientSession,
} from "@/lib/branchadmin-client-auth";
import {
  BuildingIcon,
  ChartBarIcon,
  ChevronDownIcon,
  CloseIcon,
  FileTextIcon,
  HomeIcon,
  LogOutIcon,
  MenuIcon,
  UsersIcon,
  ZapIcon,
} from "@/components/superadmin/panel/PanelIcons";

const BRANCH_NAV_ITEMS = [
  { label: "Dashboard", href: "/branchadmin/dashboard", Icon: HomeIcon },
  {
    label: "Coordinators & Letters",
    href: "/branchadmin/coordinators",
    Icon: UsersIcon,
  },
  { label: "My Target", href: "/branchadmin/my-target", Icon: ZapIcon },
  { label: "Customers", href: "/branchadmin/customers", Icon: UsersIcon },
  { label: "Attendance", href: "/branchadmin/attendance", Icon: ChartBarIcon },
  { label: "My PnL", href: "/branchadmin/my-pnl", Icon: ChartBarIcon },
];

/** Persistent Branch Admin sidebar + header shell shared across /branchadmin panel pages. */
export function BranchAdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const session = useSyncExternalStore(
    subscribeBranchAdminClientSession,
    getBranchAdminClientSession,
    getDefaultBranchAdminClientSession
  );

  const handleLogout = async () => {
    try {
      await fetch("/api/branchadmin/logout", { method: "POST" });
    } catch {
      // Ignore network errors while clearing session
    }
    clearBranchAdminClientSession();
    setProfileOpen(false);
    router.push("/branchadmin/login");
  };

  const currentTitle =
    BRANCH_NAV_ITEMS.find((item) => pathname.startsWith(item.href))?.label ??
    "Branch Admin Dashboard";

  const sidebarContent = (
    <div className="relative flex h-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#032613] via-[#053B1D] to-[#085229] px-4 py-5 text-white">
      <div
        className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-emerald-400/20 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2 px-1">
          <Link
            href="/branchadmin/dashboard"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center rounded-xl bg-white/95 px-2.5 py-1.5 shadow-sm"
          >
            <Image
              src="/images/spn-logo.png"
              alt="SPN Services Pvt. Ltd."
              width={974}
              height={440}
              className="h-9 w-auto object-contain"
            />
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

        <div className="mt-4 rounded-xl border border-emerald-400/25 bg-white/10 px-3 py-2.5 text-xs">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
            <BuildingIcon className="h-3.5 w-3.5" />
            <span>{session.branchCode}</span>
          </div>
          <p className="mt-0.5 truncate font-bold text-white">
            {session.branchName}
          </p>
          <p className="truncate text-[11px] text-emerald-200/80">
            {session.city}
          </p>
        </div>

        <nav className="mt-6 space-y-1.5" aria-label="Branch Admin Navigation">
          {BRANCH_NAV_ITEMS.map((item) => {
            const isActive = pathname.startsWith(item.href);
            const Icon = item.Icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-white text-[#064A21] shadow-md"
                    : "text-emerald-100/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? "text-[#0A8A2A]" : "text-emerald-300"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="relative z-10 space-y-2 border-t border-white/15 pt-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-emerald-100/80 hover:bg-white/10 hover:text-white"
        >
          <FileTextIcon className="h-4 w-4" />
          <span>Public Solar Website</span>
        </Link>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full items-center gap-2.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-red-500/20 hover:text-white cursor-pointer"
        >
          <LogOutIcon className="h-4 w-4" />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F9F6] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 print:hidden lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex print:hidden lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-64">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-emerald-950/10 bg-white/90 px-4 py-3 backdrop-blur-md print:hidden sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden cursor-pointer"
            >
              <MenuIcon className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-sm font-extrabold text-slate-900 sm:text-base">
                {currentTitle}
              </h1>
              <p className="text-[11px] text-slate-500">
                Branch Admin Portal · {session.branchName} ({session.branchCode})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/branchadmin/coordinators"
              className="hidden rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#0A8A2A] hover:bg-emerald-100 sm:inline-flex"
            >
              + Assign Joining Letter
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-left hover:bg-slate-50 cursor-pointer"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0A8A2A] text-xs font-extrabold text-white">
                  {session.initials}
                </span>
                <span className="hidden sm:block">
                  <span className="block text-xs font-bold text-slate-900">
                    {session.adminName}
                  </span>
                  <span className="block text-[10px] text-slate-500">
                    Branch Admin
                  </span>
                </span>
                <ChevronDownIcon className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="text-xs font-bold text-slate-900">
                      {session.adminName}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {session.adminEmail}
                    </p>
                  </div>
                  <Link
                    href="/branchadmin/my-target"
                    onClick={() => setProfileOpen(false)}
                    className="mt-1 block rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#0A8A2A]"
                  >
                    My Target
                  </Link>
                  <Link
                    href="/branchadmin/my-pnl"
                    onClick={() => setProfileOpen(false)}
                    className="block rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#0A8A2A]"
                  >
                    My PnL
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <LogOutIcon className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
