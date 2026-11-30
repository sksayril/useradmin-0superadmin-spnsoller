import React from "react";
import { CardBackdropImage } from "./CardBackdropImage";

interface PageBannerProps {
  badge: string;
  title: React.ReactNode;
  description: string;
  image: string;
  badgeTone?: "emerald" | "amber";
}

/** Shared marketing subpage hero banner with content-matched background photography. */
export function PageBanner({
  badge,
  title,
  description,
  image,
  badgeTone = "emerald",
}: PageBannerProps) {
  return (
    <section className="group relative overflow-hidden py-16 text-white">
      <CardBackdropImage src={image} tone="dark" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <span
          className={`inline-block rounded-full border px-3.5 py-1 text-xs font-semibold ${
            badgeTone === "amber"
              ? "border-amber-300/40 bg-amber-400/20 text-amber-200"
              : "border-emerald-400/30 bg-emerald-900/60 text-emerald-200"
          }`}
        >
          {badge}
        </span>
        <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-emerald-50/90 sm:text-base">
          {description}
        </p>
      </div>
    </section>
  );
}
