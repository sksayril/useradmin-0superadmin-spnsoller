"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SOLAR_PROJECTS, type SolarProject } from "@/lib/spn-solar-data";
import { CardBackdropImage } from "./CardBackdropImage";

export function ProjectsGallery() {
  const [filter, setFilter] = useState<"All" | SolarProject["category"]>("All");

  const visible = SOLAR_PROJECTS.filter(
    (p) => filter === "All" || p.category === filter
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["All", "Residential", "Commercial", "Hybrid"] as const).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  filter === cat
                    ? "bg-[#0A7A25] text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>

        <Link
          href="/contact"
          className="rounded-xl bg-[#0A7A25] px-4 py-2 text-xs font-bold text-white"
        >
          Plan Similar Installation →
        </Link>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((proj) => (
          <article
            key={proj.id}
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 p-6 shadow-xs"
          >
            <CardBackdropImage src={proj.image} tone="light" />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-100/90 px-3 py-1 text-[11px] font-bold text-[#0A7A25]">
                  {proj.category}
                </span>
                <span className="text-xs font-bold text-slate-700">
                  {proj.capacityKw}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-extrabold text-slate-900">
                {proj.title}
              </h2>
              <p className="text-xs font-medium text-slate-600">
                {proj.location}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-slate-700">
                {proj.highlights}
              </p>
            </div>

            <div className="relative z-10 mt-5 flex items-center justify-between border-t border-slate-200/70 pt-3.5 text-xs font-bold">
              <span className="text-slate-800">{proj.annualOutput}</span>
              <span className="text-[#0A7A25]">{proj.billReduction}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
