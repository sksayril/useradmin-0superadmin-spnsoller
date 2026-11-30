import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { normalizeSecurityAnswer } from "@/lib/security-questions";
import { attachSessionCookie } from "@/lib/server-session";
import { SuperAdmin } from "@/models/SuperAdmin";

interface SignupBody {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  securityQuestion?: string;
  securityAnswer?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SignupBody;
    const fullName = body.fullName?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";
    const confirmPassword = body.confirmPassword ?? "";
    const securityQuestion = body.securityQuestion?.trim() ?? "";
    const securityAnswer = normalizeSecurityAnswer(body.securityAnswer ?? "");

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name (at least 2 characters)." },
        { status: 400 }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }
    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: "Passwords do not match." },
        { status: 400 }
      );
    }
    if (!securityQuestion) {
      return NextResponse.json(
        { error: "Please select a security question." },
        { status: 400 }
      );
    }
    if (securityAnswer.length < 2) {
      return NextResponse.json(
        { error: "Please provide an answer to your security question." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const existing = await SuperAdmin.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json(
        { error: "A Super Admin account with this email already exists." },
        { status: 409 }
      );
    }

    const [passwordHash, securityAnswerHash] = await Promise.all([
      bcrypt.hash(password, 10),
      bcrypt.hash(securityAnswer, 10),
    ]);

    const created = await SuperAdmin.create({
      fullName,
      email,
      passwordHash,
      securityQuestion,
      securityAnswerHash,
      role: "Super Admin",
    });

    const user = {
      name: created.fullName,
      email: created.email,
      role: created.role,
    };

    const response = NextResponse.json({ user }, { status: 201 });
    attachSessionCookie(
      response,
      { id: String(created._id), ...user },
      true
    );
    return response;
  } catch (error) {
    console.error("SuperAdmin signup error:", error);
    return NextResponse.json(
      { error: "Unable to create Super Admin account right now." },
      { status: 500 }
    );
  }
}
