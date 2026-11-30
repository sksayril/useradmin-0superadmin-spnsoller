import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { SuperAdmin } from "@/models/SuperAdmin";

interface QuestionBody {
  email?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as QuestionBody;
    const email = body.email?.trim().toLowerCase() ?? "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const account = await SuperAdmin.findOne({ email })
      .select("fullName email securityQuestion")
      .lean();

    if (!account) {
      return NextResponse.json(
        { error: "No Super Admin account found with this email address." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        email: account.email,
        fullName: account.fullName,
        securityQuestion: account.securityQuestion,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Forgot password lookup error:", error);
    return NextResponse.json(
      { error: "Unable to look up security question right now." },
      { status: 500 }
    );
  }
}
