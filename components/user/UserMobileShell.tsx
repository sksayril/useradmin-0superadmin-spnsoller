"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { formatINR } from "@/lib/formatters";
import { useUserApp } from "./UserAppContext";
import {
  BagIcon,
  CartIcon,
  HeadsetIcon,
  HomeIcon,
  UserIcon,
  WalletIcon,
} from "./UserIcons";

const BOTTOM_TABS = [
  { label: "Home", href: "/user/home", Icon: HomeIcon },
  { label: "Shop", href: "/user/shop", Icon: BagIcon },
  { label: "Wallet", href: "/user/wallet", Icon: WalletIcon },
  { label: "Support", href: "/user/support", Icon: HeadsetIcon },
  { label: "Profile", href: "/user/profile", Icon: UserIcon },
];

interface UserMobileShellProps {
  children: React.ReactNode;
  cartOpen?: boolean;
  onCloseCart?: () => void;
  addMoneyOpen?: boolean;
  onCloseAddMoney?: () => void;
}

/** Mobile-application viewport shell with sticky bottom tab bar, cart sheet, and add-money sheet. */
export function UserMobileShell({
  children,
  cartOpen = false,
  onCloseCart,
  addMoneyOpen = false,
  onCloseAddMoney,
}: UserMobileShellProps) {
  const pathname = usePathname();
  const {
    cart,
    updateCartQty,
    checkoutCart,
    addMoney,
    toastMessage,
    clearToast,
  } = useUserApp();

  const [customAmount, setCustomAmount] = useState("2000");

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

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
              className="ml-2 text-emerald-400 font-semibold cursor-pointer"
            >
              OK
            </button>
          </div>
        )}

        {/* Sticky Bottom Tab Bar */}
        <nav
          aria-label="User Mobile Navigation"
          className="sticky bottom-0 z-20 grid grid-cols-5 border-t border-slate-200/80 bg-white/95 px-2 py-2 backdrop-blur-sm"
        >
          {BOTTOM_TABS.map(({ label, href, Icon }) => {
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

        {/* Cart Drawer Sheet */}
        {cartOpen && onCloseCart && (
          <div className="absolute inset-0 z-40 flex flex-col justify-end bg-slate-950/45 backdrop-blur-xs">
            <div className="max-h-[78%] overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <CartIcon className="h-5 w-5 text-[#15803D]" />
                  <h3 className="text-base font-bold text-slate-900">
                    My Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onCloseCart}
                  className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  Close
                </button>
              </div>

              {cart.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  Your cart is empty. Add solar products to get started.
                </p>
              ) : (
                <>
                  <div className="mt-3 space-y-2.5">
                    {cart.map(({ product, quantity }) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {formatINR(product.price)} each
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, -1)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-sm font-bold text-slate-700 cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-5 text-center text-xs font-bold text-slate-900">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-sm font-bold text-slate-700 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs font-semibold text-slate-500">
                      Total Amount
                    </span>
                    <span className="text-base font-extrabold text-slate-900">
                      {formatINR(cartTotal)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (checkoutCart()) onCloseCart();
                    }}
                    className="mt-3 flex h-11 w-full items-center justify-center rounded-xl bg-[#0E7A26] text-sm font-bold text-white shadow-sm hover:bg-[#0A631D] cursor-pointer"
                  >
                    Place Demo Order
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Add Money Sheet */}
        {addMoneyOpen && onCloseAddMoney && (
          <div className="absolute inset-0 z-40 flex flex-col justify-end bg-slate-950/45 backdrop-blur-xs">
            <div className="rounded-t-3xl bg-white p-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">
                  Add Money to Wallet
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
                {[500, 1000, 2500, 5000].map((amt) => (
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
                  htmlFor="wallet-add-amount"
                  className="mb-1 block text-xs font-semibold text-slate-600"
                >
                  Amount (₹)
                </label>
                <input
                  id="wallet-add-amount"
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
