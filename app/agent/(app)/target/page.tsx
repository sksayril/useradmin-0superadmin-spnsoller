import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AgentTargetView } from "@/components/agent/AgentTargetView";

export const metadata: Metadata = {
  title: "Target & Activity",
  description: "Agent monthly targets, category breakdown, and field metrics.",
};

export default function AgentTargetPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-center text-xs text-slate-500">
          Loading Target &amp; Activity...
        </div>
      }
    >
      <AgentTargetView />
    </Suspense>
  );
}
