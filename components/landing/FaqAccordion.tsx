"use client";

import React, { useState } from "react";
import { SOLAR_FAQS, type FaqItem } from "@/lib/spn-solar-data";
import { CardBackdropImage } from "./CardBackdropImage";

/** Searchable & filterable FAQ accordion with card background images. */
export function FaqAccordion({ compact = false }: { compact?: boolean }) {
  const [openId, setOpenId] = useState<string>(SOLAR_FAQS[0].id);
  const [category, setCategory] = useState<"All" | FaqItem["category"]>("All");
  const [query, setQuery] = useState("");

  const items = (compact ? SOLAR_FAQS.slice(0, 4) : SOLAR_FAQS).filter((faq) => {
    const matchCat = category === "All" || faq.category === category;
    if (!matchCat) return false;
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      faq.question.toLowerCase().includes(q) ||
      faq.answer.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search solar or subsidy questions..."
            className="h-10 w-full max-w-sm rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
          />

          <div className="flex flex-wrap gap-1.5">
            {(["All", "Subsidy", "Technical", "Installation", "Maintenance"] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    category === cat
                      ? "bg-[#0A7A25] text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
        </div>
      )}

      <div className="space-y-3">
        {items.map((faq) => {
          const isOpen = openId === faq.id;
          return (
            <div
              key={faq.id}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/90 shadow-2xs"
            >
              <CardBackdropImage src={faq.image} tone="light" />
              <div className="relative z-10">
                <h3 className="m-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? "" : faq.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                  >
                    <span className="block">
                      <span className="inline-block rounded bg-emerald-100/90 px-2 py-0.5 text-[10px] font-bold text-[#0A7A25]">
                        {faq.category}
                      </span>
                      <span className="mt-1 block text-sm font-bold text-slate-900">
                        {faq.question}
                      </span>
                    </span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/90 text-sm font-bold text-slate-700 shadow-2xs">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                </h3>
                {isOpen && (
                  <p className="border-t border-slate-200/70 bg-white/80 px-5 py-3.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                    {faq.answer}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
