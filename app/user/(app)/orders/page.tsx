"use client";

import React from "react";
import Link from "next/link";
import { formatINR } from "@/lib/formatters";
import { useUserApp } from "@/components/user/UserAppContext";
import { BackArrowIcon, BagIcon } from "@/components/user/UserIcons";
import { UserMobileShell } from "@/components/user/UserMobileShell";

export default function UserOrdersPage() {
  const { orders } = useUserApp();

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
          <h1 className="text-lg font-extrabold text-slate-900">My Orders</h1>
        </header>

        <div className="mt-4 space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BagIcon className="h-4 w-4 text-[#15803D]" />
                  <span className="text-xs font-extrabold text-slate-900">
                    {order.id}
                  </span>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-[#0E7A26]">
                  {order.status}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-600">{order.itemsSummary}</p>
              <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-xs">
                <span className="text-slate-400">{order.date}</span>
                <span className="font-extrabold text-slate-900">
                  {formatINR(order.total)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </UserMobileShell>
  );
}
