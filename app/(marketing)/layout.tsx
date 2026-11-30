import React from "react";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteNavbar } from "@/components/landing/SiteNavbar";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <SiteNavbar />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
