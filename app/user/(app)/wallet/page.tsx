"use client";

import React, { useState } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/formatters";
import { useUserApp } from "@/components/user/UserAppContext";
import { BackArrowIcon, WalletIcon } from "@/components/user/UserIcons";
import { UserMobileShell } from "@/components/user/UserMobileShell";

export default function UserWalletPage() {
  const { walletBalance, transactions } = useUserApp();
  const [addMoneyOpen, setAddMoneyOpen] = useState(false);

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
        <header className="flex items-center gap-3">
          <Link
            href="/user/home"
            aria-label="Back to Home"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800"
          >
            <BackArrowIcon className="h-4 w-4" />
          </Link>
          <h1 className="text-lg font-extrabold text-slate-900">My Wallet</h1>
        </header>

        <section className="mt-4 rounded-2xl bg-gradient-to-br from-[#0B7324] via-[#138E33] to-[#22C55E] p-5 text-white shadow-md">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                <WalletIcon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs text-emerald-100">Available Balance</p>
                <p className="text-2xl font-extrabold">₹{formattedWallet}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAddMoneyOpen(true)}
              className="rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#0E7A26] cursor-pointer"
            >
              + Add Money
            </button>
          </div>
        </section>

        <section className="mt-5">
          <h2 className="text-sm font-bold text-slate-900">
            Recent Transactions
          </h2>
          <div className="mt-3 space-y-2.5">
            {transactions.map((txn) => (
              <div
                key={txn.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-2xs"
              >
                <div>
                  <p className="text-xs font-bold text-slate-900">{txn.title}</p>
                  <p className="text-[11px] text-slate-500">{txn.date}</p>
                </div>
                <span
                  className={`text-xs font-extrabold ${
                    txn.type === "credit" ? "text-[#0E7A26]" : "text-slate-700"
                  }`}
                >
                  {txn.type === "credit" ? "+" : "-"}
                  {formatINR(txn.amount)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </UserMobileShell>
  );
}
