import type { Metadata } from "next";
import Link from "next/link";
import { CardBackdropImage } from "@/components/landing/CardBackdropImage";
import { PageBanner } from "@/components/landing/PageBanner";
import { SubsidyCalculator } from "@/components/landing/SubsidyCalculator";
import { formatINR } from "@/lib/formatters";
import { SOLAR_IMAGES, SUBSIDY_SLABS } from "@/lib/spn-solar-data";

export const metadata: Metadata = {
  title: "PM Surya Ghar Subsidy",
  description:
    "Claim up to ₹78,000 Central Financial Assistance under PM Surya Ghar: Muft Bijli Yojana with SPN Solar Energy.",
};

const ELIGIBILITY_ITEMS = [
  "Applicant must be an Indian citizen owning a residential house with an eligible electricity connection (WBSEDCL / CESC).",
  "DCR-compliant (Domestically Manufactured) solar panels listed on MNRE's ALMM list must be installed.",
  "Bi-directional net metering inspection and commissioning must be completed via the local DISCOM.",
  "Subsidy amount is transferred directly to the registered beneficiary bank account post-commissioning.",
];

export default function SubsidyPage() {
  return (
    <main>
      <PageBanner
        badge="PM Surya Ghar: Muft Bijli Yojana"
        badgeTone="amber"
        image={SOLAR_IMAGES.residential}
        title={
          <>
            Get Up to <span className="text-amber-300">₹78,000</span> Government
            Solar Subsidy
          </>
        }
        description="SPN Solar Energy manages your entire PM Surya Ghar national portal registration, DCR/ALMM compliance, and WBSEDCL / CESC net metering."
      />

      <section className="py-14">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          {/* Slabs */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {SUBSIDY_SLABS.map((slab) => (
              <div
                key={slab.capacity}
                className="group relative overflow-hidden rounded-2xl border border-emerald-200 p-6 shadow-xs"
              >
                <CardBackdropImage src={slab.image} tone="light" />
                <div className="relative z-10">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                    {slab.capacity}
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-[#0A7A25]">
                    {formatINR(slab.subsidy)}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-emerald-800">
                    Central Financial Assistance (CFA)
                  </p>
                  <div className="mt-4 space-y-1 border-t border-slate-200/70 pt-3 text-xs font-medium text-slate-700">
                    <p>Est. Output: {slab.monthlyGeneration} / month</p>
                    <p>Est. Savings: {slab.annualSavings}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Calculator */}
          <SubsidyCalculator />

          {/* Eligibility & Documentation */}
          <div className="group relative overflow-hidden rounded-3xl border border-slate-200/90 p-6 shadow-xs sm:p-8">
            <CardBackdropImage src={SOLAR_IMAGES.grid} tone="light" />
            <div className="relative z-10">
              <h2 className="text-xl font-extrabold text-slate-900">
                Eligibility &amp; Compliance Checklist
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-slate-700">
                {ELIGIBILITY_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-0.5 font-bold text-[#0A7A25]">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <Link
                  href="/contact"
                  className="inline-block rounded-xl bg-[#0A7A25] px-5 py-3 text-xs font-bold text-white hover:bg-[#08631D]"
                >
                  Start Your Subsidy Application →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
