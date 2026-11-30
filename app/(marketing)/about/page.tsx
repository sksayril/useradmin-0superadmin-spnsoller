import type { Metadata } from "next";
import Link from "next/link";
import { CardBackdropImage } from "@/components/landing/CardBackdropImage";
import { PageBanner } from "@/components/landing/PageBanner";
import { SOLAR_IMAGES, SPN_COMPANY } from "@/lib/spn-solar-data";

export const metadata: Metadata = {
  title: "About SPN Solar Energy",
  description:
    "Learn about SPN Services Private Limited, our clean energy mission, engineering standards, and service-first solar installations.",
};

const PILLARS = [
  {
    title: "Practical & Transparent Engineering",
    image: SOLAR_IMAGES.engineer,
    description:
      "Every rooftop receives a custom shadow-free layout, accurate generation forecast, and clear bill-of-materials with zero hidden fees.",
  },
  {
    title: "MNRE / ALMM / DCR Compliance",
    image: SOLAR_IMAGES.closeup,
    description:
      "We deploy certified tier-1 Mono-PERC and TOPCon modules meeting Domestic Content Requirement (DCR) norms for government subsidy eligibility.",
  },
  {
    title: "End-to-End DISCOM & Portal Support",
    image: SOLAR_IMAGES.grid,
    description:
      "From PM Surya Ghar national portal filing to WBSEDCL and CESC net-meter synchronization, our team manages all paperwork.",
  },
  {
    title: "Dedicated O&M & After-Sales Care",
    image: SOLAR_IMAGES.residential,
    description:
      "Post-commissioning performance tracking, AMC servicing, and warranty assistance ensure reliable power for 25+ years.",
  },
];

export default function AboutPage() {
  return (
    <main>
      <PageBanner
        badge="About Us"
        image={SOLAR_IMAGES.engineer}
        title={
          <>
            Empowering Homes &amp; Businesses with{" "}
            <span className="text-[#5EE86F]">Reliable Solar Power</span>
          </>
        }
        description={`${SPN_COMPANY.legalName} (operating as ${SPN_COMPANY.brandName}) is a dedicated green energy and solar EPC provider committed to making clean, affordable rooftop solar accessible across ${SPN_COMPANY.region}.`}
      />

      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/90 p-6 shadow-xs"
              >
                <CardBackdropImage src={pillar.image} tone="light" />
                <div className="relative z-10">
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {pillar.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="group relative mt-10 flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-3xl border border-emerald-200 p-8 shadow-xs">
            <CardBackdropImage src={SOLAR_IMAGES.residential} tone="light" />
            <div className="relative z-10">
              <h3 className="text-xl font-extrabold text-slate-900">
                Ready to evaluate your rooftop solar potential?
              </h3>
              <p className="mt-1 text-sm text-slate-700">
                Explore our solar systems or schedule a free engineer site visit.
              </p>
            </div>
            <div className="relative z-10 flex flex-wrap gap-3">
              <Link
                href="/solutions"
                className="rounded-xl border border-emerald-300 bg-white px-5 py-2.5 text-xs font-bold text-[#0A7A25]"
              >
                Explore Solutions
              </Link>
              <Link
                href="/contact"
                className="rounded-xl bg-[#0A7A25] px-5 py-2.5 text-xs font-bold text-white"
              >
                Book Site Survey →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
