import { NextResponse } from "next/server";
import {
  DEFAULT_MONTH_KEY,
  ensureBranchTarget,
} from "@/lib/branchadmin-bootstrap";
import { getBranchAdminSession } from "@/lib/branchadmin-session";
import { connectToDatabase } from "@/lib/mongodb";
import { Branch } from "@/models/Branch";

export async function GET(request: Request) {
  const session = await getBranchAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const monthKey = searchParams.get("month")?.trim() || DEFAULT_MONTH_KEY;

    await connectToDatabase();
    const branch = await Branch.findById(session.branchId).lean();
    if (!branch) {
      return NextResponse.json({ error: "Branch not found." }, { status: 404 });
    }

    const target = await ensureBranchTarget(branch, monthKey);

    return NextResponse.json(
      {
        target: {
          id: String(target._id),
          monthKey: target.monthKey,
          revenueTarget: target.revenueTarget,
          revenueAchieved: target.revenueAchieved,
          kwTarget: target.kwTarget,
          kwAchieved: target.kwAchieved,
          leadsTarget: target.leadsTarget,
          leadsAchieved: target.leadsAchieved,
          installationsTarget: target.installationsTarget,
          installationsAchieved: target.installationsAchieved,
          categories: target.categories,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/branchadmin/target error:", error);
    return NextResponse.json(
      { error: "Unable to load branch targets." },
      { status: 500 }
    );
  }
}

interface UpdateTargetBody {
  monthKey?: string;
  revenueTarget?: number;
  revenueAchieved?: number;
  kwTarget?: number;
  kwAchieved?: number;
  leadsTarget?: number;
  leadsAchieved?: number;
  installationsTarget?: number;
  installationsAchieved?: number;
  categories?: {
    name: string;
    target: number;
    achieved: number;
    unit?: string;
  }[];
}

export async function PUT(request: Request) {
  try {
    const session = await getBranchAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as UpdateTargetBody;
    const monthKey = body.monthKey?.trim() || DEFAULT_MONTH_KEY;

    await connectToDatabase();
    const branch = await Branch.findById(session.branchId);
    if (!branch) {
      return NextResponse.json({ error: "Branch not found." }, { status: 404 });
    }

    const target = await ensureBranchTarget(branch, monthKey);

    if (typeof body.revenueTarget === "number" && body.revenueTarget >= 0) {
      target.revenueTarget = body.revenueTarget;
      branch.monthlyTarget = body.revenueTarget;
    }
    if (typeof body.revenueAchieved === "number" && body.revenueAchieved >= 0) {
      target.revenueAchieved = body.revenueAchieved;
    }
    if (typeof body.kwTarget === "number" && body.kwTarget >= 0) {
      target.kwTarget = body.kwTarget;
      branch.targetKw = body.kwTarget;
    }
    if (typeof body.kwAchieved === "number" && body.kwAchieved >= 0) {
      target.kwAchieved = body.kwAchieved;
    }
    if (typeof body.leadsTarget === "number" && body.leadsTarget >= 0) {
      target.leadsTarget = body.leadsTarget;
    }
    if (typeof body.leadsAchieved === "number" && body.leadsAchieved >= 0) {
      target.leadsAchieved = body.leadsAchieved;
    }
    if (
      typeof body.installationsTarget === "number" &&
      body.installationsTarget >= 0
    ) {
      target.installationsTarget = body.installationsTarget;
    }
    if (
      typeof body.installationsAchieved === "number" &&
      body.installationsAchieved >= 0
    ) {
      target.installationsAchieved = body.installationsAchieved;
    }
    if (Array.isArray(body.categories)) {
      target.categories.splice(
        0,
        target.categories.length,
        ...body.categories.map((c) => ({
          name: String(c.name || "Solar Category").trim(),
          target: Math.max(0, Number(c.target) || 0),
          achieved: Math.max(0, Number(c.achieved) || 0),
          unit: c.unit || "₹",
        }))
      );
    }

    await Promise.all([target.save(), branch.save()]);

    return NextResponse.json(
      {
        target: {
          id: String(target._id),
          monthKey: target.monthKey,
          revenueTarget: target.revenueTarget,
          revenueAchieved: target.revenueAchieved,
          kwTarget: target.kwTarget,
          kwAchieved: target.kwAchieved,
          leadsTarget: target.leadsTarget,
          leadsAchieved: target.leadsAchieved,
          installationsTarget: target.installationsTarget,
          installationsAchieved: target.installationsAchieved,
          categories: target.categories,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PUT /api/branchadmin/target error:", error);
    return NextResponse.json(
      { error: "Unable to save branch target." },
      { status: 500 }
    );
  }
}
