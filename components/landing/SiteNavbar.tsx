"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS } from "@/lib/spn-solar-data";

/** Sticky top navigation bar with separate page routes and portal links. */
export function SiteNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [portalsOpen, setPortalsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-950/10 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <svg
            viewBox="0 0 48 48"
            fill="none"
            className="h-9 w-9 shrink-0"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="navHex" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FACC15" />
                <stop offset="45%" stopColor="#16A34A" />
                <stop offset="100%" stopColor="#065F46" />
              </linearGradient>
            </defs>
            <path
              d="M24 3L42.1865 13.5V34.5L24 45L5.81347 34.5V13.5L24 3Z"
              fill="url(#navHex)"
            />
            <circle cx="24" cy="24" r="7.5" fill="#FFFFFF" fillOpacity="0.92" />
            <circle cx="24" cy="24" r="4" fill="#16A34A" />
          </svg>
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-slate-900">
              SPN Solar Energy
            </span>
            <span className="block text-[10.5px] font-medium text-emerald-700">
              SPN Services Pvt. Ltd.
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors ${
                  active
                    ? "bg-emerald-50 text-[#0A7A25]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <div className="relative">
            <button
              type="button"
              onClick={() => setPortalsOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <span>Login Portals</span>
              <span className="text-[10px]">▾</span>
            </button>

            {portalsOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                <Link
                  href="/user/login"
                  onClick={() => setPortalsOpen(false)}
                  className="block rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#0A7A25]"
                >
                  User Mobile App
                </Link>
                <Link
                  href="/agent/login"
                  onClick={() => setPortalsOpen(false)}
                  className="block rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#0A7A25]"
                >
                  Agent Field App
                </Link>
                <Link
                  href="/superadmin/login"
                  onClick={() => setPortalsOpen(false)}
                  className="block rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#0A7A25]"
                >
                  Super Admin Panel
                </Link>
              </div>
            )}
          </div>

          <Link
            href="/contact"
            className="rounded-lg bg-[#0A7A25] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#08631D]"
          >
            Free Site Survey
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 lg:hidden cursor-pointer"
        >
          {mobileOpen ? "Close" : "Menu"}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                    active
                      ? "bg-emerald-50 text-[#0A7A25]"
                      : "bg-slate-50 text-slate-700"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
            <Link
              href="/user/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-slate-200 px-2 py-2 text-center text-[11px] font-semibold text-slate-700"
            >
              User App
            </Link>
            <Link
              href="/agent/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-slate-200 px-2 py-2 text-center text-[11px] font-semibold text-slate-700"
            >
              Agent App
            </Link>
            <Link
              href="/superadmin/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-slate-200 px-2 py-2 text-center text-[11px] font-semibold text-slate-700"
            >
              Super Admin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
