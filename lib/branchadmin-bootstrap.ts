import type { Types } from "mongoose";
import { BranchTarget } from "@/models/BranchTarget";

export const DEFAULT_MONTH_KEY = "Dec 2026";

/** Ensures a BranchTarget document exists in MongoDB for the given branch and month. */
export async function ensureBranchTarget(branch: {
  _id: Types.ObjectId | string;
  monthlyTarget?: number;
  targetKw?: number;
  revenue?: number;
}, monthKey = DEFAULT_MONTH_KEY) {
  const existing = await BranchTarget.findOne({
    branchId: branch._id,
    monthKey,
  });
  if (existing) return existing;

  const baseTarget = branch.monthlyTarget && branch.monthlyTarget > 0
    ? branch.monthlyTarget
    : 500000;
  const baseAchieved = branch.revenue && branch.revenue > 0
    ? Math.round(branch.revenue * 0.68)
    : Math.round(baseTarget * 0.64);
  const kwTarget = branch.targetKw && branch.targetKw > 0 ? branch.targetKw : 25;
  const kwAchieved = Math.round(kwTarget * (baseTarget > 0 ? Math.min(1, baseAchieved / baseTarget) : 0.64));

  return BranchTarget.create({
    branchId: branch._id,
    monthKey,
    revenueTarget: baseTarget,
    revenueAchieved: baseAchieved,
    kwTarget,
    kwAchieved,
    leadsTarget: 45,
    leadsAchieved: 31,
    installationsTarget: 10,
    installationsAchieved: 7,
    categories: [
      {
        name: "Solar Panels (Mono-PERC / TOPCon)",
        target: Math.round(baseTarget * 0.48),
        achieved: Math.round(baseAchieved * 0.50),
        unit: "₹",
      },
      {
        name: "On-Grid & Hybrid Inverters",
        target: Math.round(baseTarget * 0.24),
        achieved: Math.round(baseAchieved * 0.23),
        unit: "₹",
      },
      {
        name: "Battery & Backup Systems",
        target: Math.round(baseTarget * 0.16),
        achieved: Math.round(baseAchieved * 0.15),
        unit: "₹",
      },
      {
        name: "Net Metering & AMC Services",
        target: Math.round(baseTarget * 0.12),
        achieved: Math.round(baseAchieved * 0.12),
        unit: "₹",
      },
    ],
  });
}
