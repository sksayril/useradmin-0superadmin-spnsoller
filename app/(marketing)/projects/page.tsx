import type { Metadata } from "next";
import { PageBanner } from "@/components/landing/PageBanner";
import { ProjectsGallery } from "@/components/landing/ProjectsGallery";
import { SOLAR_IMAGES } from "@/lib/spn-solar-data";

export const metadata: Metadata = {
  title: "Solar Projects",
  description:
    "Explore residential, commercial, and hybrid rooftop solar installations by SPN Solar Energy across West Bengal.",
};

export default function ProjectsPage() {
  return (
    <main>
      <PageBanner
        badge="Completed Projects"
        image={SOLAR_IMAGES.grid}
        title="Proven Rooftop Solar Installations"
        description="Filter our residential, commercial, and hybrid solar deployments generating clean power across Kolkata and West Bengal."
      />

      <section className="bg-transparent py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ProjectsGallery />
        </div>
      </section>
    </main>
  );
}
