import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CardBackdropImage } from "@/components/landing/CardBackdropImage";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { SolarHero3D } from "@/components/landing/SolarHero3D";
import { SubsidyCalculator } from "@/components/landing/SubsidyCalculator";
import { formatINR } from "@/lib/formatters";
import {
  PROCESS_STEPS,
  SOLAR_IMAGES,
  SOLAR_PROJECTS,
  SOLAR_SOLUTIONS,
  SPN_COMPANY,
  SUBSIDY_SLABS,
} from "@/lib/spn-solar-data";

export const metadata: Metadata = {
  title: "SPN Solar Energy — Rooftop Solar, PM Surya Ghar & Clean Power",
  description:
    "SPN Services Private Limited delivers residential & commercial solar installations, PM Surya Ghar subsidy assistance up to ₹78,000, and end-to-end net metering.",
};

export default function LandingPage() {
  return (
    <main>
      {/* 1. Hero Section with Animated 3D Sun & Glowing Solar Panel */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F2FBF5] via-white to-[#ECFDF3] py-12 sm:py-16 lg:py-20">
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          aria-hidden="true"
        >
          <Image
            src={SOLAR_IMAGES.closeup}
            alt=""
            fill
            sizes="100vw"
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-emerald-50/60" />
        </div>

        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3.5 py-1.5 text-xs font-bold text-[#0A7A25]">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <span>PM Surya Ghar: Subsidy Up to ₹78,000</span>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-[54px]">
              Power Your Future with{" "}
              <span className="text-[#0A7A25]">Smart Solar Energy</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
              {SPN_COMPANY.legalName} ({SPN_COMPANY.brandName}) designs and
              commissions high-efficiency residential, commercial, on-grid,
              off-grid, and hybrid solar systems with complete net-metering and
              government subsidy guidance.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/contact"
                className="rounded-xl bg-[#0A7A25] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-700/20 transition-colors hover:bg-[#08631D]"
              >
                Book Free Site Survey →
              </Link>
              <Link
                href="/subsidy"
                className="rounded-xl border border-emerald-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-800 hover:bg-emerald-50"
              >
                PM Surya Ghar Calculator
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-slate-200/80 pt-6">
              <div>
                <p className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                  ₹78,000
                </p>
                <p className="text-xs text-slate-600">Max Residential Subsidy</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-[#0A7A25] sm:text-2xl">
                  25 Years
                </p>
                <p className="text-xs text-slate-600">Performance Warranty</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                  Up to 90%
                </p>
                <p className="text-xs text-slate-600">Monthly Bill Reduction</p>
              </div>
            </div>
          </div>

          {/* 3D Animated Sun + Solar Panel Hero Showcase */}
          <div className="lg:col-span-6">
            <SolarHero3D />
          </div>
        </div>
      </section>

      {/* 2. About Preview Card */}
      <section className="border-t border-slate-100 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="group relative grid grid-cols-1 items-center gap-8 overflow-hidden rounded-3xl border border-emerald-200/70 p-7 shadow-xs lg:grid-cols-12 lg:p-10">
            <CardBackdropImage src={SOLAR_IMAGES.engineer} tone="light" />
            <div className="relative z-10 lg:col-span-7">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0A7A25]">
                About {SPN_COMPANY.brandName}
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Transparent Engineering from Consultation to Net Metering
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                {SPN_COMPANY.legalName} helps homeowners, businesses, and
                institutions transition smoothly to clean solar power—handling
                site surveys, 3D shadow analysis, DCR/ALMM compliant modules,
                DISCOM approvals (WBSEDCL &amp; CESC), and long-term maintenance.
              </p>
            </div>
            <div className="relative z-10 flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <Link
                href="/about"
                className="rounded-xl bg-[#0A7A25] px-5 py-3 text-sm font-bold text-white shadow-xs hover:bg-[#08631D]"
              >
                Read Full Story (/about) →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Solutions Preview Cards */}
      <section className="bg-[#F6FBF7] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0A7A25]">
                Solar Solutions
              </span>
              <h2 className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Systems Tailored to Every Roof &amp; Load
              </h2>
            </div>
            <Link
              href="/solutions"
              className="text-sm font-bold text-[#0A7A25] hover:underline"
            >
              Explore All Solutions →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {SOLAR_SOLUTIONS.slice(0, 3).map((item) => (
              <article
                key={item.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 p-6 shadow-xs"
              >
                <CardBackdropImage src={item.image} tone="light" />
                <div className="relative z-10">
                  <span className="rounded-full bg-emerald-100/90 px-2.5 py-1 text-[11px] font-bold text-[#0A7A25]">
                    {item.badge}
                  </span>
                  <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    {item.summary}
                  </p>
                </div>
                <div className="relative z-10 mt-4 border-t border-slate-200/70 pt-3 text-xs font-semibold text-slate-800">
                  Capacity:{" "}
                  <span className="text-[#0A7A25]">{item.capacityRange}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PM Surya Ghar Subsidy Preview */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0A7A25]">
                PM Surya Ghar: Muft Bijli Yojana
              </span>
              <h2 className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Central Financial Assistance &amp; Savings Calculator
              </h2>
            </div>
            <Link
              href="/subsidy"
              className="text-sm font-bold text-[#0A7A25] hover:underline"
            >
              Full Subsidy Guide →
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {SUBSIDY_SLABS.map((slab) => (
              <div
                key={slab.capacity}
                className="group relative overflow-hidden rounded-2xl border border-emerald-200/80 p-5 shadow-2xs"
              >
                <CardBackdropImage src={slab.image} tone="light" />
                <div className="relative z-10">
                  <p className="text-xs font-bold text-slate-600">
                    {slab.capacity}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0A7A25]">
                    {formatINR(slab.subsidy)} Subsidy
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-700">
                    {slab.monthlyGeneration}/mo · Saves {slab.annualSavings}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <SubsidyCalculator />
          </div>
        </div>
      </section>

      {/* 5. 5-Step Process Preview */}
      <section className="bg-[#042815] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                Our 5-Step Process
              </span>
              <h2 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">
                From First Call to Grid Synchronization
              </h2>
            </div>
            <Link
              href="/process"
              className="text-sm font-bold text-emerald-300 hover:underline"
            >
              View Detailed Process →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PROCESS_STEPS.map((step) => (
              <div
                key={step.step}
                className="group relative overflow-hidden rounded-2xl border border-emerald-400/25 p-5"
              >
                <CardBackdropImage src={step.image} tone="dark" />
                <div className="relative z-10">
                  <span className="text-2xl font-extrabold text-amber-300">
                    {step.step}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-emerald-50/85">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Projects & FAQ Preview */}
      <section className="bg-[#F6FBF7] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0A7A25]">
                Featured Installations
              </span>
              <h2 className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Recent Solar Projects Across West Bengal
              </h2>
            </div>
            <Link
              href="/projects"
              className="text-sm font-bold text-[#0A7A25] hover:underline"
            >
              View All Projects →
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
            {SOLAR_PROJECTS.slice(0, 3).map((proj) => (
              <div
                key={proj.id}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/80 p-5 shadow-2xs"
              >
                <CardBackdropImage src={proj.image} tone="light" />
                <div className="relative z-10">
                  <span className="rounded-full bg-emerald-100/90 px-2.5 py-0.5 text-[11px] font-bold text-[#0A7A25]">
                    {proj.category}
                  </span>
                  <h3 className="mt-2.5 text-base font-extrabold text-slate-900">
                    {proj.title}
                  </h3>
                  <p className="text-xs font-medium text-slate-600">
                    {proj.location}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs font-bold">
                    <span className="text-slate-800">{proj.annualOutput}</span>
                    <span className="text-[#0A7A25]">{proj.billReduction}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0A7A25]">
                Frequently Asked Questions
              </span>
              <h2 className="mt-1.5 text-2xl font-extrabold text-slate-900">
                Everything About Solar &amp; Subsidy
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Quick answers on PM Surya Ghar subsidy slabs, net metering,
                roof area, and warranty support.
              </p>
              <Link
                href="/faq"
                className="mt-4 inline-block text-sm font-bold text-[#0A7A25] hover:underline"
              >
                Browse All FAQs →
              </Link>
            </div>
            <div className="lg:col-span-7">
              <FaqAccordion compact />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
