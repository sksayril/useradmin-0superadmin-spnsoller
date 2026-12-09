import { NextResponse } from "next/server";
import { getAgentSession } from "@/lib/agent-session";
import { connectToDatabase } from "@/lib/mongodb";
import { BranchCoordinator } from "@/models/BranchCoordinator";
import { WithdrawalRequest } from "@/models/WithdrawalRequest";

export async function GET() {
  try {
    const session = await getAgentSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const list = await WithdrawalRequest.find({
      agentId: session.coordinatorId,
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      withdrawals: list.map((w) => ({
        id: String(w._id),
        amount: w.amount,
        bankName: w.bankName,
        bankAccountNumber: w.bankAccountNumber,
        bankIfscCode: w.bankIfscCode,
        status: w.status,
        createdAt: w.createdAt ? new Date(w.createdAt).toISOString() : null,
      })),
    });
  } catch (error) {
    console.error("GET /api/agent/withdraw error:", error);
    return NextResponse.json(
      { error: "Unable to load withdrawal requests." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getAgentSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as { amount?: number };
    const amount = Math.round(Number(body.amount) || 0);
    if (amount <= 0) {
      return NextResponse.json(
        { error: "Please enter a valid withdrawal amount." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const agent = await BranchCoordinator.findById(session.coordinatorId).lean();
    if (!agent) {
      return NextResponse.json({ error: "Agent not found." }, { status: 404 });
    }

    if ((agent.walletBalance ?? 0) < amount) {
      return NextResponse.json(
        { error: "Insufficient wallet balance for withdrawal." },
        { status: 400 }
      );
    }

    const reqDoc = await WithdrawalRequest.create({
      agentId: agent._id,
      agentName: agent.fullName,
      employeeCode: agent.employeeCode,
      branchId: agent.branchId,
      branchName: agent.branchName,
      amount,
      bankAccountHolder: agent.bankAccountHolder || agent.fullName,
      bankName: agent.bankName || "Not Provided",
      bankAccountNumber: agent.bankAccountNumber || "Not Provided",
      bankIfscCode: agent.bankIfscCode || "Not Provided",
      status: "Pending Admin",
    });

    return NextResponse.json(
      {
        ok: true,
        withdrawal: {
          id: String(reqDoc._id),
          amount: reqDoc.amount,
          status: reqDoc.status,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/agent/withdraw error:", error);
    return NextResponse.json(
      { error: "Unable to submit withdrawal request." },
      { status: 500 }
    );
  }
}
