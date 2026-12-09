import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Customer } from "@/models/Customer";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email")?.trim().toLowerCase() ?? "";
    if (!email) {
      return NextResponse.json({ customer: null });
    }

    await connectToDatabase();
    const c = await Customer.findOne({ email }).lean();
    if (!c) {
      return NextResponse.json({ customer: null });
    }

    return NextResponse.json({
      customer: {
        id: String(c._id),
        fullName: c.fullName,
        email: c.email,
        referralCode: c.referralCode,
        referredByAgentName: c.referredByAgentName ?? "",
        branchName: c.branchName ?? "",
        assignedPanelName: c.assignedPanelName ?? "",
        assignedPanelKw: c.assignedPanelKw ?? 0,
        installationStatus: c.installationStatus ?? "Pending",
        installationAgentName: c.installationAgentName ?? "",
        installationPhotoUrl: c.installationPhotoUrl ?? "",
        installationNotes: c.installationNotes ?? "",
        installationCompletedAt: c.installationCompletedAt
          ? new Date(c.installationCompletedAt).toISOString()
          : null,
        warrantyYears: 25,
        warrantyValidUntil: c.installationCompletedAt
          ? new Date(
              new Date(c.installationCompletedAt).setFullYear(
                new Date(c.installationCompletedAt).getFullYear() + 25
              )
            ).toISOString()
          : null,
      },
    });
  } catch (error) {
    console.error("GET /api/user/installation error:", error);
    return NextResponse.json(
      { error: "Unable to load installation status." },
      { status: 500 }
    );
  }
}
