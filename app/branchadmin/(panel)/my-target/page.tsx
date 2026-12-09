"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { BranchTargetDTO } from "@/lib/branchadmin-types";
import { formatINR } from "@/lib/formatters";
import { TargetProgressRing } from "@/components/agent/AgentIcons";

const MONTHS = ["Dec 2026", "Nov 2026", "Jan 2027"] as const;

export default function BranchMyTargetPage() {
  const router = useRouter();
  const [monthKey, setMonthKey] = useState<string>("Dec 2026");
  const [target, setTarget] = useState<BranchTargetDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [coordinators, setCoordinators] = useState<
    {
      id: string;
      fullName: string;
      employeeCode: string;
      designation: string;
      monthlyTarget: number;
      achievedAmount: number;
      commissionPercent: number;
    }[]
  >([]);
  const [savingCoordId, setSavingCoordId] = useState<string | null>(null);

  const loadTarget = useCallback(
    async (month: string) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/branchadmin/target?month=${encodeURIComponent(month)}`,
          { cache: "no-store" }
        );
        if (res.status === 401) {
          router.replace("/branchadmin/login");
          return;
        }
        const data = (await res.json()) as {
          target?: BranchTargetDTO;
          error?: string;
        };
        if (!res.ok || !data.target) {
          setError(data.error || "Unable to load branch target.");
          return;
        }
        setTarget(data.target);
      } catch {
        setError("Network error while loading target.");
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadTarget(monthKey);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadTarget, monthKey]);

  useEffect(() => {
    fetch("/api/branchadmin/coordinators", { cache: "no-store" })
      .then((r) => r.json())
      .then(
        (data: {
          coordinators?: {
            id: string;
            fullName: string;
            employeeCode: string;
            designation: string;
            monthlyTarget: number;
            achievedAmount: number;
            commissionPercent: number;
          }[];
        }) => {
          setCoordinators(data.coordinators ?? []);
        }
      )
      .catch(() => {});
  }, []);

  const handleSaveCoordinatorTarget = async (coord: {
    id: string;
    monthlyTarget: number;
    commissionPercent: number;
  }) => {
    setSavingCoordId(coord.id);
    setBanner(null);
    setError(null);
    try {
      const res = await fetch(`/api/branchadmin/coordinators/${coord.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          monthlyTarget: coord.monthlyTarget,
          commissionPercent: coord.commissionPercent,
        }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        setError(d.error || "Unable to update coordinator target.");
      } else {
        setBanner("Coordinator target & commission updated.");
      }
    } catch {
      setError("Network error while updating coordinator target.");
    } finally {
      setSavingCoordId(null);
    }
  };

  const handleMonthChange = (nextMonth: string) => {
    setLoading(true);
    setBanner(null);
    setError(null);
    setMonthKey(nextMonth);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!target) return;
    setSaving(true);
    setBanner(null);
    setError(null);
    try {
      const res = await fetch("/api/branchadmin/target", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(target),
      });
      const data = (await res.json()) as {
        target?: BranchTargetDTO;
        error?: string;
      };
      if (!res.ok || !data.target) {
        setError(data.error || "Unable to save target.");
        return;
      }
      setTarget(data.target);
      setBanner(`Saved My Target metrics for ${data.target.monthKey}.`);
    } catch {
      setError("Network error while saving target.");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !target) {
    return (
      <div className="space-y-4">
        <div className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  const pct =
    target.revenueTarget > 0
      ? Math.min(
          100,
          Math.round((target.revenueAchieved / target.revenueTarget) * 100)
        )
      : 0;
  const remaining = Math.max(0, target.revenueTarget - target.revenueAchieved);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            My Branch Target &amp; Progress
          </h2>
          <p className="text-xs text-slate-500">
            Track and update your branch revenue, solar kW capacity, leads, and installation targets.
          </p>
        </div>

        <select
          aria-label="Select Target Month"
          value={monthKey}
          onChange={(e) => handleMonthChange(e.target.value)}
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-800 focus:border-emerald-600 focus:outline-none"
        >
          {MONTHS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {banner && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800"
        >
          {banner}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700"
        >
          {error}
        </div>
      )}

      {/* Main Circular Gauge + Pipeline Summary */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="flex flex-col items-center justify-between gap-6 rounded-2xl border border-emerald-200/80 bg-white p-6 shadow-xs sm:flex-row lg:col-span-6">
          <div className="shrink-0">
            <TargetProgressRing percent={pct} size={116} />
          </div>
          <div className="w-full flex-1 space-y-2.5 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Target Amount</span>
              <span className="text-sm font-extrabold text-slate-900">
                {formatINR(target.revenueTarget)}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Achieved So Far</span>
              <span className="text-sm font-extrabold text-[#0A8A2A]">
                {formatINR(target.revenueAchieved)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Remaining</span>
              <span className="text-sm font-extrabold text-amber-600">
                {formatINR(remaining)}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <p className="text-xs font-medium text-slate-500">Solar kW Target</p>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">
              {target.kwAchieved} / {target.kwTarget} kW
            </p>
            <p className="mt-1 text-[11px] text-emerald-700 font-semibold">
              {target.kwTarget > 0
                ? Math.round((target.kwAchieved / target.kwTarget) * 100)
                : 0}
              % installed
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <p className="text-xs font-medium text-slate-500">Monthly Leads</p>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">
              {target.leadsAchieved} / {target.leadsTarget}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">Qualified surveys</p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <p className="text-xs font-medium text-slate-500">Installations</p>
            <p className="mt-2 text-2xl font-extrabold text-[#0A8A2A]">
              {target.installationsAchieved} / {target.installationsTarget}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">Net-metered plants</p>
          </div>
        </div>
      </section>

      {/* Category Breakdown */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900">
          Target by Solar Category
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {target.categories.map((cat) => {
            const catPct =
              cat.target > 0
                ? Math.min(100, Math.round((cat.achieved / cat.target) * 100))
                : 0;
            return (
              <div
                key={cat.name}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-800">{cat.name}</span>
                  <span className="text-[#0A8A2A]">{catPct}%</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {formatINR(cat.achieved)} achieved of {formatINR(cat.target)}
                </p>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-[#0A8A2A]"
                    style={{ width: `${catPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Update Target Form */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900">
          Update My Target &amp; Progress ({target.monthKey})
        </h3>
        <form
          onSubmit={handleSave}
          className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Revenue Target (₹)
            </label>
            <input
              type="number"
              min={0}
              value={target.revenueTarget}
              onChange={(e) =>
                setTarget({ ...target, revenueTarget: Number(e.target.value) || 0 })
              }
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Revenue Achieved (₹)
            </label>
            <input
              type="number"
              min={0}
              value={target.revenueAchieved}
              onChange={(e) =>
                setTarget({ ...target, revenueAchieved: Number(e.target.value) || 0 })
              }
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Solar kW Target
            </label>
            <input
              type="number"
              min={0}
              value={target.kwTarget}
              onChange={(e) =>
                setTarget({ ...target, kwTarget: Number(e.target.value) || 0 })
              }
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Solar kW Achieved
            </label>
            <input
              type="number"
              min={0}
              value={target.kwAchieved}
              onChange={(e) =>
                setTarget({ ...target, kwAchieved: Number(e.target.value) || 0 })
              }
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Leads Target
            </label>
            <input
              type="number"
              min={0}
              value={target.leadsTarget}
              onChange={(e) =>
                setTarget({ ...target, leadsTarget: Number(e.target.value) || 0 })
              }
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Leads Achieved
            </label>
            <input
              type="number"
              min={0}
              value={target.leadsAchieved}
              onChange={(e) =>
                setTarget({ ...target, leadsAchieved: Number(e.target.value) || 0 })
              }
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Installations Target
            </label>
            <input
              type="number"
              min={0}
              value={target.installationsTarget}
              onChange={(e) =>
                setTarget({
                  ...target,
                  installationsTarget: Number(e.target.value) || 0,
                })
              }
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Installations Completed
            </label>
            <input
              type="number"
              min={0}
              value={target.installationsAchieved}
              onChange={(e) =>
                setTarget({
                  ...target,
                  installationsAchieved: Number(e.target.value) || 0,
                })
              }
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-4 flex justify-end pt-1">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#0A8A2A] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#086E21] disabled:opacity-60 cursor-pointer"
            >
              {saving ? "Saving Target..." : "Save Target Updates"}
            </button>
          </div>
        </form>
      </section>

      {/* Coordinator Targets & Commission */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div className="mb-4">
          <h2 className="text-sm font-bold text-slate-900">
            Coordinator Targets &amp; Commission
          </h2>
          <p className="text-xs text-slate-500">
            Assign individual monthly targets and commission % for Field Sales
            Agents and Site Survey Agents. Office Employees do not have sales
            targets.
          </p>
        </div>

        {coordinators.length === 0 ? (
          <p className="text-xs text-slate-500">
            No coordinators found in this branch.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2.5">Coordinator</th>
                  <th className="px-3 py-2.5">Role / Designation</th>
                  <th className="px-3 py-2.5">Monthly Target (₹)</th>
                  <th className="px-3 py-2.5">Commission (%)</th>
                  <th className="px-3 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {coordinators.map((c) => {
                  const isOffice = c.designation === "Office Employee";
                  return (
                    <tr key={c.id}>
                      <td className="px-3 py-2.5 font-bold text-slate-900">
                        {c.fullName}{" "}
                        <span className="text-[10px] font-semibold text-slate-400">
                          ({c.employeeCode})
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-slate-700">
                        {c.designation}
                      </td>
                      <td className="px-3 py-2.5">
                        {isOffice ? (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                            No Target (Office Role)
                          </span>
                        ) : (
                          <input
                            type="number"
                            min={0}
                            value={c.monthlyTarget}
                            onChange={(e) =>
                              setCoordinators((prev) =>
                                prev.map((item) =>
                                  item.id === c.id
                                    ? {
                                        ...item,
                                        monthlyTarget:
                                          Number(e.target.value) || 0,
                                      }
                                    : item
                                )
                              )
                            }
                            className="h-8 w-28 rounded-lg border border-slate-200 px-2 text-xs font-bold text-slate-900 focus:border-emerald-600 focus:outline-none"
                          />
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step="0.1"
                          value={c.commissionPercent}
                          onChange={(e) =>
                            setCoordinators((prev) =>
                              prev.map((item) =>
                                item.id === c.id
                                  ? {
                                      ...item,
                                      commissionPercent:
                                        Number(e.target.value) || 0,
                                    }
                                  : item
                              )
                            )
                          }
                          className="h-8 w-20 rounded-lg border border-slate-200 px-2 text-xs font-bold text-slate-900 focus:border-emerald-600 focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          disabled={savingCoordId === c.id}
                          onClick={() => void handleSaveCoordinatorTarget(c)}
                          className="rounded-lg bg-[#0A8A2A] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#086E21] disabled:opacity-60 cursor-pointer"
                        >
                          {savingCoordId === c.id ? "Saving..." : "Save"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
