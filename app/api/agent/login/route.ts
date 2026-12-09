import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { DEMO_AGENT_PROFILE } from "@/lib/agent-dummy-data";
import { attachAgentSessionCookie } from "@/lib/agent-session";
import { decryptBranchPassword } from "@/lib/branch-password-crypto";
import { ensureBranchTarget } from "@/lib/branchadmin-bootstrap";
import { connectToDatabase } from "@/lib/mongodb";
import { Branch } from "@/models/Branch";
import { BranchCoordinator } from "@/models/BranchCoordinator";

interface AgentLoginBody {
  identifier?: string;
  password?: string;
  isDemo?: boolean;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AgentLoginBody;
    const isDemo = Boolean(body.isDemo);
    const trimmedId = body.identifier?.trim() ?? "";
    const password = body.password?.trim() ?? "";

    if (
      isDemo ||
      (trimmedId.toLowerCase() === DEMO_AGENT_PROFILE.email &&
        password === DEMO_AGENT_PROFILE.password)
    ) {
      // Try finding an existing active coordinator if MongoDB has one; otherwise use demo session
      try {
        await connectToDatabase();
        const seeded = await BranchCoordinator.findOne({
          status: { $ne: "Inactive" },
          approvalStatus: { $ne: "Rejected" },
        })
          .sort({ createdAt: 1 })
          .lean();

        if (seeded) {
          const branch = await Branch.findById(seeded.branchId).lean();
          if (branch && branch.status !== "Inactive") {
            const target = await ensureBranchTarget(branch);
            const tokenPayload = {
              coordinatorId: String(seeded._id),
              employeeCode: seeded.employeeCode,
              fullName: seeded.fullName,
              email: seeded.email || DEMO_AGENT_PROFILE.email,
              phone: seeded.phone || DEMO_AGENT_PROFILE.phone,
              designation: seeded.designation || "Solar Field Coordinator",
              branchId: String(branch._id),
              branchCode: branch.code,
              branchName: branch.name,
              city: branch.city,
            };
            const res = NextResponse.json(
              {
                isDemo: false,
                agent: {
                  ...tokenPayload,
                  monthlyTarget: seeded.monthlyTarget,
                  achievedAmount: seeded.achievedAmount,
                  totalSalesCount: seeded.totalSalesCount ?? 0,
                  totalOrdersCount: seeded.totalOrdersCount ?? 0,
                  walletBalance: seeded.walletBalance ?? 0,
                  baseSalary: seeded.baseSalary,
                  commissionPercent: seeded.commissionPercent,
                  joiningDate: seeded.joiningDate || "",
                  joiningLetterStatus: seeded.joiningLetterStatus,
                  joiningLetterNumber: seeded.joiningLetterNumber,
                  joiningLetterIssuedAt: seeded.joiningLetterIssuedAt
                    ? new Date(seeded.joiningLetterIssuedAt).toISOString()
                    : null,
                  joiningLetterRemarks: seeded.joiningLetterRemarks || "",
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
            attachAgentSessionCookie(res, tokenPayload, true);
            return res;
          }
        }
      } catch {
        // Fallback smoothly to demo session when DB isn't reachable
      }

      const demoPayload = {
        coordinatorId: "demo-agent",
        employeeCode: DEMO_AGENT_PROFILE.agentCode,
        fullName: DEMO_AGENT_PROFILE.name,
        email: DEMO_AGENT_PROFILE.email,
        phone: DEMO_AGENT_PROFILE.phone,
        designation: "Solar Field Coordinator",
        branchId: "demo-branch",
        branchCode: "KOL-01",
        branchName: DEMO_AGENT_PROFILE.branch,
        city: "Kolkata",
      };
      const res = NextResponse.json(
        { isDemo: true, agent: demoPayload },
        { status: 200 }
      );
      attachAgentSessionCookie(res, demoPayload, true);
      return res;
    }

    if (!trimmedId) {
      return NextResponse.json(
        { error: "Please enter your Email, Phone Number, or Coordinator Code." },
        { status: 400 }
      );
    }
    if (!password) {
      return NextResponse.json(
        { error: "Please enter the password created by your Branch Admin." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const lowerId = trimmedId.toLowerCase();
    const upperId = trimmedId.toUpperCase();
    const coordinator = await BranchCoordinator.findOne({
      $or: [
        { email: lowerId },
        { phone: trimmedId },
        { employeeCode: upperId },
      ],
    });

    if (!coordinator) {
      return NextResponse.json(
        { error: "No Coordinator / Agent found with that email, phone, or code." },
        { status: 401 }
      );
    }

    if (coordinator.approvalStatus === "Pending") {
      return NextResponse.json(
        {
          error: `Your application for ${coordinator.branchName} (${coordinator.branchCode}) is pending approval from your Branch Admin / Super Admin.`,
        },
        { status: 403 }
      );
    }

    if (coordinator.approvalStatus === "Rejected") {
      return NextResponse.json(
        {
          error: `Your application for ${coordinator.branchName} was not approved${
            coordinator.rejectionReason ? `: ${coordinator.rejectionReason}` : "."
          }`,
        },
        { status: 403 }
      );
    }

    if (coordinator.status === "Inactive") {
      return NextResponse.json(
        { error: "Your Coordinator account is currently Inactive." },
        { status: 403 }
      );
    }

    const branch = await Branch.findById(coordinator.branchId).lean();
    if (!branch || branch.status === "Inactive") {
      return NextResponse.json(
        { error: "Your assigned branch is currently Inactive." },
        { status: 403 }
      );
    }

    const hasHash = Boolean(coordinator.passwordHash);
    const hasEnc = Boolean(coordinator.passwordEncrypted);
    if (!hasHash && !hasEnc) {
      return NextResponse.json(
        {
          error:
            "Password is not set for this Coordinator yet. Contact your Branch Admin.",
        },
        { status: 401 }
      );
    }

    let valid = false;
    if (hasHash) {
      valid = await bcrypt.compare(password, coordinator.passwordHash);
    }
    if (!valid && hasEnc) {
      valid = decryptBranchPassword(coordinator.passwordEncrypted) === password;
    }

    if (!valid) {
      return NextResponse.json(
        { error: "Invalid password. Please check with your Branch Admin." },
        { status: 401 }
      );
    }

    const target = await ensureBranchTarget(branch);
    const tokenPayload = {
      coordinatorId: String(coordinator._id),
      employeeCode: coordinator.employeeCode,
      fullName: coordinator.fullName,
      email: coordinator.email || "",
      phone: coordinator.phone || "",
      designation: coordinator.designation,
      branchId: String(branch._id),
      branchCode: branch.code,
      branchName: branch.name,
      city: branch.city,
    };

    const response = NextResponse.json(
      {
        isDemo: false,
        agent: {
          ...tokenPayload,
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
    attachAgentSessionCookie(response, tokenPayload, true);
    return response;
  } catch (error) {
    console.error("POST /api/agent/login error:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
