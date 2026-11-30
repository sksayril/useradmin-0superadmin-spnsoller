"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUserApp } from "@/components/user/UserAppContext";
import { BackArrowIcon } from "@/components/user/UserIcons";
import { UserMobileShell } from "@/components/user/UserMobileShell";

export default function UserProfilePage() {
  const router = useRouter();
  const { user, orders, wishlist, walletBalance } = useUserApp();

  return (
    <UserMobileShell>
      <div className="px-4 pt-4">
        <header className="flex items-center gap-3">
          <Link
            href="/user/home"
            aria-label="Back to Home"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800"
          >
            <BackArrowIcon className="h-4 w-4" />
          </Link>
          <h1 className="text-lg font-extrabold text-slate-900">My Profile</h1>
        </header>

        <section className="mt-4 flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#0E7A26] text-lg font-extrabold text-white">
            {user.initials}
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-slate-900">
              {user.name}
            </h2>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
            <p className="text-xs text-slate-500">{user.phone}</p>
          </div>
        </section>

        <section className="mt-4 grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3">
            <p className="text-base font-extrabold text-slate-900">
              {orders.length}
            </p>
            <p className="text-[11px] text-slate-500">Orders</p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3">
            <p className="text-base font-extrabold text-slate-900">
              {wishlist.length}
            </p>
            <p className="text-[11px] text-slate-500">Wishlist</p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3">
            <p className="text-base font-extrabold text-[#0E7A26]">
              ₹{walletBalance.toLocaleString("en-IN")}
            </p>
            <p className="text-[11px] text-slate-500">Wallet</p>
          </div>
        </section>

        <div className="mt-5 space-y-2.5">
          <Link
            href="/user/orders"
            className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs font-bold text-slate-800"
          >
            <span>My Orders</span>
            <span className="text-[#15803D]">View →</span>
          </Link>
          <Link
            href="/user/panels"
            className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs font-bold text-slate-800"
          >
            <span>My Solar Panels &amp; Warranty</span>
            <span className="text-[#15803D]">View →</span>
          </Link>
          <button
            type="button"
            onClick={() => router.push("/user/login")}
            className="flex w-full items-center justify-center rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-600 cursor-pointer"
          >
            Log Out
          </button>
        </div>
      </div>
    </UserMobileShell>
  );
}
