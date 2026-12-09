import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { decryptBranchPassword } from "@/lib/branch-password-crypto";
import { connectToDatabase } from "@/lib/mongodb";
import { Branch } from "@/models/Branch";
import { BranchCoordinator } from "@/models/BranchCoordinator";

import { getS3Config } from "@/lib/s3";

function normalizeS3Url(url?: string): string {
  if (!url) return "";
  const prefix = "/api/upload/s3?key=";
  if (url.startsWith(prefix)) {
    const key = decodeURIComponent(url.slice(prefix.length));
    const { bucket, region } = getS3Config();
    return `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
  }
  return url;
}

function serializeAgentRequest(doc: {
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
  baseSalary?: number;
  commissionPercent?: number;
  joiningDate?: string;
  joiningLetterStatus?: string;
  joiningLetterNumber?: string;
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
  createdAt?: Date;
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
    baseSalary: doc.baseSalary ?? 18000,
    commissionPercent: doc.commissionPercent ?? 3.5,
    joiningDate: doc.joiningDate ?? "",
    joiningLetterStatus:
      doc.joiningLetterStatus === "Issued" ? "Issued" : "Not Issued",
    joiningLetterNumber: doc.joiningLetterNumber ?? "",
    status: doc.status ?? "Active",
    onboardingType: doc.onboardingType ?? "AdminCreated",
    approvalStatus: doc.approvalStatus ?? "Approved",
    rejectionReason: doc.rejectionReason ?? "",
    panNumber: doc.panNumber ?? "",
    panCardUrl: normalizeS3Url(doc.panCardUrl),
    aadhaarNumber: doc.aadhaarNumber ?? "",
    aadhaarFrontUrl: normalizeS3Url(doc.aadhaarFrontUrl),
    aadhaarBackUrl: normalizeS3Url(doc.aadhaarBackUrl),
    profilePhotoUrl: normalizeS3Url(doc.profilePhotoUrl),
    bankAccountHolder: doc.bankAccountHolder ?? "",
    bankName: doc.bankName ?? "",
    bankAccountNumber: doc.bankAccountNumber ?? "",
    bankIfscCode: doc.bankIfscCode ?? "",
    cancelledChequeUrl: normalizeS3Url(doc.cancelledChequeUrl),
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : new Date().toISOString(),
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const branchId = searchParams.get("branchId")?.trim() ?? "";
    const approvalStatus = searchParams.get("approvalStatus")?.trim() ?? "";

    await connectToDatabase();

    const query: Record<string, unknown> = {};
    if (branchId && mongoose.Types.ObjectId.isValid(branchId)) {
      query.branchId = branchId;
    }
    if (
      approvalStatus === "Pending" ||
      approvalStatus === "Approved" ||
      approvalStatus === "Rejected"
    ) {
      query.approvalStatus = approvalStatus;
    }

    const docs = await BranchCoordinator.find(query)
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      { requests: docs.map(serializeAgentRequest) },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/superadmin/agent-requests error:", error);
    return NextResponse.json(
      { error: "Unable to load agent signup requests." },
      { status: 500 }
    );
  }
}

interface DecisionBody {
  id?: string;
  decision?: "approve" | "reject";
  rejectionReason?: string;
  monthlyTarget?: number;
  baseSalary?: number;
  commissionPercent?: number;
  issueJoiningLetter?: boolean;
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as DecisionBody;
    const id = body.id?.trim() ?? "";
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid request ID." }, { status: 400 });
    }
    if (body.decision !== "approve" && body.decision !== "reject") {
      return NextResponse.json(
        { error: "Decision must be 'approve' or 'reject'." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const doc = await BranchCoordinator.findById(id);
    if (!doc) {
      return NextResponse.json(
        { error: "Agent request not found." },
        { status: 404 }
      );
    }

    if (body.decision === "approve") {
      doc.approvalStatus = "Approved";
      doc.status = "Active";
      doc.rejectionReason = "";
      if (doc.employeeCode.startsWith("REQ-")) {
        doc.employeeCode = doc.employeeCode.replace(/^REQ-/, "SPN-");
      }
      if (typeof body.monthlyTarget === "number" && body.monthlyTarget >= 0) {
        doc.monthlyTarget = body.monthlyTarget;
      }
      if (typeof body.baseSalary === "number" && body.baseSalary >= 0) {
        doc.baseSalary = body.baseSalary;
      }
      if (
        typeof body.commissionPercent === "number" &&
        body.commissionPercent >= 0
      ) {
        doc.commissionPercent = body.commissionPercent;
      }
      if (body.issueJoiningLetter) {
        doc.joiningLetterStatus = "Issued";
        doc.joiningLetterNumber = `SPN/JL/2026/${doc.employeeCode}`;
        doc.joiningLetterIssuedAt = new Date();
      }
    } else {
      doc.approvalStatus = "Rejected";
      doc.status = "Inactive";
      doc.rejectionReason =
        body.rejectionReason?.trim() || "KYC verification did not pass review.";
    }

    await doc.save();

    const activeCount = await BranchCoordinator.countDocuments({
      branchId: doc.branchId,
      approvalStatus: { $ne: "Rejected" },
      status: { $ne: "Inactive" },
    });
    await Branch.findByIdAndUpdate(doc.branchId, {
      $set: { agentsCount: activeCount },
    });

    return NextResponse.json(
      { request: serializeAgentRequest(doc.toObject()) },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/superadmin/agent-requests error:", error);
    return NextResponse.json(
      { error: "Unable to process agent request decision." },
      { status: 500 }
    );
  }
}
