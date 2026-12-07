import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import {
  decryptBranchPassword,
  encryptBranchPassword,
} from "@/lib/branch-password-crypto";
import { attachBranchSessionCookie } from "@/lib/branchadmin-session";
import { ensureBranchTarget } from "@/lib/branchadmin-bootstrap";
import { connectToDatabase } from "@/lib/mongodb";
import { Branch } from "@/models/Branch";
import { BranchCoordinator } from "@/models/BranchCoordinator";
import { BranchPnlEntry } from "@/models/BranchPnlEntry";

interface BranchLoginBody {
  identifier?: string;
  password?: string;
  rememberMe?: boolean;
  isDemo?: boolean;
}

async function ensureDemoBranch() {
  const existingWithPwd = await Branch.findOne({
    status: { $ne: "Inactive" },
    $or: [
      { adminPasswordHash: { $exists: true, $ne: "" } },
      { adminPasswordEncrypted: { $exists: true, $ne: "" } },
    ],
  }).sort({ createdAt: -1 });

  if (existingWithPwd) {
    return existingWithPwd;
  }

  const demoPwd = "Branch@123";
  const [hash] = await Promise.all([bcrypt.hash(demoPwd, 10)]);
  const encrypted = encryptBranchPassword(demoPwd);

  const created = await Branch.create({
    name: "Salt Lake Solar Hub",
    code: "KOL-01",
    city: "Kolkata",
    state: "West Bengal",
    address: "Sector V, Salt Lake, Kolkata",
    phone: "+91 87773 76112",
    email: "kolkata@spnsolarenergy.com",
    adminName: "Arjun Chatterjee",
    adminEmail: "admin.kolkata@spnsolar.com",
    adminPasswordHash: hash,
    adminPasswordEncrypted: encrypted,
    monthlyTarget: 600000,
    targetKw: 30,
    agentsCount: 2,
    revenue: 420000,
    cost: 275000,
    pnl: 145000,
    margin: 34.5,
    status: "Active",
  });

  const [ag1Hash, ag2Hash] = await Promise.all([
    bcrypt.hash("Agent@1234", 10),
    bcrypt.hash("Priya@123", 10),
  ]);

  await BranchCoordinator.insertMany([
    {
      branchId: created._id,
      branchCode: created.code,
      branchName: created.name,
      employeeCode: "SPN-KOL-101",
      fullName: "Sayril Ahmed",
      designation: "Senior Solar Coordinator",
      phone: "+91 98301 22410",
      email: "sayril.coordinator@spnsolar.com",
      passwordHash: ag1Hash,
      passwordEncrypted: encryptBranchPassword("Agent@1234"),
      city: "Kolkata",
      monthlyTarget: 300000,
      achievedAmount: 215000,
      totalSalesCount: 14,
      totalOrdersCount: 19,
      walletBalance: 18400,
      baseSalary: 22000,
      commissionPercent: 4.0,
      joiningDate: "2026-10-15",
      joiningLetterStatus: "Issued",
      joiningLetterNumber: "SPN/JL/2026/KOL-101",
      joiningLetterIssuedAt: new Date(),
      status: "Active",
    },
    {
      branchId: created._id,
      branchCode: created.code,
      branchName: created.name,
      employeeCode: "SPN-KOL-102",
      fullName: "Priya Sen",
      designation: "Field Survey Coordinator",
      phone: "+91 98302 55890",
      email: "priya.sen@spnsolar.com",
      passwordHash: ag2Hash,
      passwordEncrypted: encryptBranchPassword("Priya@123"),
      city: "Salt Lake",
      monthlyTarget: 220000,
      achievedAmount: 145000,
      totalSalesCount: 9,
      totalOrdersCount: 12,
      walletBalance: 11250,
      baseSalary: 18500,
      commissionPercent: 3.5,
      joiningDate: "2026-11-01",
      joiningLetterStatus: "Not Issued",
      status: "Active",
    },
  ]);

  await BranchPnlEntry.insertMany([
    {
      branchId: created._id,
      title: "5 kW Residential Rooftop — New Town",
      type: "Revenue",
      category: "Solar Installation",
      amount: 285000,
      entryDate: "2026-12-03",
      coordinatorName: "Sayril Ahmed",
      notes: "CESC net-meter system commissioned",
    },
    {
      branchId: created._id,
      title: "3 kW Home Solar — Baguiati",
      type: "Revenue",
      category: "Solar Installation",
      amount: 135000,
      entryDate: "2026-12-05",
      coordinatorName: "Priya Sen",
      notes: "PM Surya Ghar subsidy filing completed",
    },
    {
      branchId: created._id,
      title: "Modules, Inverter & Structure Procurement",
      type: "Expense",
      category: "Equipment & Material",
      amount: 210000,
      entryDate: "2026-12-02",
      coordinatorName: "Sayril Ahmed",
      notes: "DCR Mono-PERC batch",
    },
    {
      branchId: created._id,
      title: "Coordinator Commissions & Site Logistics",
      type: "Expense",
      category: "Coordinator Commission",
      amount: 65000,
      entryDate: "2026-12-06",
      coordinatorName: "Priya Sen",
      notes: "Field travel & installation team payout",
    },
  ]);

  await ensureBranchTarget(created);
  return created;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as BranchLoginBody;
    const isDemo = Boolean(body.isDemo);
    const rememberMe = body.rememberMe ?? true;

    await connectToDatabase();

    let branch;
    if (isDemo) {
      branch = await ensureDemoBranch();
    } else {
      const rawIdentifier = body.identifier?.trim() ?? "";
      const password = body.password ?? "";

      if (!rawIdentifier) {
        return NextResponse.json(
          { error: "Please enter your Branch Admin email or branch code." },
          { status: 400 }
        );
      }
      if (!password) {
        return NextResponse.json(
          { error: "Please enter your password." },
          { status: 400 }
        );
      }

      const lowerId = rawIdentifier.toLowerCase();
      const upperId = rawIdentifier.toUpperCase();

      branch = await Branch.findOne({
        $or: [
          { adminEmail: lowerId },
          { email: lowerId },
          { code: upperId },
        ],
      });

      if (!branch) {
        return NextResponse.json(
          { error: "No Branch Admin account found matching that email or code." },
          { status: 401 }
        );
      }

      if (branch.status === "Inactive") {
        return NextResponse.json(
          { error: "This branch is currently marked Inactive by Super Admin." },
          { status: 403 }
        );
      }

      const hasHash = Boolean(branch.adminPasswordHash);
      const hasEnc = Boolean(branch.adminPasswordEncrypted);
      if (!hasHash && !hasEnc) {
        return NextResponse.json(
          {
            error:
              "Password is not set for this branch yet. Ask Super Admin to set a Branch Admin password.",
          },
          { status: 401 }
        );
      }

      let valid = false;
      if (hasHash) {
        valid = await bcrypt.compare(password, branch.adminPasswordHash);
      }
      if (!valid && hasEnc) {
        valid = decryptBranchPassword(branch.adminPasswordEncrypted) === password;
      }

      if (!valid) {
        return NextResponse.json(
          { error: "Invalid Branch Admin password." },
          { status: 401 }
        );
      }
    }

    await ensureBranchTarget(branch);

    const sessionPayload = {
      branchId: String(branch._id),
      branchCode: branch.code,
      branchName: branch.name,
      city: branch.city,
      adminName:
        branch.adminName && branch.adminName !== "Unassigned"
          ? branch.adminName
          : `${branch.name} Admin`,
      adminEmail: branch.adminEmail || branch.email || `${branch.code.toLowerCase()}@spnsolar.com`,
      role: "Branch Admin" as const,
    };

    const response = NextResponse.json(
      { user: sessionPayload },
      { status: 200 }
    );
    attachBranchSessionCookie(response, sessionPayload, rememberMe);
    return response;
  } catch (error) {
    console.error("POST /api/branchadmin/login error:", error);
    return NextResponse.json(
      { error: "Unable to complete Branch Admin login." },
      { status: 500 }
    );
  }
}
