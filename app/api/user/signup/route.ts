import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { BranchCoordinator } from "@/models/BranchCoordinator";
import { Customer } from "@/models/Customer";

interface CustomerSignupBody {
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  password?: string;
  identityType?: "Aadhaar" | "PAN" | "Voter ID";
  identityNumber?: string;
  identityProofUrl?: string;
  referralCode?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CustomerSignupBody;
    const fullName = body.fullName?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const phone = body.phone?.trim() ?? "";
    const address = body.address?.trim() ?? "";
    const city = body.city?.trim() ?? "";
    const password = body.password ?? "";
    const identityType = body.identityType ?? "Aadhaar";
    const identityNumber = body.identityNumber?.trim() ?? "";
    const identityProofUrl = body.identityProofUrl?.trim() ?? "";
    const referralCode = body.referralCode?.trim().toUpperCase() ?? "";

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Full name is required." },
        { status: 400 }
      );
    }
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Valid email address is required." },
        { status: 400 }
      );
    }
    if (phone.length < 10) {
      return NextResponse.json(
        { error: "Valid 10-digit phone number is required." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }
    if (identityNumber.length < 4) {
      return NextResponse.json(
        { error: "Identity proof number is required." },
        { status: 400 }
      );
    }
    if (!referralCode) {
      return NextResponse.json(
        { error: "Agent referral code is required." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const existing = await Customer.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const agent = await BranchCoordinator.findOne({
      employeeCode: { $regex: new RegExp(`^${referralCode}$`, "i") },
      status: { $ne: "Inactive" },
    }).lean();

    if (!agent) {
      return NextResponse.json(
        { error: "Invalid Agent Referral Code. Please check with your agent." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const customer = await Customer.create({
      fullName,
      email,
      phone,
      address,
      city,
      passwordHash,
      identityType,
      identityNumber,
      identityProofUrl,
      referralCode: agent.employeeCode,
      referredByAgentId: agent._id,
      referredByAgentName: agent.fullName,
      branchId: agent.branchId,
      branchName: agent.branchName,
    });

    return NextResponse.json(
      {
        ok: true,
        customer: {
          id: String(customer._id),
          fullName: customer.fullName,
          email: customer.email,
          phone: customer.phone,
          referralCode: customer.referralCode,
          referredByAgentName: customer.referredByAgentName,
          branchName: customer.branchName,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/user/signup error:", error);
    return NextResponse.json(
      { error: "Unable to complete customer signup." },
      { status: 500 }
    );
  }
}
