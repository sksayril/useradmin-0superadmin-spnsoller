import React from "react";

const SIDEBAR_ITEMS = [
  { label: "Dashboard", active: true },
  { label: "Branches", active: false },
  { label: "Branch Admins", active: false },
  { label: "My Products", active: false },
  { label: "My Agents", active: false },
  { label: "My PnL", active: false },
  { label: "Reports", active: false },
  { label: "Settings", active: false },
];

const KPI_CARDS = [
  { label: "Total Branches", value: "12", accent: "bg-emerald-100 text-emerald-700" },
  { label: "Branch Admins", value: "36", accent: "bg-green-100 text-green-700" },
  { label: "My Products", value: "158", accent: "bg-teal-100 text-teal-700" },
  { label: "My Agents", value: "421", accent: "bg-lime-100 text-lime-700" },
];

/** Compact laptop dashboard preview rendered on the Super Admin signup showcase panel. */
export function DashboardPreview() {
  return (
    <div className="w-full max-w-[460px] select-none" aria-hidden="true">
      {/* Laptop Screen Frame */}
      <div className="rounded-t-xl border-[5px] border-slate-900 bg-slate-900 shadow-2xl overflow-hidden">
        <div className="flex bg-[#F8FAFC] text-slate-800 h-[218px]">
          {/* Mini Sidebar */}
          <aside className="w-[104px] shrink-0 bg-[#042F1A] text-white/80 p-2.5 flex flex-col">
            <div className="flex items-center gap-1.5 mb-2.5">
              <span className="h-3.5 w-3.5 rounded-sm bg-emerald-400 inline-block shrink-0" />
              <div className="leading-none">
                <div className="text-[8px] font-bold text-white">Cripcccode</div>
                <div className="text-[5.5px] text-emerald-300/80">Super Admin Panel</div>
              </div>
            </div>

            <nav className="space-y-0.5 flex-1">
              {SIDEBAR_ITEMS.map((item) => (
                <div
                  key={item.label}
                  className={`px-2 py-1 rounded text-[7px] font-medium truncate ${
                    item.active
                      ? "bg-emerald-600/90 text-white shadow-sm"
                      : "text-emerald-100/70"
                  }`}
                >
                  {item.label}
                </div>
              ))}
            </nav>
          </aside>

          {/* Mini Dashboard Main */}
          <div className="flex-1 p-2.5 flex flex-col justify-between overflow-hidden">
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-1.5">
              <div>
                <div className="text-[8.5px] font-bold text-slate-900">Hi, Super Admin</div>
                <div className="text-[6px] text-slate-500">
                  Here&apos;s what&apos;s happening across all branches.
                </div>
              </div>
              <div className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[6px] font-medium text-slate-600 whitespace-nowrap">
                Nov 1, 2026 - Nov 29, 2026
              </div>
            </div>

            {/* KPI Row */}
            <div>
              <div className="text-[7.5px] font-semibold text-slate-800 mb-1">
                Dashboard Overview
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {KPI_CARDS.map((card) => (
                  <div
                    key={card.label}
                    className="rounded-md border border-slate-200/90 bg-white px-1.5 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                  >
                    <div className="flex items-center gap-1">
                      <span className={`h-2.5 w-2.5 rounded-sm ${card.accent} shrink-0`} />
                      <span className="text-[5.5px] text-slate-500 truncate">
                        {card.label}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[10px] font-bold text-slate-900 leading-tight">
                      {card.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Revenue & PnL Chart */}
            <div className="rounded-md border border-slate-200/90 bg-white p-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[7px] font-semibold text-slate-800">
                  Revenue &amp; PnL Overview
                </span>
                <div className="flex items-center gap-2 text-[5.5px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-700" />
                    Revenue
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    PnL
                  </span>
                </div>
              </div>

              <svg viewBox="0 0 280 62" className="w-full h-[54px]" fill="none">
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="62" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#16A34A" stopOpacity="0.30" />
                    <stop offset="100%" stopColor="#16A34A" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                {/* Horizontal grid lines */}
                <line x1="20" y1="10" x2="274" y2="10" stroke="#E2E8F0" strokeWidth="0.6" />
                <line x1="20" y1="24" x2="274" y2="24" stroke="#E2E8F0" strokeWidth="0.6" />
                <line x1="20" y1="38" x2="274" y2="38" stroke="#E2E8F0" strokeWidth="0.6" />
                <line x1="20" y1="52" x2="274" y2="52" stroke="#CBD5E1" strokeWidth="0.7" />
                {/* Y Labels */}
                <text x="2" y="12" fill="#94A3B8" fontSize="5.5">15L</text>
                <text x="2" y="26" fill="#94A3B8" fontSize="5.5">12L</text>
                <text x="2" y="40" fill="#94A3B8" fontSize="5.5">6L</text>
                <text x="5" y="53" fill="#94A3B8" fontSize="5.5">0</text>
                {/* Area */}
                <path
                  d="M22 46 L52 40 L84 42 L116 33 L148 37 L180 28 L212 22 L244 25 L270 12 L270 52 L22 52 Z"
                  fill="url(#revFill)"
                />
                {/* Revenue Line */}
                <path
                  d="M22 46 L52 40 L84 42 L116 33 L148 37 L180 28 L212 22 L244 25 L270 12"
                  stroke="#15803D"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* PnL Line */}
                <path
                  d="M22 49 L52 46 L84 47 L116 42 L148 44 L180 39 L212 36 L244 37 L270 29"
                  stroke="#4ADE80"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Dots */}
                {[
                  [22, 46],
                  [52, 40],
                  [84, 42],
                  [116, 33],
                  [148, 37],
                  [180, 28],
                  [212, 22],
                  [244, 25],
                  [270, 12],
                ].map(([cx, cy], idx) => (
                  <circle key={idx} cx={cx} cy={cy} r="1.8" fill="#15803D" stroke="#fff" strokeWidth="0.7" />
                ))}
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Laptop Base */}
      <div className="relative mx-auto h-3 w-[106%] -ml-[3%] rounded-b-xl bg-gradient-to-b from-slate-300 via-slate-200 to-slate-400 shadow-lg">
        <div className="mx-auto h-1 w-16 rounded-b bg-slate-400/80" />
      </div>
    </div>
  );
}
