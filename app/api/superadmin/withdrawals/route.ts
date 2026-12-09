import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { BranchCoordinator } from "@/models/BranchCoordinator";
import { WithdrawalRequest } from "@/models/WithdrawalRequest";

export async function GET() {
  try {
    await connectToDatabase();
    const list = await WithdrawalRequest.find({
      status: { $in: ["Submitted to Super Admin", "Paid", "Rejected"] },
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      withdrawals: list.map((w) => ({
        id: String(w._id),
        agentName: w.agentName,
        employeeCode: w.employeeCode,
        branchName: w.branchName,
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
    console.error("GET /api/superadmin/withdrawals error:", error);
    return NextResponse.json(
      { error: "Unable to load withdrawal requests." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      withdrawalId?: string;
      action?: "pay" | "reject";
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
    const doc = await WithdrawalRequest.findById(withdrawalId);
    if (!doc) {
      return NextResponse.json(
        { error: "Withdrawal request not found." },
        { status: 404 }
      );
    }

    if (body.action === "pay" && doc.status !== "Paid") {
      await BranchCoordinator.updateOne(
        { _id: doc.agentId, walletBalance: { $gte: doc.amount } },
        { $inc: { walletBalance: -doc.amount } }
      );
      doc.status = "Paid";
    } else if (body.action === "reject") {
      doc.status = "Rejected";
    }

    if (body.remarks) {
      doc.superAdminRemarks = body.remarks.trim();
    }
    await doc.save();

    return NextResponse.json({ ok: true, status: doc.status });
  } catch (error) {
    console.error("PATCH /api/superadmin/withdrawals error:", error);
    return NextResponse.json(
      { error: "Unable to process withdrawal request." },
      { status: 500 }
    );
  }
}
