import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import {
  DEMO_SECURITY_ANSWER,
  DEMO_SECURITY_QUESTION,
  normalizeSecurityAnswer,
} from "@/lib/security-questions";
import { attachSessionCookie } from "@/lib/server-session";
import { DEMO_CREDENTIALS } from "@/lib/superadmin-auth";
import { SuperAdmin } from "@/models/SuperAdmin";

interface LoginBody {
  email?: string;
  password?: string;
  rememberMe?: boolean;
  isDemo?: boolean;
}

async function ensureDemoSuperAdmin() {
  const existing = await SuperAdmin.findOne({
    email: DEMO_CREDENTIALS.email,
  });
  if (existing) {
    return existing;
  }

  const [passwordHash, securityAnswerHash] = await Promise.all([
    bcrypt.hash(DEMO_CREDENTIALS.password, 10),
    bcrypt.hash(normalizeSecurityAnswer(DEMO_SECURITY_ANSWER), 10),
  ]);

  return SuperAdmin.create({
    fullName: DEMO_CREDENTIALS.name,
    email: DEMO_CREDENTIALS.email,
    passwordHash,
    securityQuestion: DEMO_SECURITY_QUESTION,
    securityAnswerHash,
    role: DEMO_CREDENTIALS.role,
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as LoginBody;
    const isDemo = Boolean(body.isDemo);
    const rememberMe = body.rememberMe ?? true;

    if (isDemo) {
      let user: { name: string; email: string; role: string } = {
        name: DEMO_CREDENTIALS.name,
        email: DEMO_CREDENTIALS.email,
        role: DEMO_CREDENTIALS.role,
      };
      let userId = "demo-superadmin";

      try {
        await connectToDatabase();
        const demoUser = await ensureDemoSuperAdmin();
        user = {
          name: demoUser.fullName,
          email: demoUser.email,
          role: demoUser.role,
        };
        userId = String(demoUser._id);
      } catch (dbErr) {
        console.warn("Demo login continuing without MongoDB:", dbErr);
      }

      const response = NextResponse.json({ user }, { status: 200 });
      attachSessionCookie(response, { id: userId, ...user }, true);
      return response;
    }

    await connectToDatabase();

    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (!password) {
      return NextResponse.json(
        { error: "Please enter your password." },
        { status: 400 }
      );
    }

    let account = await SuperAdmin.findOne({ email });

    if (
      !account &&
      email === DEMO_CREDENTIALS.email &&
      password === DEMO_CREDENTIALS.password
    ) {
      account = await ensureDemoSuperAdmin();
    }

    if (!account) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, account.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const user = {
      name: account.fullName,
      email: account.email,
      role: account.role,
    };

    const response = NextResponse.json({ user }, { status: 200 });
    attachSessionCookie(
      response,
      { id: String(account._id), ...user },
      rememberMe
    );
    return response;
  } catch (error) {
    console.error("SuperAdmin login error:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again." },
      { status: 500 }
    );
  }
}
