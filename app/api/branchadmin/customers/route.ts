import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getBranchAdminSession } from "@/lib/branchadmin-session";
import { connectToDatabase } from "@/lib/mongodb";
import { BranchCoordinator } from "@/models/BranchCoordinator";
import { Customer } from "@/models/Customer";

export async function GET() {
  try {
    const session = await getBranchAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const customers = await Customer.find({ branchId: session.branchId })
      .sort({ createdAt: -1 })
      .lean();

    const items = customers.map((c) => ({
      id: String(c._id),
      fullName: c.fullName,
      email: c.email,
      phone: c.phone,
      city: c.city ?? "",
      address: c.address ?? "",
      identityType: c.identityType ?? "Aadhaar",
      identityNumber: c.identityNumber ?? "",
      identityProofUrl: c.identityProofUrl ?? "",
      referralCode: c.referralCode,
      referredByAgentName: c.referredByAgentName ?? "",
      assignedPanelName: c.assignedPanelName ?? "",
      assignedPanelKw: c.assignedPanelKw ?? 0,
      installationStatus: c.installationStatus ?? "Pending",
      installationAgentId: c.installationAgentId
        ? String(c.installationAgentId)
        : "",
      installationAgentName: c.installationAgentName ?? "",
      installationPhotoUrl: c.installationPhotoUrl ?? "",
      installationNotes: c.installationNotes ?? "",
      installationCompletedAt: c.installationCompletedAt
        ? new Date(c.installationCompletedAt).toISOString()
        : null,
      createdAt: c.createdAt ? new Date(c.createdAt).toISOString() : null,
    }));

    return NextResponse.json({ customers: items });
  } catch (error) {
    console.error("GET /api/branchadmin/customers error:", error);
    return NextResponse.json(
      { error: "Unable to load branch customers." },
      { status: 500 }
    );
  }
}

interface UpdateCustomerBody {
  customerId?: string;
  action?: "assign_panel" | "assign_agent" | "approve_installation";
  assignedPanelName?: string;
  assignedPanelKw?: number;
  installationAgentId?: string;
}

export async function PATCH(request: Request) {
  try {
    const session = await getBranchAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as UpdateCustomerBody;
    const customerId = body.customerId?.trim();
    if (!customerId || !mongoose.Types.ObjectId.isValid(customerId)) {
      return NextResponse.json(
        { error: "Valid customerId is required." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const customer = await Customer.findOne({
      _id: customerId,
      branchId: session.branchId,
    });
    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found in your branch." },
        { status: 404 }
      );
    }

    if (body.action === "assign_panel") {
      const panelName = body.assignedPanelName?.trim() ?? "";
      const panelKw = Number(body.assignedPanelKw) || 0;
      if (!panelName || panelKw <= 0) {
        return NextResponse.json(
          { error: "Panel name and valid kW capacity are required." },
          { status: 400 }
        );
      }
      customer.assignedPanelName = panelName;
      customer.assignedPanelKw = panelKw;
      if (customer.installationStatus === "Pending") {
        customer.installationStatus = "Panel Assigned";
      }
    } else if (body.action === "assign_agent") {
      const agentId = body.installationAgentId?.trim() ?? "";
      if (!mongoose.Types.ObjectId.isValid(agentId)) {
        return NextResponse.json(
          { error: "Valid installation agent is required." },
          { status: 400 }
        );
      }
      const agent = await BranchCoordinator.findOne({
        _id: agentId,
        branchId: session.branchId,
      }).lean();
      if (!agent) {
        return NextResponse.json(
          { error: "Agent not found in your branch." },
          { status: 404 }
        );
      }
      customer.installationAgentId = agent._id;
      customer.installationAgentName = agent.fullName;
      customer.installationStatus = "Agent Assigned";
    } else if (body.action === "approve_installation") {
      customer.installationStatus = "Completed";
      customer.installationCompletedAt = new Date();
    } else {
      return NextResponse.json({ error: "Invalid action." }, { status: 400 });
    }

    await customer.save();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("PATCH /api/branchadmin/customers error:", error);
    return NextResponse.json(
      { error: "Unable to update customer installation." },
      { status: 500 }
    );
  }
}
