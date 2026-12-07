import { NextResponse } from "next/server";
import { ensureBranchTarget } from "@/lib/branchadmin-bootstrap";
import { getBranchAdminSession } from "@/lib/branchadmin-session";
import { connectToDatabase } from "@/lib/mongodb";
import { Branch } from "@/models/Branch";
import { BranchCoordinator } from "@/models/BranchCoordinator";
import { BranchPnlEntry } from "@/models/BranchPnlEntry";

export async function GET() {
  const session = await getBranchAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectToDatabase();

    const branch = await Branch.findById(session.branchId).lean();
    if (!branch) {
      return NextResponse.json({ error: "Branch not found." }, { status: 404 });
    }

    const [targetDoc, coordinators, pnlEntries] = await Promise.all([
      ensureBranchTarget(branch),
      BranchCoordinator.find({ branchId: branch._id })
        .sort({ createdAt: -1 })
        .lean(),
      BranchPnlEntry.find({ branchId: branch._id })
        .sort({ entryDate: -1, createdAt: -1 })
        .lean(),
    ]);

    const entriesRevenue = pnlEntries
      .filter((e) => e.type === "Revenue")
      .reduce((acc, e) => acc + e.amount, 0);
    const entriesCost = pnlEntries
      .filter((e) => e.type === "Expense")
      .reduce((acc, e) => acc + e.amount, 0);

    const totalRevenue = entriesRevenue > 0 ? entriesRevenue : branch.revenue ?? 0;
    const totalCost = entriesCost > 0 ? entriesCost : branch.cost ?? 0;
    const netPnl = totalRevenue - totalCost;
    const margin =
      totalRevenue > 0 ? Number(((netPnl / totalRevenue) * 100).toFixed(1)) : 0;

    const joiningLettersIssued = coordinators.filter(
      (c) => c.joiningLetterStatus === "Issued"
    ).length;

    return NextResponse.json(
      {
        profile: {
          branchId: String(branch._id),
          branchCode: branch.code,
          branchName: branch.name,
          city: branch.city,
          state: branch.state,
          adminName: branch.adminName,
          adminEmail: branch.adminEmail || branch.email || "",
          status: branch.status,
        },
        kpis: {
          coordinatorsCount: coordinators.length,
          activeCoordinators: coordinators.filter((c) => c.status === "Active").length,
          joiningLettersIssued,
          totalRevenue,
          totalCost,
          netPnl,
          margin,
          monthlyTarget: targetDoc.revenueTarget,
          monthlyAchieved: targetDoc.revenueAchieved,
          kwTarget: targetDoc.kwTarget,
          kwAchieved: targetDoc.kwAchieved,
        },
        recentCoordinators: coordinators.slice(0, 5).map((c) => ({
          id: String(c._id),
          employeeCode: c.employeeCode,
          fullName: c.fullName,
          designation: c.designation,
          monthlyTarget: c.monthlyTarget,
          achievedAmount: c.achievedAmount,
          joiningLetterStatus: c.joiningLetterStatus,
          status: c.status,
        })),
        recentPnlEntries: pnlEntries.slice(0, 5).map((e) => ({
          id: String(e._id),
          title: e.title,
          type: e.type,
          category: e.category,
          amount: e.amount,
          entryDate: e.entryDate,
          coordinatorName: e.coordinatorName,
        })),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/branchadmin/me error:", error);
    return NextResponse.json(
      { error: "Unable to load Branch Admin dashboard." },
      { status: 500 }
    );
  }
}
