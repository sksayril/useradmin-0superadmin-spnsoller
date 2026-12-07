import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { encryptBranchPassword } from "@/lib/branch-password-crypto";
import { serializeBranch } from "@/lib/branch-serializer";
import type { BranchDTO, BranchesSummaryDTO, BranchStatus } from "@/lib/branch-types";
import { connectToDatabase } from "@/lib/mongodb";
import { Branch } from "@/models/Branch";

interface CreateBranchBody {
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

function computeSummary(branches: BranchDTO[]): BranchesSummaryDTO {
  const totalBranches = branches.length;
  const activeBranches = branches.filter((b) => b.status !== "Inactive").length;
  const assignedAdmins = new Set(
    branches
      .map((b) => b.adminName.trim())
      .filter((name) => name.length > 0 && name.toLowerCase() !== "unassigned")
  ).size;
  const totalAgents = branches.reduce((acc, b) => acc + b.agentsCount, 0);
  const totalRevenue = branches.reduce((acc, b) => acc + b.revenue, 0);
  const totalCost = branches.reduce((acc, b) => acc + b.cost, 0);
  const netPnl = totalRevenue - totalCost;
  const margin =
    totalRevenue > 0 ? Number(((netPnl / totalRevenue) * 100).toFixed(1)) : 0;

  return {
    totalBranches,
    activeBranches,
    assignedAdmins,
    totalAgents,
    totalRevenue,
    totalCost,
    netPnl,
    margin,
  };
}

function generateBranchCode(name: string, existingCount: number): string {
  const letters = name
    .replace(/[^a-zA-Z]/g, "")
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, "B");
  const num = String(existingCount + 1).padStart(2, "0");
  return `${letters}-${num}`;
}

export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim().toLowerCase() ?? "";
    const statusFilter = searchParams.get("status")?.trim() ?? "All";
    const sortMode = searchParams.get("sort")?.trim() ?? "revenue";

    const sortSpec: Record<string, 1 | -1> =
      sortMode === "recent"
        ? { createdAt: -1, revenue: -1 }
        : { revenue: -1, createdAt: -1 };

    const allDocs = await Branch.find({}).sort(sortSpec).lean();
    const allSerialized = allDocs.map((doc) =>
      serializeBranch(doc, { includePassword: true })
    );
    const summary = computeSummary(allSerialized);

    const filtered = allSerialized.filter((branch) => {
      const matchesStatus =
        statusFilter === "All" || branch.status === statusFilter;
      if (!matchesStatus) return false;

      if (!search) return true;
      return (
        branch.name.toLowerCase().includes(search) ||
        branch.code.toLowerCase().includes(search) ||
        branch.city.toLowerCase().includes(search) ||
        branch.adminName.toLowerCase().includes(search) ||
        branch.adminEmail.toLowerCase().includes(search)
      );
    });

    return NextResponse.json(
      { branches: filtered, summary },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/superadmin/branches error:", error);
    return NextResponse.json(
      { error: "Unable to fetch branches from database." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateBranchBody;
    const name = body.name?.trim() ?? "";
    const city = body.city?.trim() ?? "";
    const state = body.state?.trim() || "West Bengal";
    const address = body.address?.trim() ?? "";
    const phone = body.phone?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const adminName = body.adminName?.trim() || "Unassigned";
    const adminEmail = (body.adminEmail?.trim().toLowerCase() || email);
    const adminPassword = body.adminPassword?.trim() ?? "";
    const monthlyTarget = Math.max(0, Number(body.monthlyTarget ?? 500000) || 500000);
    const targetKw = Math.max(0, Number(body.targetKw ?? 25) || 25);
    const agentsCount = Math.max(0, Number(body.agentsCount ?? 0) || 0);
    const revenue = Math.max(0, Number(body.revenue ?? 0) || 0);
    const cost = Math.max(0, Number(body.cost ?? 0) || 0);
    const status: BranchStatus =
      body.status === "Growing" || body.status === "Inactive"
        ? body.status
        : "Active";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Branch name must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (city.length < 2) {
      return NextResponse.json(
        { error: "City is required (at least 2 characters)." },
        { status: 400 }
      );
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid branch contact email." },
        { status: 400 }
      );
    }
    if (adminEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid Branch Admin login email." },
        { status: 400 }
      );
    }
    if (adminPassword && adminPassword.length < 4) {
      return NextResponse.json(
        { error: "Branch Admin password must be at least 4 characters." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    if (adminEmail) {
      const duplicateAdminEmail = await Branch.findOne({ adminEmail }).lean();
      if (duplicateAdminEmail) {
        return NextResponse.json(
          { error: `Branch Admin email "${adminEmail}" is already assigned to another branch.` },
          { status: 409 }
        );
      }
    }

    const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const duplicateName = await Branch.findOne({
      name: { $regex: `^${escapedName}$`, $options: "i" },
    }).lean();
    if (duplicateName) {
      return NextResponse.json(
        { error: `A branch named "${name}" already exists.` },
        { status: 409 }
      );
    }

    const existingCount = await Branch.countDocuments();
    let code = (body.code?.trim().toUpperCase() || generateBranchCode(name, existingCount));

    const duplicateCode = await Branch.findOne({ code }).lean();
    if (duplicateCode) {
      if (body.code?.trim()) {
        return NextResponse.json(
          { error: `Branch code "${code}" is already in use.` },
          { status: 409 }
        );
      }
      code = `${code}-${Math.floor(10 + Math.random() * 90)}`;
    }

    const pnl = revenue - cost;
    const margin =
      revenue > 0 ? Number(((pnl / revenue) * 100).toFixed(1)) : 0;

    const adminPasswordHash = adminPassword
      ? await bcrypt.hash(adminPassword, 10)
      : "";
    const adminPasswordEncrypted = adminPassword
      ? encryptBranchPassword(adminPassword)
      : "";

    const created = await Branch.create({
      name,
      code,
      city,
      state,
      address,
      phone,
      email,
      adminName,
      adminEmail,
      adminPasswordHash,
      adminPasswordEncrypted,
      monthlyTarget,
      targetKw,
      agentsCount,
      revenue,
      cost,
      pnl,
      margin,
      status,
    });

    return NextResponse.json(
      { branch: serializeBranch(created.toObject(), { includePassword: true }) },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/superadmin/branches error:", error);
    return NextResponse.json(
      { error: "Unable to create branch in database." },
      { status: 500 }
    );
  }
}
