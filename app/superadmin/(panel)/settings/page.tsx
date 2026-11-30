import type { Metadata } from "next";
import Link from "next/link";
import { DEMO_CREDENTIALS } from "@/lib/superadmin-auth";
import { SettingsIcon } from "@/components/superadmin/panel/PanelIcons";

export const metadata: Metadata = {
  title: "Settings",
  description: "Super Admin account preferences and portal configuration.",
};

export default function SettingsPage() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
          Settings
        </h2>
        <p className="text-xs text-slate-500">
          Super Admin profile and demo portal preferences.
        </p>
      </div>

      <section className="max-w-2xl rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-[#0A8A2A]">
            <SettingsIcon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Super Admin Profile
            </h3>
            <p className="text-xs text-slate-500">
              Full platform access across branches, admins, products, and PnL.
            </p>
          </div>
        </div>

        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between border-b border-slate-100 pb-2.5">
            <dt className="text-slate-500">Name</dt>
            <dd className="font-semibold text-slate-900">{DEMO_CREDENTIALS.name}</dd>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2.5">
            <dt className="text-slate-500">Email</dt>
            <dd className="font-semibold text-slate-900">{DEMO_CREDENTIALS.email}</dd>
          </div>
          <div className="flex justify-between pb-1">
            <dt className="text-slate-500">Role</dt>
            <dd className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              {DEMO_CREDENTIALS.role}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/superadmin/login"
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Switch Account
          </Link>
          <Link
            href="/superadmin/dashboard"
            className="rounded-lg bg-[#0A8A2A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#086E21]"
          >
            Return to Dashboard
          </Link>
        </div>
      </section>
    </div>
  );
}
