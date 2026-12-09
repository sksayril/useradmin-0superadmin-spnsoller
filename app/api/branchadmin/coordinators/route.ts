import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import {
  decryptBranchPassword,
  encryptBranchPassword,
} from "@/lib/branch-password-crypto";
import { getBranchAdminSession } from "@/lib/branchadmin-session";
import { connectToDatabase } from "@/lib/mongodb";
import { Branch } from "@/models/Branch";
import { BranchCoordinator } from "@/models/BranchCoordinator";

function serializeCoordinator(doc: {
  _id: unknown;
  branchId: unknown;
  branchCode: string;
  branchName: string;
  employeeCode: string;
  fullName: string;
  designation?: string;
  phone?: string;
  email?: string;
  passwordEncrypted?: string;
  city?: string;
  monthlyTarget?: number;
  achievedAmount?: number;
  totalSalesCount?: number;
  totalOrdersCount?: number;
  walletBalance?: number;
  baseSalary?: number;
  commissionPercent?: number;
  joiningDate?: string;
  joiningLetterStatus?: string;
  joiningLetterNumber?: string;
  joiningLetterIssuedAt?: Date | null;
  joiningLetterRemarks?: string;
  status?: string;
  onboardingType?: string;
  approvalStatus?: string;
  rejectionReason?: string;
  panNumber?: string;
  panCardUrl?: string;
  aadhaarNumber?: string;
  aadhaarFrontUrl?: string;
  aadhaarBackUrl?: string;
  profilePhotoUrl?: string;
  bankAccountHolder?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankIfscCode?: string;
  cancelledChequeUrl?: string;
}) {
  return {
    id: String(doc._id),
    branchId: String(doc.branchId),
    branchCode: doc.branchCode,
    branchName: doc.branchName,
    employeeCode: doc.employeeCode,
    fullName: doc.fullName,
    designation: doc.designation ?? "Solar Field Coordinator",
    phone: doc.phone ?? "",
    email: doc.email ?? "",
    originalPassword: doc.passwordEncrypted
      ? decryptBranchPassword(doc.passwordEncrypted)
      : "",
    city: doc.city ?? "",
    monthlyTarget: doc.monthlyTarget ?? 250000,
    achievedAmount: doc.achievedAmount ?? 0,
    totalSalesCount: doc.totalSalesCount ?? 0,
    totalOrdersCount: doc.totalOrdersCount ?? 0,
    walletBalance: doc.walletBalance ?? 0,
    baseSalary: doc.baseSalary ?? 18000,
    commissionPercent: doc.commissionPercent ?? 3.5,
    joiningDate: doc.joiningDate ?? "",
    joiningLetterStatus:
      doc.joiningLetterStatus === "Issued" ? "Issued" : "Not Issued",
    joiningLetterNumber: doc.joiningLetterNumber ?? "",
    joiningLetterIssuedAt: doc.joiningLetterIssuedAt
      ? new Date(doc.joiningLetterIssuedAt).toISOString()
      : null,
    joiningLetterRemarks: doc.joiningLetterRemarks ?? "",
    status: doc.status ?? "Active",
    onboardingType: doc.onboardingType ?? "AdminCreated",
    approvalStatus: doc.approvalStatus ?? "Approved",
    rejectionReason: doc.rejectionReason ?? "",
    panNumber: doc.panNumber ?? "",
    panCardUrl: doc.panCardUrl ?? "",
    aadhaarNumber: doc.aadhaarNumber ?? "",
    aadhaarFrontUrl: doc.aadhaarFrontUrl ?? "",
    aadhaarBackUrl: doc.aadhaarBackUrl ?? "",
    profilePhotoUrl: doc.profilePhotoUrl ?? "",
    bankAccountHolder: doc.bankAccountHolder ?? "",
    bankName: doc.bankName ?? "",
    bankAccountNumber: doc.bankAccountNumber ?? "",
    bankIfscCode: doc.bankIfscCode ?? "",
    cancelledChequeUrl: doc.cancelledChequeUrl ?? "",
  };
}

export async function GET() {
  const session = await getBranchAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectToDatabase();
    const docs = await BranchCoordinator.find({ branchId: session.branchId })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      { coordinators: docs.map(serializeCoordinator) },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/branchadmin/coordinators error:", error);
    return NextResponse.json(
      { error: "Unable to load coordinators." },
      { status: 500 }
    );
  }
}

interface CreateCoordinatorBody {
  fullName?: string;
  designation?: string;
  phone?: string;
  email?: string;
  password?: string;
  city?: string;
  monthlyTarget?: number;
  achievedAmount?: number;
  baseSalary?: number;
  commissionPercent?: number;
  joiningDate?: string;
  issueJoiningLetter?: boolean;
  joiningLetterRemarks?: string;
}

export async function POST(request: Request) {
  try {
    const session = await getBranchAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as CreateCoordinatorBody;
    const fullName = body.fullName?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const phone = body.phone?.trim() ?? "";
    const password = body.password?.trim() ?? "";

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Coordinator full name must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid coordinator login email." },
        { status: 400 }
      );
    }
    if (password && password.length < 4) {
      return NextResponse.json(
        { error: "Agent login password must be at least 4 characters." },
        { status: 400 }
      );
    }
    if (password && !email && !phone) {
      return NextResponse.json(
        { error: "Please provide an email or phone number for agent login." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    if (email) {
      const existingEmail = await BranchCoordinator.findOne({ email }).lean();
      if (existingEmail) {
        return NextResponse.json(
          { error: `Email "${email}" is already assigned to another agent.` },
          { status: 409 }
        );
      }
    }

    const count = await BranchCoordinator.countDocuments({
      branchId: session.branchId,
    });
    const suffix = String(101 + count + Math.floor(Math.random() * 10)).padStart(3, "0");
    const employeeCode = `SPN-${session.branchCode.replace(/[^A-Z0-9]/gi, "").slice(0, 4).toUpperCase()}-${suffix}`;
    const todayIso = new Date().toISOString().slice(0, 10);
    const issueNow = Boolean(body.issueJoiningLetter);

    const passwordHash = password ? await bcrypt.hash(password, 10) : "";
    const passwordEncrypted = password ? encryptBranchPassword(password) : "";

    const created = await BranchCoordinator.create({
      branchId: session.branchId,
      branchCode: session.branchCode,
      branchName: session.branchName,
      employeeCode,
      fullName,
      designation: body.designation?.trim() || "Solar Field Coordinator",
      phone,
      email,
      passwordHash,
      passwordEncrypted,
      city: body.city?.trim() || session.city,
      monthlyTarget: Math.max(0, Number(body.monthlyTarget ?? 250000) || 250000),
      achievedAmount: Math.max(0, Number(body.achievedAmount ?? 0) || 0),
      baseSalary: Math.max(0, Number(body.baseSalary ?? 18000) || 18000),
      commissionPercent: Math.max(0, Number(body.commissionPercent ?? 3.5) || 0),
      joiningDate: body.joiningDate?.trim() || todayIso,
      joiningLetterStatus: issueNow ? "Issued" : "Not Issued",
      joiningLetterNumber: issueNow ? `SPN/JL/2026/${employeeCode}` : "",
      joiningLetterIssuedAt: issueNow ? new Date() : null,
      joiningLetterRemarks: body.joiningLetterRemarks?.trim() ?? "",
      status: "Active",
    });

    const totalCount = await BranchCoordinator.countDocuments({
      branchId: session.branchId,
    });
    await Branch.findByIdAndUpdate(session.branchId, {
      $set: { agentsCount: totalCount },
    });

    return NextResponse.json(
      { coordinator: serializeCoordinator(created.toObject()) },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/branchadmin/coordinators error:", error);
    return NextResponse.json(
      { error: "Unable to create coordinator." },
      { status: 500 }
    );
  }
}
