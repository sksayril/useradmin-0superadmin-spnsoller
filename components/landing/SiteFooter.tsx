import React from "react";
import Link from "next/link";
import { NAV_LINKS, SPN_COMPANY } from "@/lib/spn-solar-data";

/** Global footer linking all marketing routes, portals, and SPN contact numbers. */
export function SiteFooter() {
  return (
    <footer className="border-t border-emerald-950/10 bg-[#032112] text-emerald-50">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <h3 className="text-lg font-extrabold text-white">
            {SPN_COMPANY.brandName}
          </h3>
          <p className="mt-1 text-xs font-medium text-emerald-300">
            {SPN_COMPANY.legalName}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-emerald-100/75">
            {SPN_COMPANY.tagline}. End-to-end solar engineering, PM Surya Ghar
            subsidy assistance, net metering, and long-term O&amp;M across{" "}
            {SPN_COMPANY.region}.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            Explore Pages
          </h4>
          <ul className="mt-3 space-y-2 text-xs">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-emerald-100/80 hover:text-white hover:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            Platform Portals
          </h4>
          <ul className="mt-3 space-y-2 text-xs">
            <li>
              <Link
                href="/user/login"
                className="text-emerald-100/80 hover:text-white hover:underline"
              >
                Customer / User App
              </Link>
            </li>
            <li>
              <Link
                href="/agent/login"
                className="text-emerald-100/80 hover:text-white hover:underline"
              >
                Solar Field Agent App
              </Link>
            </li>
            <li>
              <Link
                href="/superadmin/login"
                className="text-emerald-100/80 hover:text-white hover:underline"
              >
                Super Admin Dashboard
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            Contact &amp; Support
          </h4>
          <div className="mt-3 space-y-2 text-xs text-emerald-100/80">
            <p>Phone: {SPN_COMPANY.phones[0]}</p>
            <p>Alt: {SPN_COMPANY.phones[1]}</p>
            <p>Region: {SPN_COMPANY.region}</p>
            <Link
              href="/contact"
              className="mt-2 inline-block rounded-lg bg-[#16A34A] px-3.5 py-2 font-bold text-white hover:bg-[#15803D]"
            >
              Book Free Site Survey
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-[11px] text-emerald-200/60">
        © 2026 {SPN_COMPANY.legalName} ({SPN_COMPANY.brandName}). All rights reserved.
      </div>
    </footer>
  );
}
