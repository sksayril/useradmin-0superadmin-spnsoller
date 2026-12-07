import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { encryptBranchPassword } from "@/lib/branch-password-crypto";
import { serializeBranch } from "@/lib/branch-serializer";
import type { BranchStatus } from "@/lib/branch-types";
import { connectToDatabase } from "@/lib/mongodb";
import { Branch } from "@/models/Branch";

interface UpdateBranchBody {
  name?: string;
  code?: string;
  city?: string;
  state?: string;
  address?: string;
  phone?: string;
  email?: string;
  adminName?: string;
  adminEmail?: string;
  adminPassword?: string;
  monthlyTarget?: number;
  targetKw?: number;
  agentsCount?: number;
  revenue?: number;
  cost?: number;
  status?: BranchStatus;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid branch ID." }, { status: 400 });
    }

    const body = (await request.json()) as UpdateBranchBody;
    await connectToDatabase();

    const branch = await Branch.findById(id);
    if (!branch) {
      return NextResponse.json({ error: "Branch not found." }, { status: 404 });
    }

    if (typeof body.name === "string") {
      const nextName = body.name.trim();
      if (nextName.length < 2) {
        return NextResponse.json(
          { error: "Branch name must be at least 2 characters." },
          { status: 400 }
        );
      }
      const escaped = nextName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const duplicateName = await Branch.findOne({
        _id: { $ne: branch._id },
        name: { $regex: `^${escaped}$`, $options: "i" },
      }).lean();
      if (duplicateName) {
        return NextResponse.json(
          { error: `A branch named "${nextName}" already exists.` },
          { status: 409 }
        );
      }
      branch.name = nextName;
    }

    if (typeof body.code === "string" && body.code.trim()) {
      const nextCode = body.code.trim().toUpperCase();
      const duplicateCode = await Branch.findOne({
        _id: { $ne: branch._id },
        code: nextCode,
      }).lean();
      if (duplicateCode) {
        return NextResponse.json(
          { error: `Branch code "${nextCode}" is already in use.` },
          { status: 409 }
        );
      }
      branch.code = nextCode;
    }

    if (typeof body.city === "string") {
      const nextCity = body.city.trim();
      if (nextCity.length < 2) {
        return NextResponse.json(
          { error: "City must be at least 2 characters." },
          { status: 400 }
        );
      }
      branch.city = nextCity;
    }

    if (typeof body.state === "string") {
      branch.state = body.state.trim() || "West Bengal";
    }
    if (typeof body.address === "string") {
      branch.address = body.address.trim();
    }
    if (typeof body.phone === "string") {
      branch.phone = body.phone.trim();
    }
    if (typeof body.email === "string") {
      const nextEmail = body.email.trim().toLowerCase();
      if (nextEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
        return NextResponse.json(
          { error: "Please enter a valid branch contact email." },
          { status: 400 }
        );
      }
      branch.email = nextEmail;
    }
    if (typeof body.adminName === "string") {
      branch.adminName = body.adminName.trim() || "Unassigned";
    }
    if (typeof body.adminEmail === "string") {
      const nextAdminEmail = body.adminEmail.trim().toLowerCase();
      if (nextAdminEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextAdminEmail)) {
        return NextResponse.json(
          { error: "Please enter a valid Branch Admin login email." },
          { status: 400 }
        );
      }
      if (nextAdminEmail) {
        const dupAdmin = await Branch.findOne({
          _id: { $ne: branch._id },
          adminEmail: nextAdminEmail,
        }).lean();
        if (dupAdmin) {
          return NextResponse.json(
            { error: `Branch Admin email "${nextAdminEmail}" is already in use.` },
            { status: 409 }
          );
        }
      }
      branch.adminEmail = nextAdminEmail;
    }
    if (typeof body.adminPassword === "string" && body.adminPassword.trim().length > 0) {
      const cleanPwd = body.adminPassword.trim();
      if (cleanPwd.length < 4) {
        return NextResponse.json(
          { error: "Branch Admin password must be at least 4 characters." },
          { status: 400 }
        );
      }
      branch.adminPasswordHash = await bcrypt.hash(cleanPwd, 10);
      branch.adminPasswordEncrypted = encryptBranchPassword(cleanPwd);
    }
    if (typeof body.monthlyTarget === "number" && body.monthlyTarget >= 0) {
      branch.monthlyTarget = body.monthlyTarget;
    }
    if (typeof body.targetKw === "number" && body.targetKw >= 0) {
      branch.targetKw = body.targetKw;
    }
    if (typeof body.agentsCount === "number" && body.agentsCount >= 0) {
      branch.agentsCount = body.agentsCount;
    }
    if (typeof body.revenue === "number" && body.revenue >= 0) {
      branch.revenue = body.revenue;
    }
    if (typeof body.cost === "number" && body.cost >= 0) {
      branch.cost = body.cost;
    }
    if (
      body.status === "Active" ||
      body.status === "Growing" ||
      body.status === "Inactive"
    ) {
      branch.status = body.status;
    }

    branch.pnl = branch.revenue - branch.cost;
    branch.margin =
      branch.revenue > 0
        ? Number(((branch.pnl / branch.revenue) * 100).toFixed(1))
        : 0;

    await branch.save();

    return NextResponse.json(
      { branch: serializeBranch(branch.toObject(), { includePassword: true }) },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/superadmin/branches/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to update branch." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid branch ID." }, { status: 400 });
    }

    await connectToDatabase();
    const deleted = await Branch.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: "Branch not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/superadmin/branches/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to delete branch." },
      { status: 500 }
    );
  }
}
