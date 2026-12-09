import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import {
  decryptBranchPassword,
  encryptBranchPassword,
} from "@/lib/branch-password-crypto";
import { getBranchAdminSession } from "@/lib/branchadmin-session";
import { connectToDatabase } from "@/lib/mongodb";
import { Branch } from "@/models/Branch";
import { BranchCoordinator } from "@/models/BranchCoordinator";

interface UpdateCoordinatorBody {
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
  status?: "Active" | "On Leave" | "Inactive";
  issueJoiningLetter?: boolean;
  joiningLetterRemarks?: string;
  decision?: "approve" | "reject";
  rejectionReason?: string;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getBranchAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid coordinator ID." },
        { status: 400 }
      );
    }

    const body = (await request.json()) as UpdateCoordinatorBody;
    await connectToDatabase();

    const doc = await BranchCoordinator.findOne({
      _id: id,
      branchId: session.branchId,
    });
    if (!doc) {
      return NextResponse.json(
        { error: "Coordinator not found in your branch." },
        { status: 404 }
      );
    }

    if (typeof body.fullName === "string" && body.fullName.trim().length >= 2) {
      doc.fullName = body.fullName.trim();
    }
    if (typeof body.designation === "string" && body.designation.trim()) {
      doc.designation = body.designation.trim();
    }
    if (typeof body.phone === "string") doc.phone = body.phone.trim();
    if (typeof body.email === "string") {
      const nextEmail = body.email.trim().toLowerCase();
      if (nextEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
        return NextResponse.json(
          { error: "Please enter a valid coordinator email." },
          { status: 400 }
        );
      }
      if (nextEmail) {
        const dup = await BranchCoordinator.findOne({
          _id: { $ne: doc._id },
          email: nextEmail,
        }).lean();
        if (dup) {
          return NextResponse.json(
            { error: `Email "${nextEmail}" is already in use.` },
            { status: 409 }
          );
        }
      }
      doc.email = nextEmail;
    }
    if (typeof body.password === "string" && body.password.trim().length > 0) {
      const cleanPwd = body.password.trim();
      if (cleanPwd.length < 4) {
        return NextResponse.json(
          { error: "Password must be at least 4 characters." },
          { status: 400 }
        );
      }
      doc.passwordHash = await bcrypt.hash(cleanPwd, 10);
      doc.passwordEncrypted = encryptBranchPassword(cleanPwd);
    }
    if (typeof body.city === "string") doc.city = body.city.trim();
    if (typeof body.monthlyTarget === "number" && body.monthlyTarget >= 0) {
      doc.monthlyTarget = body.monthlyTarget;
    }
    if (typeof body.achievedAmount === "number" && body.achievedAmount >= 0) {
      doc.achievedAmount = body.achievedAmount;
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
    if (typeof body.joiningDate === "string" && body.joiningDate.trim()) {
      doc.joiningDate = body.joiningDate.trim();
    }
    if (
      body.status === "Active" ||
      body.status === "On Leave" ||
      body.status === "Inactive"
    ) {
      doc.status = body.status;
    }
    if (typeof body.joiningLetterRemarks === "string") {
      doc.joiningLetterRemarks = body.joiningLetterRemarks.trim();
    }

    if (body.decision === "approve") {
      doc.approvalStatus = "Approved";
      doc.status = "Active";
      doc.rejectionReason = "";
      if (doc.employeeCode.startsWith("REQ-")) {
        doc.employeeCode = doc.employeeCode.replace(/^REQ-/, "SPN-");
      }
    } else if (body.decision === "reject") {
      doc.approvalStatus = "Rejected";
      doc.status = "Inactive";
      doc.rejectionReason =
        body.rejectionReason?.trim() || "KYC verification did not meet criteria.";
    }

    if (body.issueJoiningLetter) {
      doc.joiningLetterStatus = "Issued";
      if (!doc.joiningLetterNumber) {
        doc.joiningLetterNumber = `SPN/JL/2026/${doc.employeeCode}`;
      }
      doc.joiningLetterIssuedAt = new Date();
      if (!doc.joiningDate) {
        doc.joiningDate = new Date().toISOString().slice(0, 10);
      }
    }

    await doc.save();

    if (body.decision === "approve" || body.decision === "reject") {
      const approvedCount = await BranchCoordinator.countDocuments({
        branchId: session.branchId,
        approvalStatus: { $ne: "Rejected" },
        status: { $ne: "Inactive" },
      });
      await Branch.findByIdAndUpdate(session.branchId, {
        $set: { agentsCount: approvedCount },
      });
    }

    return NextResponse.json(
      {
        coordinator: {
          id: String(doc._id),
          branchId: String(doc.branchId),
          branchCode: doc.branchCode,
          branchName: doc.branchName,
          employeeCode: doc.employeeCode,
          fullName: doc.fullName,
          designation: doc.designation,
          phone: doc.phone,
          email: doc.email,
          originalPassword: doc.passwordEncrypted
            ? decryptBranchPassword(doc.passwordEncrypted)
            : "",
          city: doc.city,
          monthlyTarget: doc.monthlyTarget,
          achievedAmount: doc.achievedAmount,
          totalSalesCount: doc.totalSalesCount ?? 0,
          totalOrdersCount: doc.totalOrdersCount ?? 0,
          walletBalance: doc.walletBalance ?? 0,
          baseSalary: doc.baseSalary,
          commissionPercent: doc.commissionPercent,
          joiningDate: doc.joiningDate,
          joiningLetterStatus: doc.joiningLetterStatus,
          joiningLetterNumber: doc.joiningLetterNumber,
          joiningLetterIssuedAt: doc.joiningLetterIssuedAt
            ? new Date(doc.joiningLetterIssuedAt).toISOString()
            : null,
          joiningLetterRemarks: doc.joiningLetterRemarks,
          status: doc.status,
          onboardingType: doc.onboardingType,
          approvalStatus: doc.approvalStatus,
          rejectionReason: doc.rejectionReason,
          panNumber: doc.panNumber,
          panCardUrl: doc.panCardUrl,
          aadhaarNumber: doc.aadhaarNumber,
          aadhaarFrontUrl: doc.aadhaarFrontUrl,
          aadhaarBackUrl: doc.aadhaarBackUrl,
          profilePhotoUrl: doc.profilePhotoUrl,
          bankAccountHolder: doc.bankAccountHolder,
          bankName: doc.bankName,
          bankAccountNumber: doc.bankAccountNumber,
          bankIfscCode: doc.bankIfscCode,
          cancelledChequeUrl: doc.cancelledChequeUrl,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/branchadmin/coordinators/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to update coordinator." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getBranchAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid coordinator ID." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const deleted = await BranchCoordinator.findOneAndDelete({
      _id: id,
      branchId: session.branchId,
    }).lean();

    if (!deleted) {
      return NextResponse.json(
        { error: "Coordinator not found." },
        { status: 404 }
      );
    }

    const totalCount = await BranchCoordinator.countDocuments({
      branchId: session.branchId,
    });
    await Branch.findByIdAndUpdate(session.branchId, {
      $set: { agentsCount: totalCount },
    });

    return NextResponse.json({ deleted: true }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/branchadmin/coordinators/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to delete coordinator." },
      { status: 500 }
    );
  }
}
