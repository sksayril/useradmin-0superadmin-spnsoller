import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getBranchAdminSession } from "@/lib/branchadmin-session";
import { connectToDatabase } from "@/lib/mongodb";
import { Branch } from "@/models/Branch";
import { BranchPnlEntry } from "@/models/BranchPnlEntry";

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
      return NextResponse.json({ error: "Invalid entry ID." }, { status: 400 });
    }

    await connectToDatabase();
    const deleted = await BranchPnlEntry.findOneAndDelete({
      _id: id,
      branchId: session.branchId,
    }).lean();

    if (!deleted) {
      return NextResponse.json({ error: "Entry not found." }, { status: 404 });
    }

    const remaining = await BranchPnlEntry.find({
      branchId: session.branchId,
    }).lean();

    const revenue = remaining
      .filter((e) => e.type === "Revenue")
      .reduce((acc, e) => acc + e.amount, 0);
    const cost = remaining
      .filter((e) => e.type === "Expense")
      .reduce((acc, e) => acc + e.amount, 0);
    const pnl = revenue - cost;
    const margin = revenue > 0 ? Number(((pnl / revenue) * 100).toFixed(1)) : 0;

    await Branch.findByIdAndUpdate(session.branchId, {
      $set: { revenue, cost, pnl, margin },
    });

    return NextResponse.json({ deleted: true }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/branchadmin/pnl/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to delete PnL entry." },
      { status: 500 }
    );
  }
}
