import type { Metadata } from "next";
import { CardBackdropImage } from "@/components/landing/CardBackdropImage";
import { ContactSurveyForm } from "@/components/landing/ContactSurveyForm";
import { PageBanner } from "@/components/landing/PageBanner";
import { SOLAR_IMAGES, SPN_COMPANY } from "@/lib/spn-solar-data";

export const metadata: Metadata = {
  title: "Contact & Free Site Survey",
  description:
    "Contact SPN Solar Energy (+91 87773 76112 / +91 91432 53680) to book a free rooftop solar site survey and subsidy consultation.",
};

export default function ContactPage() {
  return (
    <main>
      <PageBanner
        badge="Contact Us"
        image={SOLAR_IMAGES.grid}
        title="Schedule Your Free Solar Site Survey"
        description={`Connect with ${SPN_COMPANY.legalName} for residential & commercial solar quotes and PM Surya Ghar assistance.`}
      />

      <section className="bg-transparent py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-5 lg:col-span-5">
            <div className="group relative overflow-hidden rounded-3xl border border-slate-200/90 p-6 shadow-xs">
              <CardBackdropImage src={SOLAR_IMAGES.residential} tone="light" />
              <div className="relative z-10">
                <h2 className="text-base font-extrabold text-slate-900">
                  Direct Phone Support
                </h2>
                <p className="mt-2 text-sm font-bold text-[#0A7A25]">
                  {SPN_COMPANY.phones[0]}
                </p>
                <p className="mt-1 text-sm font-bold text-[#0A7A25]">
                  {SPN_COMPANY.phones[1]}
                </p>
                <p className="mt-3 text-xs text-slate-600">
                  Available Monday – Saturday, 9:30 AM – 7:00 PM IST
                </p>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-3xl border border-slate-200/90 p-6 shadow-xs">
              <CardBackdropImage src={SOLAR_IMAGES.commercial} tone="light" />
              <div className="relative z-10">
                <h2 className="text-base font-extrabold text-slate-900">
                  Service Coverage
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  {SPN_COMPANY.region} — supporting WBSEDCL and CESC residential
                  &amp; commercial solar installations, net metering, and AMC
                  maintenance.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactSurveyForm />
          </div>
        </div>
      </section>
    </main>
  );
}
