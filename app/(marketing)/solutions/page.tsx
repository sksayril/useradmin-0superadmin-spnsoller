import type { Metadata } from "next";
import Link from "next/link";
import { CardBackdropImage } from "@/components/landing/CardBackdropImage";
import { PageBanner } from "@/components/landing/PageBanner";
import { SOLAR_IMAGES, SOLAR_SOLUTIONS } from "@/lib/spn-solar-data";

export const metadata: Metadata = {
  title: "Solar Solutions",
  description:
    "Explore Residential, Commercial, On-Grid, Off-Grid, and Hybrid solar systems from SPN Solar Energy.",
};

export default function SolutionsPage() {
  return (
    <main>
      <PageBanner
        badge="Solar Solutions"
        image={SOLAR_IMAGES.commercial}
        title="Complete Solar Configurations for Every Energy Need"
        description="From subsidy-eligible home rooftop systems to heavy-duty commercial plants and hybrid battery setups."
      />

      <section className="py-14">
        <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
          {SOLAR_SOLUTIONS.map((sol) => (
            <article
              key={sol.id}
              className="group relative grid grid-cols-1 gap-6 overflow-hidden rounded-3xl border border-slate-200/90 p-6 shadow-xs lg:grid-cols-12 lg:p-8"
            >
              <CardBackdropImage src={sol.image} tone="light" />

              <div className="relative z-10 lg:col-span-7">
                <span className="inline-block rounded-full bg-emerald-100/90 px-3 py-1 text-xs font-bold text-[#0A7A25]">
                  {sol.badge}
                </span>
                <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
                  {sol.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                  {sol.summary}
                </p>
                <p className="mt-3 text-xs font-semibold text-slate-700">
                  Ideal For: <span className="text-slate-900">{sol.idealFor}</span>
                  {" · "}
                  Capacity:{" "}
                  <span className="text-[#0A7A25]">{sol.capacityRange}</span>
                </p>
              </div>

              <div className="relative z-10 flex flex-col justify-between rounded-2xl border border-white/80 bg-white/85 p-5 backdrop-blur-xs lg:col-span-5">
                <ul className="space-y-2.5 text-xs font-medium text-slate-700 sm:text-sm">
                  {sol.highlights.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className="mt-0.5 font-bold text-[#0A7A25]">✓</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <Link
                    href="/contact"
                    className="rounded-xl bg-[#0A7A25] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#08631D]"
                  >
                    Request Quote →
                  </Link>
                  <Link
                    href="/subsidy"
                    className="rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-[#0A7A25]"
                  >
                    Check Subsidy
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
