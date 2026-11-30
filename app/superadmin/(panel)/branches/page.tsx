import React, { Suspense } from "react";
import type { Metadata } from "next";
import { BranchesManager } from "@/components/superadmin/branches/BranchesManager";

export const metadata: Metadata = {
  title: "Branches",
  description: "Create, fetch, and manage all business branches in MongoDB.",
};

export default function BranchesPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-sm text-slate-500">
          Loading branches...
        </div>
      }
    >
      <BranchesManager />
    </Suspense>
  );
}
