"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CripcccodeLogo } from "@/components/brand/CripcccodeLogo";
import {
  SOLAR_PRODUCTS,
  USER_PANELS,
  type ProductCategory,
} from "@/lib/user-dummy-data";
import { useUserApp } from "./UserAppContext";
import {
  AccessoriesIcon,
  BagIcon,
  BatteryIcon,
  BellIcon,
  ChevronRightIcon,
  CubeIcon,
  HeadsetIcon,
  InverterIcon,
  ShieldCheckIcon,
  SolarGridIcon,
  SolarHouseIllustration,
  WalletIcon,
  WrenchIcon,
} from "./UserIcons";
import { UserMobileShell } from "./UserMobileShell";
import { UserProductCard } from "./UserProductCard";

const CATEGORIES: {
  label: ProductCategory;
  Icon?: React.ComponentType<{ className?: string }>;
}[] = [
  { label: "All" },
  { label: "Solar Panel", Icon: SolarGridIcon },
  { label: "Inverter", Icon: InverterIcon },
  { label: "Battery", Icon: BatteryIcon },
  { label: "Accessories", Icon: AccessoriesIcon },
];

/** Mobile User Home Screen matching the uploaded Cripcccode mobile app UI. */
export function UserHomeView() {
  const { user, walletBalance } = useUserApp();
  const [selectedCategory, setSelectedCategory] =
    useState<ProductCategory>("All");
  const [addMoneyOpen, setAddMoneyOpen] = useState(false);

  const primaryPanel = USER_PANELS[0];
  const visibleProducts = SOLAR_PRODUCTS.filter(
    (item) => selectedCategory === "All" || item.category === selectedCategory
  ).slice(0, 4);

  const formattedWallet = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(walletBalance);

  return (
    <UserMobileShell
      addMoneyOpen={addMoneyOpen}
      onCloseAddMoney={() => setAddMoneyOpen(false)}
    >
      <div className="px-4 pt-4">
        {/* Mobile App Header */}
        <header className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2">
            <CripcccodeLogo subtitle="" variant="dark" size="sm" />
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/user/support"
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs"
            >
              <BellIcon className="h-[18px] w-[18px]" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                1
              </span>
            </Link>

            <Link
              href="/user/profile"
              aria-label="Profile"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0E7A26] text-xs font-bold text-white shadow-xs"
            >
              {user.initials}
            </Link>
          </div>
        </header>

        {/* Greeting */}
        <div className="mt-4">
          <h1 className="flex items-center gap-1.5 text-[20px] font-extrabold tracking-tight text-slate-900">
            <span>Hi, {user.name}</span>
            <span aria-hidden="true">👋</span>
          </h1>
          <p className="text-xs text-slate-500">Welcome back to your account</p>
        </div>

        {/* Wallet Balance Card */}
        <section className="relative mt-4 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B7324] via-[#138E33] to-[#22C55E] p-4 text-white shadow-[0_10px_24px_rgba(21,128,61,0.28)]">
          <div
            className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/15 blur-xl"
            aria-hidden="true"
          />
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
                <WalletIcon className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-emerald-100">
                  My Wallet Balance
                </p>
                <p className="text-[22px] font-extrabold tracking-tight">
                  ₹{formattedWallet}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setAddMoneyOpen(true)}
              className="shrink-0 rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#0E7A26] shadow-xs transition-transform active:scale-95 cursor-pointer"
            >
              + Add Money
            </button>
          </div>
        </section>

        {/* 4 Quick Shortcuts */}
        <section className="mt-4 grid grid-cols-4 gap-2.5">
          {[
            { label: "My Orders", href: "/user/orders", Icon: BagIcon },
            { label: "My Products", href: "/user/shop", Icon: CubeIcon },
            { label: "My Panels", href: "/user/panels", Icon: SolarGridIcon },
            { label: "Support", href: "/user/support", Icon: HeadsetIcon },
          ].map(({ label, href, Icon }) => (
            <Link
              key={label}
              href={href}
              className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/70 bg-white px-1.5 py-3 text-center shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition-colors hover:border-emerald-300"
            >
              <Icon className="h-5 w-5 text-[#15803D]" />
              <span className="mt-1.5 text-[11px] font-semibold text-slate-700">
                {label}
              </span>
            </Link>
          ))}
        </section>

        {/* My Solar Panel Section */}
        <section className="mt-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SolarGridIcon className="h-4 w-4 text-[#15803D]" />
              <h2 className="text-sm font-bold text-slate-900">
                My Solar Panel
              </h2>
            </div>
            <Link
              href="/user/panels"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#15803D] hover:underline"
            >
              <span>View All</span>
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-2.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
            <Link
              href="/user/panels"
              className="flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="overflow-hidden rounded-xl border border-slate-100 shrink-0">
                  <SolarHouseIllustration className="h-14 w-[74px]" />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-[13.5px] font-bold text-slate-900">
                    {primaryPanel.name}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Panel ID: {primaryPanel.panelId}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-[#0E7A26]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                    {primaryPanel.status}
                  </span>
                </div>
              </div>
              <ChevronRightIcon className="h-4 w-4 shrink-0 text-slate-400" />
            </Link>

            <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-2 rounded-xl bg-slate-50/80 px-2.5 py-2">
                <ShieldCheckIcon className="h-4 w-4 shrink-0 text-[#15803D]" />
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-500">Warranty</p>
                  <p className="truncate text-[11px] font-bold text-slate-900">
                    {primaryPanel.warranty}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-slate-50/80 px-2.5 py-2">
                <WrenchIcon className="h-4 w-4 shrink-0 text-[#15803D]" />
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-500">AMC (Service)</p>
                  <p className="truncate text-[11px] font-bold text-slate-900">
                    {primaryPanel.amc}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Shop Products Preview */}
        <section className="mt-5 pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BagIcon className="h-4 w-4 text-[#15803D]" />
              <h2 className="text-sm font-bold text-slate-900">
                Shop Products
              </h2>
            </div>
            <Link
              href="/user/shop"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#15803D] hover:underline"
            >
              <span>View All</span>
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Category Filter Chips */}
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map(({ label, Icon }) => {
              const active = selectedCategory === label;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setSelectedCategory(label)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "border-[#0E7A26] bg-[#0E7A26] text-white shadow-xs"
                      : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300"
                  }`}
                >
                  {Icon && (
                    <Icon
                      className={`h-3.5 w-3.5 ${
                        active ? "text-white" : "text-[#15803D]"
                      }`}
                    />
                  )}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* 2-Column Product Grid */}
          <div className="mt-3 grid grid-cols-2 gap-3">
            {visibleProducts.map((product) => (
              <UserProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>
    </UserMobileShell>
  );
}
