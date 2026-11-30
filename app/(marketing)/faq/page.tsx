import type { Metadata } from "next";
import Link from "next/link";
import { CardBackdropImage } from "@/components/landing/CardBackdropImage";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { PageBanner } from "@/components/landing/PageBanner";
import { SOLAR_IMAGES } from "@/lib/spn-solar-data";

export const metadata: Metadata = {
  title: "Solar FAQ",
  description:
    "Answers to common questions about PM Surya Ghar subsidy, net metering, roof space, cloudy weather output, and maintenance.",
};

export default function FaqPage() {
  return (
    <main>
      <PageBanner
        badge="Frequently Asked Questions"
        image={SOLAR_IMAGES.closeup}
        title="Clear Answers Before You Go Solar"
        description="Search or filter questions on PM Surya Ghar subsidy, WBSEDCL/CESC net metering, installation timelines, and warranties."
      />

      <section className="bg-transparent py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <FaqAccordion />

          <div className="group relative mt-10 overflow-hidden rounded-3xl border border-emerald-200 p-6 text-center shadow-xs">
            <CardBackdropImage src={SOLAR_IMAGES.residential} tone="light" />
            <div className="relative z-10">
              <h2 className="text-lg font-extrabold text-slate-900">
                Still have questions about your roof or electricity bill?
              </h2>
              <p className="mt-1 text-xs text-slate-700">
                Speak directly with an SPN Solar Energy consultant.
              </p>
              <Link
                href="/contact"
                className="mt-4 inline-block rounded-xl bg-[#0A7A25] px-5 py-2.5 text-xs font-bold text-white"
              >
                Contact Our Solar Team →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
