"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SOLAR_PRODUCTS, type ProductCategory } from "@/lib/user-dummy-data";
import { useUserApp } from "./UserAppContext";
import {
  AccessoriesIcon,
  BackArrowIcon,
  BatteryIcon,
  CartIcon,
  FilterIcon,
  InverterIcon,
  SearchIcon,
  SolarGridIcon,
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

/** Mobile Shop Products catalog screen matching the right screen of Image 2. */
export function UserShopView() {
  const { cartCount } = useUserApp();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<ProductCategory>("All");
  const [sortByDiscount, setSortByDiscount] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const filtered = SOLAR_PRODUCTS.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;
    if (!matchesCategory) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      item.name.toLowerCase().includes(q) ||
      item.specs.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  const sorted = sortByDiscount
    ? [...filtered].sort((a, b) => b.discountPercent - a.discountPercent)
    : filtered;

  return (
    <UserMobileShell cartOpen={cartOpen} onCloseCart={() => setCartOpen(false)}>
      <div className="px-4 pt-4">
        {/* Top Bar */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/user/home"
              aria-label="Back to Home"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 shadow-2xs"
            >
              <BackArrowIcon className="h-4 w-4" />
            </Link>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
              Shop Products
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Open Cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 shadow-2xs cursor-pointer"
          >
            <CartIcon className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0E7A26] px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>
        </header>

        {/* Search & Filter */}
        <div className="mt-4 flex items-center gap-2.5">
          <div className="flex h-11 flex-1 items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-3.5 shadow-2xs">
            <SearchIcon className="h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full bg-transparent text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setSortByDiscount((prev) => !prev)}
            title="Sort by highest discount"
            aria-label="Sort by highest discount"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border shadow-2xs transition-colors cursor-pointer ${
              sortByDiscount
                ? "border-[#0E7A26] bg-[#0E7A26] text-white"
                : "border-slate-200 bg-white text-slate-700"
            }`}
          >
            <FilterIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Category Chips */}
        <div className="mt-3.5 flex gap-2 overflow-x-auto pb-1">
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

        {/* 2-Column Products Grid */}
        {sorted.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
            No products matched &quot;{search}&quot;.
          </div>
        ) : (
          <div className="mt-3.5 grid grid-cols-2 gap-3 pb-3">
            {sorted.map((product) => (
              <UserProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </UserMobileShell>
  );
}
