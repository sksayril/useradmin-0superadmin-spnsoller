import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { normalizeSecurityAnswer } from "@/lib/security-questions";
import { SuperAdmin } from "@/models/SuperAdmin";

interface ResetBody {
  email?: string;
  securityAnswer?: string;
  newPassword?: string;
  confirmPassword?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ResetBody;
    const email = body.email?.trim().toLowerCase() ?? "";
    const securityAnswer = normalizeSecurityAnswer(body.securityAnswer ?? "");
    const newPassword = body.newPassword ?? "";
    const confirmPassword = body.confirmPassword ?? "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (!securityAnswer) {
      return NextResponse.json(
        { error: "Please enter your security answer." },
        { status: 400 }
      );
    }
    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "New password must be at least 8 characters long." },
        { status: 400 }
      );
    }
    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: "Passwords do not match." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const account = await SuperAdmin.findOne({ email });
    if (!account) {
      return NextResponse.json(
        { error: "No Super Admin account found with this email address." },
        { status: 404 }
      );
    }

    const isAnswerValid = await bcrypt.compare(
      securityAnswer,
      account.securityAnswerHash
    );
    if (!isAnswerValid) {
      return NextResponse.json(
        { error: "Incorrect security answer. Please check and try again." },
        { status: 401 }
      );
    }

    account.passwordHash = await bcrypt.hash(newPassword, 10);
    await account.save();

    return NextResponse.json(
      {
        message:
          "Password reset successfully! You can now log in with your new password.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Forgot password reset error:", error);
    return NextResponse.json(
      { error: "Unable to reset password right now." },
      { status: 500 }
    );
  }
}
