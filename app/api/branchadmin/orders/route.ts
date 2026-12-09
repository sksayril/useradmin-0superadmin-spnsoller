import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getBranchAdminSession } from "@/lib/branchadmin-session";
import { connectToDatabase } from "@/lib/mongodb";
import { PurchaseOrder } from "@/models/PurchaseOrder";

export async function GET() {
  try {
    const session = await getBranchAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const orders = await PurchaseOrder.find({ branchId: session.branchId })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      orders: orders.map((o) => ({
        id: String(o._id),
        customerName: o.customerName,
        customerEmail: o.customerEmail,
        productName: o.productName,
        quantity: o.quantity,
        tokenCost: o.tokenCost,
        status: o.status,
        adminNotes: o.adminNotes ?? "",
        createdAt: o.createdAt ? new Date(o.createdAt).toISOString() : null,
      })),
    });
  } catch (error) {
    console.error("GET /api/branchadmin/orders error:", error);
    return NextResponse.json(
      { error: "Unable to load purchase orders." },
      { status: 500 }
    );
  }
}

interface UpdateOrderBody {
  orderId?: string;
  status?: "Checked Out" | "Delivered";
  adminNotes?: string;
}

export async function PATCH(request: Request) {
  try {
    const session = await getBranchAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as UpdateOrderBody;
    const orderId = body.orderId?.trim() ?? "";
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return NextResponse.json(
        { error: "Valid orderId is required." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const order = await PurchaseOrder.findOne({
      _id: orderId,
      branchId: session.branchId,
    });
    if (!order) {
      return NextResponse.json(
        { error: "Purchase order not found." },
        { status: 404 }
      );
    }

    if (body.status === "Checked Out" || body.status === "Delivered") {
      order.status = body.status;
    }
    if (typeof body.adminNotes === "string") {
      order.adminNotes = body.adminNotes.trim();
    }

    await order.save();
    return NextResponse.json({ ok: true, status: order.status });
  } catch (error) {
    console.error("PATCH /api/branchadmin/orders error:", error);
    return NextResponse.json(
      { error: "Unable to update purchase order." },
      { status: 500 }
    );
  }
}
