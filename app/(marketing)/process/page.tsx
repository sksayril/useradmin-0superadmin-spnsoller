import type { Metadata } from "next";
import Link from "next/link";
import { CardBackdropImage } from "@/components/landing/CardBackdropImage";
import { PageBanner } from "@/components/landing/PageBanner";
import { PROCESS_STEPS, SOLAR_IMAGES } from "@/lib/spn-solar-data";

export const metadata: Metadata = {
  title: "Solar Installation Process",
  description:
    "Our 5-step solar journey from initial consultation and site survey to net-metering commissioning and O&M.",
};

export default function ProcessPage() {
  return (
    <main>
      <PageBanner
        badge="How It Works"
        image={SOLAR_IMAGES.engineer}
        title="Our Structured 5-Step Solar Journey"
        description="From assessing your electricity load to commissioning your rooftop solar power plant and securing your subsidy."
      />

      <section className="py-14">
        <div className="mx-auto max-w-5xl space-y-5 px-4 sm:px-6 lg:px-8">
          {PROCESS_STEPS.map((item) => (
            <div
              key={item.step}
              className="group relative flex flex-col gap-4 overflow-hidden rounded-3xl border border-slate-200/90 p-6 shadow-xs sm:flex-row sm:items-center"
            >
              <CardBackdropImage src={item.image} tone="light" />
              <div className="relative z-10 flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#0A7A25] text-2xl font-extrabold text-amber-300 shadow-sm">
                {item.step}
              </div>
              <div className="relative z-10 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {item.title}
                  </h2>
                  <span className="rounded-full bg-emerald-100/90 px-2.5 py-0.5 text-[11px] font-bold text-[#0A7A25]">
                    {item.duration}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {item.description}
                </p>
              </div>
            </div>
          ))}

          <div className="pt-4 text-center">
            <Link
              href="/contact"
              className="inline-block rounded-xl bg-[#0A7A25] px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#08631D]"
            >
              Book Step 1: Free Consultation →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
