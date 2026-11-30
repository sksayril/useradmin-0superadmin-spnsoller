import React from "react";

interface CripcccodeLogoProps {
  subtitle?: string;
  variant?: "dark" | "light";
  size?: "sm" | "md";
}

/** Brand mark and wordmark for the Cripcccode Super Admin portal. */
export function CripcccodeLogo({
  subtitle = "Business Management Platform",
  variant = "dark",
  size = "md",
}: CripcccodeLogoProps) {
  const isLightText = variant === "light";
  const iconSize = size === "sm" ? "h-9 w-9" : "h-11 w-11";
  const titleSize = size === "sm" ? "text-lg" : "text-[22px]";
  const subtitleSize = size === "sm" ? "text-[11px]" : "text-xs";

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0 drop-shadow-sm`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="hexOuter" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="50%" stopColor="#16A34A" />
            <stop offset="100%" stopColor="#065F46" />
          </linearGradient>
          <linearGradient id="hexFacet" x1="12" y1="8" x2="36" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6EE7B7" />
            <stop offset="100%" stopColor="#15803D" />
          </linearGradient>
        </defs>
        <path
          d="M24 3L42.1865 13.5V34.5L24 45L5.81347 34.5V13.5L24 3Z"
          fill="url(#hexOuter)"
        />
        <path
          d="M24 3L42.1865 13.5L24 24L5.81347 13.5L24 3Z"
          fill="url(#hexFacet)"
          fillOpacity="0.65"
        />
        <path
          d="M24 24V45L5.81347 34.5V13.5L24 24Z"
          fill="#047857"
          fillOpacity="0.55"
        />
        <path
          d="M27.5 14.2C22.2 12.7 16.5 15.6 14.8 21C13.1 26.4 16 32.1 21.4 33.8C25.2 35 29.2 33.7 31.6 30.8L27.4 27.6C26 29.1 23.8 29.6 21.8 28.8C18.9 27.6 17.5 24.3 18.6 21.4C19.7 18.5 23 17.1 25.9 18.2C27.1 18.7 28 19.5 28.6 20.6L33.4 18.4C32.1 16.4 30 15 27.5 14.2Z"
          fill="#FFFFFF"
        />
      </svg>

      <div className="flex flex-col leading-tight">
        <span
          className={`${titleSize} font-bold tracking-tight ${
            isLightText ? "text-white" : "text-slate-900"
          }`}
        >
          Cripcccode
        </span>
        <span
          className={`${subtitleSize} font-medium ${
            isLightText ? "text-emerald-100/85" : "text-slate-500"
          }`}
        >
          {subtitle}
        </span>
      </div>
    </div>
  );
}
