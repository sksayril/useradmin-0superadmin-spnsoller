"use client";

import React, { useState } from "react";
import Link from "next/link";
import { NAV_LINKS, SPN_COMPANY } from "@/lib/spn-solar-data";

const SOCIAL_LINKS = [
  {
    name: "Facebook",
    href: "https://spnsolarenergy.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
        <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.7v3h2.5V21h3.3z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://spnsolarenergy.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://spnsolarenergy.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
        <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.1V8.9l5.2 3.1L10 15.1z" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    href: "https://spnsolarenergy.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
        <path d="M6.9 8.5a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM5.1 19.5h3.6V10H5.1v9.5zm5.8 0h3.5v-5c0-1.3.3-2.6 1.9-2.6 1.6 0 1.6 1.5 1.6 2.7v4.9h3.5v-5.5c0-2.7-.6-4.7-3.7-4.7-1.5 0-2.5.8-2.9 1.6h-.1V10h-3.4v9.5z" />
      </svg>
    ),
  },
  {
    name: "X",
    href: "https://spnsolarenergy.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
        <path d="M18.2 3h3l-6.6 7.5L22.3 21h-6l-4.7-6.2L6.2 21h-3l7-8L2.8 3h6.1l4.3 5.7L18.2 3zm-1 16.2h1.7L8.1 4.7H6.3l10.9 14.5z" />
      </svg>
    ),
  },
  {
    name: "WhatsApp",
    href: "https://wa.me/918777376112",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.6 14.2c-.2.6-1.3 1.2-1.9 1.3-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-3-1.3-5-4.3-5.1-4.5-.2-.2-1.2-1.6-1.2-3.1 0-1.5.8-2.2 1-2.5.3-.3.6-.4.8-.4h.6c.2 0 .5 0 .7.5.2.6.8 2 .9 2.1.1.2.1.4 0 .6-.1.2-.2.3-.4.5l-.4.5c-.2.2-.3.4-.1.7.2.3.8 1.4 1.8 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.2.5.1.7-.1.2-.2.8-1 1-1.3.2-.3.5-.3.8-.2.3.1 2 .9 2.3 1.1.3.2.6.3.7.4.1.2.1.8-.1 1.4z" />
      </svg>
    ),
  },
];

/** Rich solar energy footer with social icons, quick callback, portal links, and route navigation. */
export function SiteFooter() {
  const [callbackPhone, setCallbackPhone] = useState("");
  const [callbackSent, setCallbackSent] = useState(false);

  const handleCallbackSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (callbackPhone.trim().length < 8) return;
    setCallbackSent(true);
    setCallbackPhone("");
  };

  return (
    <footer className="relative z-20 border-t border-emerald-400/20 bg-gradient-to-b from-[#042A17]/88 via-[#032011]/92 to-[#02160C]/95 text-emerald-50 backdrop-blur-md">
      {/* Top CTA Strip */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-400/25 bg-gradient-to-r from-emerald-900/60 via-emerald-800/45 to-amber-500/15 p-5 shadow-lg sm:flex-row sm:items-center sm:p-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
              PM Surya Ghar Ready
            </span>
            <h3 className="mt-1.5 text-lg font-extrabold text-white sm:text-xl">
              Ready to Cut Your Electricity Bill by Up to 90%?
            </h3>
            <p className="mt-0.5 text-xs text-emerald-100/80">
              Claim up to ₹78,000 subsidy with free rooftop site survey &amp; 3D shadow analysis.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/subsidy"
              className="rounded-xl border border-emerald-300/40 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-white/20"
            >
              Subsidy Calculator
            </Link>
            <Link
              href="/contact"
              className="rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-sm transition-colors hover:bg-amber-300"
            >
              Book Free Survey →
            </Link>
          </div>
        </div>
      </div>

      {/* Main 4-Column Footer */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-12 lg:px-8">
        {/* Col 1: Brand + Social Icons */}
        <div className="lg:col-span-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <svg
              viewBox="0 0 48 48"
              fill="none"
              className="h-10 w-10 shrink-0"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="footerHex" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FACC15" />
                  <stop offset="50%" stopColor="#22C55E" />
                  <stop offset="100%" stopColor="#065F46" />
                </linearGradient>
              </defs>
              <path
                d="M24 3L42.1865 13.5V34.5L24 45L5.81347 34.5V13.5L24 3Z"
                fill="url(#footerHex)"
              />
              <circle cx="24" cy="24" r="7.5" fill="#FFFFFF" fillOpacity="0.92" />
              <circle cx="24" cy="24" r="4" fill="#16A34A" />
            </svg>
            <div>
              <span className="block text-lg font-extrabold text-white">
                {SPN_COMPANY.brandName}
              </span>
              <span className="block text-[11px] font-medium text-emerald-300">
                {SPN_COMPANY.legalName}
              </span>
            </div>
          </Link>

          <p className="mt-3.5 max-w-sm text-xs leading-relaxed text-emerald-100/80">
            {SPN_COMPANY.tagline}. Complete residential, commercial, on-grid,
            off-grid, and hybrid solar installations with WBSEDCL &amp; CESC net
            metering across {SPN_COMPANY.region}.
          </p>

          {/* Compliance Badges */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {["MNRE Norms", "ALMM & DCR Panels", "25-Yr Warranty"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-emerald-400/25 bg-emerald-950/60 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-200"
              >
                ✓ {tag}
              </span>
            ))}
          </div>

          {/* Social Media Icons */}
          <div className="mt-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              Connect With Us
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.name}
                  title={item.name}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-emerald-100 transition-all hover:-translate-y-0.5 hover:border-amber-300/60 hover:bg-amber-400 hover:text-slate-950"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Col 2: Quick Links */}
        <div className="lg:col-span-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Explore Pages
          </h4>
          <ul className="mt-4 space-y-2.5 text-xs">
            <li>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-emerald-100/85 transition-colors hover:text-white"
              >
                <span className="text-emerald-400">›</span>
                <span>Home</span>
              </Link>
            </li>
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1.5 text-emerald-100/85 transition-colors hover:text-white"
                >
                  <span className="text-emerald-400">›</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 3: Solutions & Portals */}
        <div className="lg:col-span-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Solutions &amp; Portals
          </h4>
          <ul className="mt-4 space-y-2.5 text-xs">
            <li>
              <Link
                href="/solutions"
                className="inline-flex items-center gap-1.5 text-emerald-100/85 hover:text-white"
              >
                <span className="text-emerald-400">›</span>
                <span>Residential &amp; Commercial Solar</span>
              </Link>
            </li>
            <li>
              <Link
                href="/subsidy"
                className="inline-flex items-center gap-1.5 text-emerald-100/85 hover:text-white"
              >
                <span className="text-emerald-400">›</span>
                <span>PM Surya Ghar Subsidy (₹78,000)</span>
              </Link>
            </li>
            <li className="pt-2 text-[10.5px] font-bold uppercase tracking-wider text-emerald-300/80">
              Platform Portals
            </li>
            <li>
              <Link
                href="/user/login"
                className="inline-flex items-center gap-1.5 text-emerald-100/85 hover:text-amber-300"
              >
                <span className="text-amber-300">●</span>
                <span>Customer / User Mobile App</span>
              </Link>
            </li>
            <li>
              <Link
                href="/agent/login"
                className="inline-flex items-center gap-1.5 text-emerald-100/85 hover:text-amber-300"
              >
                <span className="text-amber-300">●</span>
                <span>Solar Field Agent App</span>
              </Link>
            </li>
            <li>
              <Link
                href="/superadmin/login"
                className="inline-flex items-center gap-1.5 text-emerald-100/85 hover:text-amber-300"
              >
                <span className="text-amber-300">●</span>
                <span>Super Admin Dashboard</span>
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 4: Contact & Quick Callback */}
        <div className="lg:col-span-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Contact &amp; Callback
          </h4>
          <div className="mt-4 space-y-2.5 text-xs text-emerald-100/85">
            <p className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10 text-amber-300">
                📞
              </span>
              <a
                href="tel:+918777376112"
                className="font-semibold hover:text-white"
              >
                {SPN_COMPANY.phones[0]}
              </a>
            </p>
            <p className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10 text-amber-300">
                📱
              </span>
              <a
                href="tel:+919143253680"
                className="font-semibold hover:text-white"
              >
                {SPN_COMPANY.phones[1]}
              </a>
            </p>
            <p className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10 text-amber-300">
                📍
              </span>
              <span>{SPN_COMPANY.region}</span>
            </p>
            <p className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10 text-amber-300">
                🕒
              </span>
              <span>Mon – Sat: 9:30 AM – 7:00 PM</span>
            </p>
          </div>

          {/* Instant Callback Box */}
          <div className="mt-4 rounded-xl border border-white/15 bg-white/5 p-3">
            <p className="text-[11px] font-bold text-white">
              Request Quick Solar Callback
            </p>
            {callbackSent ? (
              <p className="mt-1.5 text-[11px] font-semibold text-emerald-300">
                ✓ Callback requested! Our engineer will call you shortly.
              </p>
            ) : (
              <form
                onSubmit={handleCallbackSubmit}
                className="mt-2 flex items-center gap-1.5"
              >
                <input
                  type="tel"
                  required
                  value={callbackPhone}
                  onChange={(e) => setCallbackPhone(e.target.value)}
                  placeholder="Enter phone number"
                  aria-label="Phone number for callback"
                  className="h-9 min-w-0 flex-1 rounded-lg border border-white/20 bg-white/10 px-2.5 text-xs text-white placeholder:text-emerald-200/60 focus:border-amber-300 focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-9 shrink-0 rounded-lg bg-[#16A34A] px-3 text-xs font-bold text-white transition-colors hover:bg-[#15803D] cursor-pointer"
                >
                  Call Me
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 bg-black/20">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-[11px] text-emerald-200/70 sm:px-6 lg:px-8">
          <p>
            © 2026 {SPN_COMPANY.legalName} ({SPN_COMPANY.brandName}). All rights
            reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/about" className="hover:text-white">
              About
            </Link>
            <Link href="/subsidy" className="hover:text-white">
              PM Surya Ghar
            </Link>
            <Link href="/faq" className="hover:text-white">
              FAQs
            </Link>
            <Link href="/contact" className="hover:text-white">
              Site Survey
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
