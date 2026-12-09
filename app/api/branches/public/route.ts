import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Branch } from "@/models/Branch";

export async function GET() {
  try {
    await connectToDatabase();
    const docs = await Branch.find({ status: { $ne: "Inactive" } })
      .sort({ name: 1 })
      .select("_id name code city state adminName")
      .lean();

    return NextResponse.json(
      {
        branches: docs.map((b) => ({
          id: String(b._id),
          name: b.name,
          code: b.code,
          city: b.city,
          state: b.state,
          adminName: b.adminName,
        })),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/branches/public error:", error);
    return NextResponse.json(
      { error: "Unable to load active branches." },
      { status: 500 }
    );
  }
}
