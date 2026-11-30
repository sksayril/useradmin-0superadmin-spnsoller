"use client";

import React from "react";
import { formatINR } from "@/lib/formatters";
import type { SolarProduct } from "@/lib/user-dummy-data";
import { useUserApp } from "./UserAppContext";
import { CartIcon, HeartIcon, ProductArtwork } from "./UserIcons";

interface UserProductCardProps {
  product: SolarProduct;
}

/** Mobile e-commerce product card matching the Cripcccode solar store UI. */
export function UserProductCard({ product }: UserProductCardProps) {
  const { addToCart, wishlist, toggleWishlist } = useUserApp();
  const isWishlisted = wishlist.includes(product.id);

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
      <div>
        <div className="relative flex h-24 items-center justify-center rounded-xl bg-slate-50/70">
          <ProductArtwork type={product.artwork} />
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className={`absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 shadow-2xs transition-colors cursor-pointer ${
              isWishlisted ? "text-rose-500" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <HeartIcon className="h-4 w-4" filled={isWishlisted} />
          </button>
        </div>

        <h3 className="mt-2.5 truncate text-[13px] font-bold text-slate-900">
          {product.name}
        </h3>
        <p className="mt-0.5 truncate text-[11px] text-slate-500">
          {product.specs}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[13px] font-extrabold text-slate-900">
            {formatINR(product.price)}
          </span>
          <span className="text-[10.5px] text-slate-400 line-through">
            {formatINR(product.originalPrice)}
          </span>
          <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-[#0E7A26]">
            -{product.discountPercent}%
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => addToCart(product)}
        className="mt-2.5 flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-[#0E7A26] text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#0A631D] active:scale-[0.98] cursor-pointer"
      >
        <CartIcon className="h-3.5 w-3.5" />
        <span>Add to Cart</span>
      </button>
    </article>
  );
}
