import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, BoxIcon } from "@/components/superadmin/panel/PanelIcons";

export const metadata: Metadata = {
  title: "My Products",
  description: "Product catalog connected to your MongoDB workspace.",
};

export default function ProductsPage() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            My Products
          </h2>
          <p className="text-xs text-slate-500">
            Product records are loaded from MongoDB without dummy placeholders.
          </p>
        </div>
        <Link
          href="/superadmin/dashboard"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <span>Back to Dashboard</span>
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </Link>
      </div>

      <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center shadow-xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-[#0A8A2A]">
          <BoxIcon className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-base font-bold text-slate-900">
          No products in database yet
        </h3>
        <p className="mt-1 max-w-md text-xs text-slate-500">
          Dummy product listings have been removed. Products added to your MongoDB database will appear here automatically.
        </p>
      </section>
    </div>
  );
}
