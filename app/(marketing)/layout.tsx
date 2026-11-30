import React from "react";
import { MorningBirdAudio } from "@/components/landing/MorningBirdAudio";
import { MorningSunriseBackdrop } from "@/components/landing/MorningSunriseBackdrop";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteNavbar } from "@/components/landing/SiteNavbar";
import { SolarIntroLoader } from "@/components/landing/SolarIntroLoader";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SolarIntroLoader />
      <MorningBirdAudio />
      <MorningSunriseBackdrop>
        <div className="flex min-h-screen flex-col bg-transparent text-slate-900">
          <SiteNavbar />
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </div>
      </MorningSunriseBackdrop>
    </>
  );
}
