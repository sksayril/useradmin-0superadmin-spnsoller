import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Branch } from "@/models/Branch";

export async function GET() {
  try {
    await connectToDatabase();
    const branches = await Branch.find()
      .sort({ createdAt: -1 })
      .lean();

    const items = branches.map((b) => ({
      id: String(b._id),
      name: b.name,
      code: b.code,
      city: b.city,
      state: b.state,
      adminName: b.adminName || "Unassigned",
      adminEmail: b.adminEmail || "",
      monthlyTarget: b.monthlyTarget ?? 500000,
      targetKw: b.targetKw ?? 25,
      commissionPercent:
        typeof (b as { commissionPercent?: number }).commissionPercent === "number"
          ? (b as { commissionPercent?: number }).commissionPercent!
          : 5,
      revenue: b.revenue ?? 0,
      agentsCount: b.agentsCount ?? 0,
      status: b.status ?? "Active",
    }));

    return NextResponse.json({ branches: items });
  } catch (error) {
    console.error("GET /api/superadmin/targets error:", error);
    return NextResponse.json(
      { error: "Unable to load branch targets." },
      { status: 500 }
    );
  }
}

interface UpdateTargetBody {
  branchId?: string;
  monthlyTarget?: number;
  targetKw?: number;
  commissionPercent?: number;
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as UpdateTargetBody;
    const branchId = body.branchId?.trim();
    if (!branchId || !mongoose.Types.ObjectId.isValid(branchId)) {
      return NextResponse.json(
        { error: "Valid branchId is required." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const branch = await Branch.findById(branchId);
    if (!branch) {
      return NextResponse.json(
        { error: "Branch not found." },
        { status: 404 }
      );
    }

    if (typeof body.monthlyTarget === "number" && body.monthlyTarget >= 0) {
      branch.monthlyTarget = Math.round(body.monthlyTarget);
    }
    if (typeof body.targetKw === "number" && body.targetKw >= 0) {
      branch.targetKw = Number(body.targetKw);
    }
    if (
      typeof body.commissionPercent === "number" &&
      body.commissionPercent >= 0 &&
      body.commissionPercent <= 100
    ) {
      branch.commissionPercent = Number(body.commissionPercent);
    }

    await branch.save();

    return NextResponse.json({
      ok: true,
      branch: {
        id: String(branch._id),
        name: branch.name,
        code: branch.code,
        monthlyTarget: branch.monthlyTarget,
        targetKw: branch.targetKw,
        commissionPercent: branch.commissionPercent,
      },
    });
  } catch (error) {
    console.error("PATCH /api/superadmin/targets error:", error);
    return NextResponse.json(
      { error: "Unable to update branch target." },
      { status: 500 }
    );
  }
}
