import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getBranchAdminSession } from "@/lib/branchadmin-session";
import { connectToDatabase } from "@/lib/mongodb";
import { WithdrawalRequest } from "@/models/WithdrawalRequest";

export async function GET() {
  try {
    const session = await getBranchAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const list = await WithdrawalRequest.find({ branchId: session.branchId })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      withdrawals: list.map((w) => ({
        id: String(w._id),
        agentName: w.agentName,
        employeeCode: w.employeeCode,
        amount: w.amount,
        bankAccountHolder: w.bankAccountHolder,
        bankName: w.bankName,
        bankAccountNumber: w.bankAccountNumber,
        bankIfscCode: w.bankIfscCode,
        status: w.status,
        createdAt: w.createdAt ? new Date(w.createdAt).toISOString() : null,
      })),
    });
  } catch (error) {
    console.error("GET /api/branchadmin/withdrawals error:", error);
    return NextResponse.json(
      { error: "Unable to load withdrawal requests." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getBranchAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as {
      withdrawalId?: string;
      action?: "submit_to_superadmin" | "reject";
      remarks?: string;
    };

    const withdrawalId = body.withdrawalId?.trim() ?? "";
    if (!mongoose.Types.ObjectId.isValid(withdrawalId)) {
      return NextResponse.json(
        { error: "Valid withdrawalId is required." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const doc = await WithdrawalRequest.findOne({
      _id: withdrawalId,
      branchId: session.branchId,
    });
    if (!doc) {
      return NextResponse.json(
        { error: "Withdrawal request not found." },
        { status: 404 }
      );
    }

    doc.status =
      body.action === "submit_to_superadmin"
        ? "Submitted to Super Admin"
        : "Rejected";
    if (body.remarks) {
      doc.adminRemarks = body.remarks.trim();
    }
    await doc.save();

    return NextResponse.json({ ok: true, status: doc.status });
  } catch (error) {
    console.error("PATCH /api/branchadmin/withdrawals error:", error);
    return NextResponse.json(
      { error: "Unable to update withdrawal request." },
      { status: 500 }
    );
  }
}
