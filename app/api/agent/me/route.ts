import { NextResponse } from "next/server";
import { getAgentSession } from "@/lib/agent-session";
import { ensureBranchTarget } from "@/lib/branchadmin-bootstrap";
import { connectToDatabase } from "@/lib/mongodb";
import { Branch } from "@/models/Branch";
import { BranchCoordinator } from "@/models/BranchCoordinator";

export async function GET() {
  const session = await getAgentSession();
  if (!session || session.coordinatorId === "demo-agent") {
    return NextResponse.json(
      { authenticated: false, isDemo: true },
      { status: 200 }
    );
  }

  try {
    await connectToDatabase();
    const coordinator = await BranchCoordinator.findById(
      session.coordinatorId
    ).lean();
    if (!coordinator) {
      return NextResponse.json(
        { authenticated: false, isDemo: true },
        { status: 200 }
      );
    }

    const branch = await Branch.findById(coordinator.branchId).lean();
    if (!branch) {
      return NextResponse.json(
        { authenticated: false, isDemo: true },
        { status: 200 }
      );
    }

    const target = await ensureBranchTarget(branch);

    return NextResponse.json(
      {
        authenticated: true,
        isDemo: false,
        agent: {
          coordinatorId: String(coordinator._id),
          employeeCode: coordinator.employeeCode,
          fullName: coordinator.fullName,
          email: coordinator.email || "",
          phone: coordinator.phone || "",
          designation: coordinator.designation,
          city: coordinator.city || branch.city,
          monthlyTarget: coordinator.monthlyTarget,
          achievedAmount: coordinator.achievedAmount,
          totalSalesCount: coordinator.totalSalesCount ?? 0,
          totalOrdersCount: coordinator.totalOrdersCount ?? 0,
          walletBalance: coordinator.walletBalance ?? 0,
          baseSalary: coordinator.baseSalary,
          commissionPercent: coordinator.commissionPercent,
          joiningDate: coordinator.joiningDate || "",
          joiningLetterStatus: coordinator.joiningLetterStatus,
          joiningLetterNumber: coordinator.joiningLetterNumber,
          joiningLetterIssuedAt: coordinator.joiningLetterIssuedAt
            ? new Date(coordinator.joiningLetterIssuedAt).toISOString()
            : null,
          joiningLetterRemarks: coordinator.joiningLetterRemarks || "",
          profilePhotoUrl: coordinator.profilePhotoUrl || "",
        },
        branch: {
          id: String(branch._id),
          code: branch.code,
          name: branch.name,
          city: branch.city,
          adminName: branch.adminName,
          monthlyTarget: target.revenueTarget,
          monthlyAchieved: target.revenueAchieved,
          kwTarget: target.kwTarget,
          kwAchieved: target.kwAchieved,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/agent/me error:", error);
    return NextResponse.json(
      { authenticated: false, isDemo: true },
      { status: 200 }
    );
  }
}
