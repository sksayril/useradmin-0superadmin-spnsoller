"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BackArrowIcon } from "@/components/user/UserIcons";
import { AgentMobileShell } from "@/components/agent/AgentMobileShell";

interface AttendanceRecord {
  id: string;
  dateKey: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  checkInLat: number | null;
  checkInLng: number | null;
  status: string;
}

function getLocation(): Promise<{ lat: number | null; lng: number | null }> {
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      resolve({ lat: null, lng: null });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }),
      () => resolve({ lat: null, lng: null }),
      { timeout: 5000 }
    );
  });
}

export default function AgentAttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [today, setToday] = useState<AttendanceRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/agent/attendance", { cache: "no-store" });
      const data = (await res.json()) as {
        today?: AttendanceRecord | null;
        records?: AttendanceRecord[];
      };
      setToday(data.today ?? null);
      setRecords(data.records ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAttendance();
  }, [loadAttendance]);

  const handleAction = async (action: "check_in" | "check_out") => {
    setSubmitting(true);
    setMessage(null);
    setError(null);
    try {
      const coords = await getLocation();
      const res = await fetch("/api/agent/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          lat: coords.lat,
          lng: coords.lng,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Failed to record attendance.");
      } else {
        setMessage(
          action === "check_in"
            ? "Checked in successfully with location!"
            : "Checked out successfully!"
        );
        await loadAttendance();
      }
    } catch {
      setError("Network error recording attendance.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AgentMobileShell>
      <div className="px-4 pt-4">
        <header className="flex items-center gap-3">
          <Link
            href="/agent/home"
            aria-label="Back to Agent Home"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800"
          >
            <BackArrowIcon className="h-4 w-4" />
          </Link>
          <h1 className="text-lg font-extrabold text-slate-900">
            Attendance Log
          </h1>
        </header>

        {message && (
          <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-[#0E7A26]">
            {message}
          </div>
        )}
        {error && (
          <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <section className="mt-4 rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">Today&apos;s Status</p>
          <p className="mt-1 text-base font-extrabold text-slate-900">
            {today
              ? today.checkOutTime
                ? "Duty Completed (Checked Out)"
                : "On Duty (Checked In)"
              : "Not Checked In Yet"}
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={submitting || Boolean(today?.checkInTime)}
              onClick={() => void handleAction("check_in")}
              className="rounded-xl bg-[#0E7A26] py-2.5 text-xs font-bold text-white disabled:opacity-50 cursor-pointer"
            >
              {today?.checkInTime ? "Checked In ✓" : "Check In Now"}
            </button>
            <button
              type="button"
              disabled={
                submitting || !today?.checkInTime || Boolean(today?.checkOutTime)
              }
              onClick={() => void handleAction("check_out")}
              className="rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white disabled:opacity-50 cursor-pointer"
            >
              {today?.checkOutTime ? "Checked Out ✓" : "Check Out"}
            </button>
          </div>
        </section>

        <section className="mt-4 space-y-2.5 pb-4">
          {loading ? (
            <p className="text-xs text-slate-500">Loading attendance...</p>
          ) : records.length === 0 ? (
            <p className="text-xs text-slate-500">No attendance records yet.</p>
          ) : (
            records.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {entry.dateKey}
                  </p>
                  <p className="text-xs text-slate-500">
                    In:{" "}
                    {entry.checkInTime
                      ? new Date(entry.checkInTime).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "--"}{" "}
                    · Out:{" "}
                    {entry.checkOutTime
                      ? new Date(entry.checkOutTime).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "--"}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-[#0E7A26]">
                  {entry.status}
                </span>
              </div>
            ))
          )}
        </section>
      </div>
    </AgentMobileShell>
  );
}
