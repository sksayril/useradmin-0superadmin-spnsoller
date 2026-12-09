import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { encryptBranchPassword } from "@/lib/branch-password-crypto";
import { connectToDatabase } from "@/lib/mongodb";
import { Branch } from "@/models/Branch";
import { BranchCoordinator } from "@/models/BranchCoordinator";

interface AgentSignupBody {
  // Step 1
  fullName?: string;
  email?: string;
  phone?: string;
  city?: string;
  designation?: string;
  password?: string;
  branchId?: string;
  // Step 2: KYC
  panNumber?: string;
  panCardUrl?: string;
  panCardKey?: string;
  aadhaarNumber?: string;
  aadhaarFrontUrl?: string;
  aadhaarFrontKey?: string;
  aadhaarBackUrl?: string;
  aadhaarBackKey?: string;
  profilePhotoUrl?: string;
  profilePhotoKey?: string;
  // Step 3: Bank Details
  bankAccountHolder?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankIfscCode?: string;
  cancelledChequeUrl?: string;
  cancelledChequeKey?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AgentSignupBody;

    const fullName = body.fullName?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const phone = body.phone?.trim() ?? "";
    const city = body.city?.trim() ?? "";
    const designation = body.designation?.trim() || "Solar Field Coordinator";
    const password = body.password?.trim() ?? "";
    const branchId = body.branchId?.trim() ?? "";

    const panNumber = body.panNumber?.trim().toUpperCase() ?? "";
    const panCardUrl = body.panCardUrl?.trim() ?? "";
    const panCardKey = body.panCardKey?.trim() ?? "";
    const aadhaarNumber = (body.aadhaarNumber ?? "").replace(/\s+/g, "");
    const aadhaarFrontUrl = body.aadhaarFrontUrl?.trim() ?? "";
    const aadhaarFrontKey = body.aadhaarFrontKey?.trim() ?? "";
    const aadhaarBackUrl = body.aadhaarBackUrl?.trim() ?? "";
    const aadhaarBackKey = body.aadhaarBackKey?.trim() ?? "";
    const profilePhotoUrl = body.profilePhotoUrl?.trim() ?? "";
    const profilePhotoKey = body.profilePhotoKey?.trim() ?? "";

    const bankAccountHolder = body.bankAccountHolder?.trim() ?? "";
    const bankName = body.bankName?.trim() ?? "";
    const bankAccountNumber = (body.bankAccountNumber ?? "").replace(/\s+/g, "");
    const bankIfscCode = body.bankIfscCode?.trim().toUpperCase() ?? "";
    const cancelledChequeUrl = body.cancelledChequeUrl?.trim() ?? "";
    const cancelledChequeKey = body.cancelledChequeKey?.trim() ?? "";

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Full name must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (!phone || phone.replace(/\D/g, "").length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit phone number." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }
    if (!mongoose.Types.ObjectId.isValid(branchId)) {
      return NextResponse.json(
        { error: "Please select a valid branch to apply under." },
        { status: 400 }
      );
    }

    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panNumber)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-character PAN number (e.g., ABCDE1234F)." },
        { status: 400 }
      );
    }
    if (!panCardUrl) {
      return NextResponse.json(
        { error: "Please upload your PAN Card document." },
        { status: 400 }
      );
    }
    if (!/^\d{12}$/.test(aadhaarNumber)) {
      return NextResponse.json(
        { error: "Please enter a valid 12-digit Aadhaar number." },
        { status: 400 }
      );
    }
    if (!aadhaarFrontUrl) {
      return NextResponse.json(
        { error: "Please upload your Aadhaar Card front document." },
        { status: 400 }
      );
    }

    if (bankAccountHolder.length < 2 || bankName.length < 2) {
      return NextResponse.json(
        { error: "Please provide Bank Account Holder Name and Bank Name." },
        { status: 400 }
      );
    }
    if (!/^\d{9,18}$/.test(bankAccountNumber)) {
      return NextResponse.json(
        { error: "Please enter a valid Bank Account Number (9–18 digits)." },
        { status: 400 }
      );
    }
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(bankIfscCode)) {
      return NextResponse.json(
        { error: "Please enter a valid 11-character IFSC Code (e.g., SBIN0001234)." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const branch = await Branch.findById(branchId).lean();
    if (!branch || branch.status === "Inactive") {
      return NextResponse.json(
        { error: "Selected branch is not available." },
        { status: 404 }
      );
    }

    const existing = await BranchCoordinator.findOne({
      $or: [{ email }, { phone }],
    }).lean();
    if (existing) {
      return NextResponse.json(
        { error: "An agent account or request with this email or phone already exists." },
        { status: 409 }
      );
    }

    const count = await BranchCoordinator.countDocuments({
      branchId: branch._id,
    });
    const suffix = String(201 + count + Math.floor(Math.random() * 10)).padStart(3, "0");
    const branchPrefix = branch.code.replace(/[^A-Z0-9]/gi, "").slice(0, 4).toUpperCase();
    const employeeCode = `REQ-${branchPrefix}-${suffix}`;

    const passwordHash = await bcrypt.hash(password, 10);
    const passwordEncrypted = encryptBranchPassword(password);

    const created = await BranchCoordinator.create({
      branchId: branch._id,
      branchCode: branch.code,
      branchName: branch.name,
      employeeCode,
      fullName,
      designation,
      phone,
      email,
      passwordHash,
      passwordEncrypted,
      city: city || branch.city,
      monthlyTarget: 250000,
      achievedAmount: 0,
      baseSalary: 18000,
      commissionPercent: 3.5,
      joiningDate: new Date().toISOString().slice(0, 10),
      joiningLetterStatus: "Not Issued",
      status: "Inactive",
      onboardingType: "SelfSignup",
      approvalStatus: "Pending",
      panNumber,
      panCardUrl,
      panCardKey,
      aadhaarNumber,
      aadhaarFrontUrl,
      aadhaarFrontKey,
      aadhaarBackUrl,
      aadhaarBackKey,
      profilePhotoUrl,
      profilePhotoKey,
      bankAccountHolder,
      bankName,
      bankAccountNumber,
      bankIfscCode,
      cancelledChequeUrl,
      cancelledChequeKey,
    });

    return NextResponse.json(
      {
        ok: true,
        application: {
          id: String(created._id),
          employeeCode: created.employeeCode,
          fullName: created.fullName,
          email: created.email,
          branchName: created.branchName,
          branchCode: created.branchCode,
          approvalStatus: created.approvalStatus,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/agent/signup error:", error);
    return NextResponse.json(
      { error: "Unable to submit Agent registration request." },
      { status: 500 }
    );
  }
}
