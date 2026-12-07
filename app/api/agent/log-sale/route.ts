import { NextResponse } from "next/server";
import { getAgentSession } from "@/lib/agent-session";
import { ensureBranchTarget } from "@/lib/branchadmin-bootstrap";
import { connectToDatabase } from "@/lib/mongodb";
import { Branch } from "@/models/Branch";
import { BranchCoordinator } from "@/models/BranchCoordinator";
import { BranchPnlEntry } from "@/models/BranchPnlEntry";

interface LogSaleBody {
  title?: string;
  amount?: number;
  kw?: number;
}

export async function POST(request: Request) {
  const session = await getAgentSession();
  if (!session || session.coordinatorId === "demo-agent") {
    return NextResponse.json(
      { error: "Please log in with a real Branch Coordinator account to sync to MongoDB." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as LogSaleBody;
    const title = body.title?.trim() ?? "";
    const amount = Math.max(0, Number(body.amount ?? 0) || 0);
    const kw = Math.max(0, Number(body.kw ?? 0) || 0);

    if (title.length < 2) {
      return NextResponse.json(
        { error: "Please enter a customer or solar project title." },
        { status: 400 }
      );
    }
    if (amount <= 0) {
      return NextResponse.json(
        { error: "Order amount must be greater than ₹0." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const coordinator = await BranchCoordinator.findById(session.coordinatorId);
    if (!coordinator) {
      return NextResponse.json(
        { error: "Coordinator record not found." },
        { status: 404 }
      );
    }

    const branch = await Branch.findById(coordinator.branchId);
    if (!branch) {
      return NextResponse.json(
        { error: "Assigned branch not found." },
        { status: 404 }
      );
    }

    const commissionEarned = Math.round(
      amount * ((coordinator.commissionPercent || 3.5) / 100)
    );

    coordinator.achievedAmount = (coordinator.achievedAmount || 0) + amount;
    coordinator.totalSalesCount = (coordinator.totalSalesCount || 0) + 1;
    coordinator.totalOrdersCount = (coordinator.totalOrdersCount || 0) + 1;
    coordinator.walletBalance = (coordinator.walletBalance || 0) + commissionEarned;
    await coordinator.save();

    const target = await ensureBranchTarget(branch);
    target.revenueAchieved = (target.revenueAchieved || 0) + amount;
    target.kwAchieved = Number(((target.kwAchieved || 0) + kw).toFixed(1));
    target.installationsAchieved = (target.installationsAchieved || 0) + 1;
    await target.save();

    const todayIso = new Date().toISOString().slice(0, 10);
    await BranchPnlEntry.create({
      branchId: branch._id,
      title,
      type: "Revenue",
      category: "Solar Installation",
      amount,
      entryDate: todayIso,
      coordinatorName: coordinator.fullName,
      notes: `${kw > 0 ? `${kw} kW · ` : ""}Logged by ${coordinator.employeeCode}`,
    });

    const entries = await BranchPnlEntry.find({ branchId: branch._id }).lean();
    const totalRevenue = entries
      .filter((e) => e.type === "Revenue")
      .reduce((acc, e) => acc + e.amount, 0);
    const totalCost = entries
      .filter((e) => e.type === "Expense")
      .reduce((acc, e) => acc + e.amount, 0);
    branch.revenue = totalRevenue;
    branch.cost = totalCost;
    branch.pnl = totalRevenue - totalCost;
    branch.margin =
      totalRevenue > 0
        ? Number(((branch.pnl / totalRevenue) * 100).toFixed(1))
        : 0;
    await branch.save();

    return NextResponse.json(
      {
        commissionEarned,
        agent: {
          achievedAmount: coordinator.achievedAmount,
          totalSalesCount: coordinator.totalSalesCount,
          totalOrdersCount: coordinator.totalOrdersCount,
          walletBalance: coordinator.walletBalance,
        },
        branch: {
          monthlyTarget: target.revenueTarget,
          monthlyAchieved: target.revenueAchieved,
          kwTarget: target.kwTarget,
          kwAchieved: target.kwAchieved,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/agent/log-sale error:", error);
    return NextResponse.json(
      { error: "Unable to record solar sale." },
      { status: 500 }
    );
  }
}
