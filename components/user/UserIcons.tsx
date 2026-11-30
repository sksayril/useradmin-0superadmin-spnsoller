import React from "react";

interface IconProps {
  className?: string;
}

export function HomeIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-5h4v5h4a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

export function BagIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M6 7h12l1 13H5L6 7z" />
      <path d="M9 7a3 3 0 0 1 6 0" />
    </svg>
  );
}

export function WalletIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="3" y="6" width="18" height="13" rx="2.5" />
      <path d="M16 12.5h5" />
      <path d="M6 6V4.5A1.5 1.5 0 0 1 7.5 3h10A1.5 1.5 0 0 1 19 4.5V6" />
      <circle cx="17" cy="12.5" r="1" fill="currentColor" />
    </svg>
  );
}

export function HeadsetIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
      <rect x="3" y="13" width="4" height="6" rx="1.5" />
      <rect x="17" y="13" width="4" height="6" rx="1.5" />
      <path d="M19 19a3 3 0 0 1-3 3h-3" />
    </svg>
  );
}

export function UserIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  );
}

export function BellIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

export function CartIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="9" cy="20" r="1.4" />
      <circle cx="17" cy="20" r="1.4" />
      <path d="M3 4h2l2.2 10.5a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.4-1.1L20 8H6" />
    </svg>
  );
}

export function CubeIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
    </svg>
  );
}

export function SolarGridIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4 15 7 5h10l3 10H4Z" />
      <path d="M12 5v10M6 10h12M12 15v5M8 20h8" />
    </svg>
  );
}

export function ShieldCheckIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function WrenchIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  );
}

export function SearchIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function FilterIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3 5h18l-7 8v6l-4-2v-4L3 5z" />
    </svg>
  );
}

export function HeartIcon({
  className = "h-4 w-4",
  filled = false,
}: IconProps & { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}

export function BackArrowIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}

export function ChevronRightIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function BatteryIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="3" y="7" width="16" height="10" rx="2" />
      <path d="M21 10v4M7 11v2M11 11v2" />
    </svg>
  );
}

export function InverterIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <rect x="8" y="8" width="8" height="4" rx="1" />
      <path d="M9 16h2M13 16h2" />
    </svg>
  );
}

export function AccessoriesIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="9" cy="15" r="3" />
      <circle cx="16" cy="9" r="3" />
      <path d="M11.2 12.8 13.8 10.2" />
    </svg>
  );
}

export function GoogleIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-5.9-2.7-5.9-6s2.6-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4A9.6 9.6 0 0 0 2.4 12a9.6 9.6 0 0 0 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z" />
      <path fill="#4285F4" d="M21.2 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.4c-.3 1.4-1.1 2.5-2.3 3.2l3.6 2.8c2.1-1.9 3.5-4.8 3.5-8.3z" opacity="0.2" />
    </svg>
  );
}

export function AppleIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.4 12.7c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.1.8-.6 0-1.6-.8-2.7-.7-1.4 0-2.6.8-3.3 2-.1.2-1.4 2.6-.1 6 .6 1.6 1.5 3.4 2.7 3.3 1.1 0 1.5-.7 2.8-.7 1.3 0 1.6.7 2.8.7 1.2 0 1.9-1.6 2.6-3.2.8-1.8 1.1-3.5 1.1-3.6-.1-.1-1.6-.6-1.6-2.7zM14.3 6.5c.6-.7 1-1.7.9-2.7-.9 0-2 .6-2.6 1.3-.5.6-1 1.6-.9 2.6 1 .1 2-.5 2.6-1.2z" />
    </svg>
  );
}

export function FacebookIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#1877F2" />
      <path
        fill="#FFFFFF"
        d="M13.6 19v-6.2h2.1l.3-2.4h-2.4V8.8c0-.7.2-1.2 1.2-1.2h1.3V5.4c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.1-3.2 3.3v1.8H9v2.4h2V19h2.6z"
      />
    </svg>
  );
}

/** Custom SVG solar house rooftop illustration for login & My Solar Panel cards. */
export function SolarHouseIllustration({ className = "h-24 w-28" }: IconProps) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="skyBg" x1="0" y1="0" x2="140" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#E0F2FE" />
        </linearGradient>
        <linearGradient id="panelBlue" x1="34" y1="22" x2="108" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      <rect width="140" height="110" rx="14" fill="url(#skyBg)" />
      {/* Sun */}
      <circle cx="28" cy="24" r="10" fill="#FDE047" />
      <circle cx="28" cy="24" r="15" fill="#FDE047" fillOpacity="0.28" />
      {/* Lawn */}
      <path d="M0 84C35 76 105 78 140 86V110H0V84Z" fill="#22C55E" />
      {/* House Wall */}
      <rect x="34" y="54" width="76" height="36" rx="2" fill="#F8FAFC" />
      <rect x="46" y="64" width="18" height="16" rx="2" fill="#93C5FD" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="78" y="64" width="16" height="26" rx="2" fill="#CBD5E1" />
      {/* Roof */}
      <path d="M24 56L72 22L120 56H24Z" fill="#334155" />
      {/* Solar Panels on Roof */}
      <path d="M40 50L70 28L104 50H40Z" fill="url(#panelBlue)" stroke="#E2E8F0" strokeWidth="1.5" />
      <path d="M55 39H89M48 45H97M72 28V50" stroke="#93C5FD" strokeWidth="1" opacity="0.8" />
    </svg>
  );
}

/** Crisp SVG product artwork for each solar catalog item. */
export function ProductArtwork({
  type,
}: {
  type: "panel" | "inverter" | "battery" | "mount" | "cable" | "connector";
}) {
  if (type === "panel") {
    return (
      <svg viewBox="0 0 110 90" className="h-20 w-24" fill="none" aria-hidden="true">
        <rect x="18" y="14" width="44" height="62" rx="3" transform="skewY(-6)" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2.5" />
        <rect x="48" y="10" width="44" height="62" rx="3" transform="skewY(-6)" fill="#1E293B" stroke="#E2E8F0" strokeWidth="2.5" />
        <path d="M52 22h36M52 36h36M52 50h36M64 11v58M76 10v58" stroke="#38BDF8" strokeWidth="0.9" opacity="0.55" />
      </svg>
    );
  }
  if (type === "inverter") {
    return (
      <svg viewBox="0 0 110 90" className="h-20 w-24" fill="none" aria-hidden="true">
        <rect x="28" y="12" width="54" height="66" rx="7" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        <rect x="41" y="24" width="28" height="16" rx="3" fill="#0F172A" />
        <circle cx="55" cy="32" r="3" fill="#22C55E" />
        <path d="M40 58h30M40 64h30" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === "battery") {
    return (
      <svg viewBox="0 0 110 90" className="h-20 w-24" fill="none" aria-hidden="true">
        <rect x="20" y="24" width="70" height="50" rx="5" fill="#1D4ED8" />
        <rect x="20" y="18" width="70" height="10" rx="2.5" fill="#0F172A" />
        <rect x="30" y="13" width="8" height="6" rx="1" fill="#EF4444" />
        <rect x="72" y="13" width="8" height="6" rx="1" fill="#64748B" />
        <rect x="33" y="38" width="44" height="22" rx="3" fill="#EFF6FF" />
        <text x="55" y="52" textAnchor="middle" fill="#1E3A8A" fontSize="8" fontWeight="bold">SOLAR 200Ah</text>
      </svg>
    );
  }
  if (type === "mount") {
    return (
      <svg viewBox="0 0 110 90" className="h-20 w-24" fill="none" aria-hidden="true">
        <path d="M22 44L78 24L92 32L34 52L22 44Z" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.8" />
        <path d="M28 47V72M52 38V68M84 30V64M22 72H90" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === "cable") {
    return (
      <svg viewBox="0 0 110 90" className="h-20 w-24" fill="none" aria-hidden="true">
        <ellipse cx="55" cy="52" rx="30" ry="18" stroke="#1E293B" strokeWidth="7" />
        <ellipse cx="55" cy="46" rx="28" ry="16" stroke="#334155" strokeWidth="5" />
        <ellipse cx="55" cy="40" rx="26" ry="14" stroke="#0F172A" strokeWidth="4.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 110 90" className="h-20 w-24" fill="none" aria-hidden="true">
      <rect x="24" y="34" width="24" height="18" rx="4" fill="#1E293B" />
      <rect x="48" y="38" width="12" height="10" rx="2" fill="#475569" />
      <rect x="64" y="34" width="24" height="18" rx="4" fill="#0F172A" />
      <path d="M14 43h10M88 43h10" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
