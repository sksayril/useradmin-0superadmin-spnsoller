import { NextResponse } from "next/server";
import { getBranchAdminSession } from "@/lib/branchadmin-session";
import { connectToDatabase } from "@/lib/mongodb";
import { Branch } from "@/models/Branch";
import { BranchPnlEntry } from "@/models/BranchPnlEntry";

async function syncBranchFinancialsFromEntries(branchId: string) {
  const entries = await BranchPnlEntry.find({ branchId }).lean();
  if (entries.length === 0) return null;

  const revenue = entries
    .filter((e) => e.type === "Revenue")
    .reduce((acc, e) => acc + e.amount, 0);
  const cost = entries
    .filter((e) => e.type === "Expense")
    .reduce((acc, e) => acc + e.amount, 0);
  const pnl = revenue - cost;
  const margin = revenue > 0 ? Number(((pnl / revenue) * 100).toFixed(1)) : 0;

  await Branch.findByIdAndUpdate(branchId, {
    $set: { revenue, cost, pnl, margin },
  });

  return { revenue, cost, pnl, margin };
}

export async function GET() {
  const session = await getBranchAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectToDatabase();
    const [branch, entries] = await Promise.all([
      Branch.findById(session.branchId).lean(),
      BranchPnlEntry.find({ branchId: session.branchId })
        .sort({ entryDate: -1, createdAt: -1 })
        .lean(),
    ]);

    if (!branch) {
      return NextResponse.json({ error: "Branch not found." }, { status: 404 });
    }

    const entriesRevenue = entries
      .filter((e) => e.type === "Revenue")
      .reduce((acc, e) => acc + e.amount, 0);
    const entriesCost = entries
      .filter((e) => e.type === "Expense")
      .reduce((acc, e) => acc + e.amount, 0);

    const totalRevenue = entries.length > 0 ? entriesRevenue : branch.revenue ?? 0;
    const totalCost = entries.length > 0 ? entriesCost : branch.cost ?? 0;
    const netPnl = totalRevenue - totalCost;
    const margin =
      totalRevenue > 0 ? Number(((netPnl / totalRevenue) * 100).toFixed(1)) : 0;

    return NextResponse.json(
      {
        summary: {
          totalRevenue,
          totalCost,
          netPnl,
          margin,
          entriesCount: entries.length,
        },
        entries: entries.map((e) => ({
          id: String(e._id),
          title: e.title,
          type: e.type,
          category: e.category,
          amount: e.amount,
          entryDate: e.entryDate,
          coordinatorName: e.coordinatorName ?? "",
          notes: e.notes ?? "",
        })),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/branchadmin/pnl error:", error);
    return NextResponse.json(
      { error: "Unable to load branch PnL." },
      { status: 500 }
    );
  }
}

interface CreatePnlBody {
  title?: string;
  type?: "Revenue" | "Expense";
  category?: string;
  amount?: number;
  entryDate?: string;
  coordinatorName?: string;
  notes?: string;
}

export async function POST(request: Request) {
  try {
    const session = await getBranchAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as CreatePnlBody;
    const title = body.title?.trim() ?? "";
    const type = body.type === "Expense" ? "Expense" : "Revenue";
    const category = body.category?.trim() || (type === "Revenue" ? "Solar Installation" : "Site & Logistics");
    const amount = Math.max(0, Number(body.amount ?? 0) || 0);
    const entryDate = body.entryDate?.trim() || new Date().toISOString().slice(0, 10);

    if (title.length < 2) {
      return NextResponse.json(
        { error: "Title must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (amount <= 0) {
      return NextResponse.json(
        { error: "Amount must be greater than ₹0." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const created = await BranchPnlEntry.create({
      branchId: session.branchId,
      title,
      type,
      category,
      amount,
      entryDate,
      coordinatorName: body.coordinatorName?.trim() ?? "",
      notes: body.notes?.trim() ?? "",
    });

    await syncBranchFinancialsFromEntries(session.branchId);

    return NextResponse.json(
      {
        entry: {
          id: String(created._id),
          title: created.title,
          type: created.type,
          category: created.category,
          amount: created.amount,
          entryDate: created.entryDate,
          coordinatorName: created.coordinatorName,
          notes: created.notes,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/branchadmin/pnl error:", error);
    return NextResponse.json(
      { error: "Unable to create PnL entry." },
      { status: 500 }
    );
  }
}
