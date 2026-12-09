import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Customer } from "@/models/Customer";
import { PurchaseOrder } from "@/models/PurchaseOrder";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email")?.trim().toLowerCase() ?? "";
    if (!email) {
      return NextResponse.json({ orders: [] });
    }

    await connectToDatabase();
    const orders = await PurchaseOrder.find({ customerEmail: email })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      orders: orders.map((o) => ({
        id: String(o._id),
        productId: o.productId,
        productName: o.productName,
        quantity: o.quantity,
        tokenCost: o.tokenCost,
        status: o.status,
        adminNotes: o.adminNotes ?? "",
        createdAt: o.createdAt ? new Date(o.createdAt).toISOString() : null,
      })),
    });
  } catch (error) {
    console.error("GET /api/user/orders error:", error);
    return NextResponse.json(
      { error: "Unable to load purchase orders." },
      { status: 500 }
    );
  }
}

interface CreateOrderBody {
  email?: string;
  productId?: string;
  productName?: string;
  quantity?: number;
  tokenCost?: number;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateOrderBody;
    const email = body.email?.trim().toLowerCase() ?? "";
    const productId = body.productId?.trim() ?? "";
    const productName = body.productName?.trim() ?? "";
    const quantity = Math.max(1, Number(body.quantity) || 1);
    const tokenCost = Math.max(0, Number(body.tokenCost) || 0);

    if (!email || !productId || !productName || tokenCost <= 0) {
      return NextResponse.json(
        { error: "Valid email, product, and token cost are required." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const customer = await Customer.findOne({ email });
    if (!customer) {
      return NextResponse.json(
        { error: "Customer account not found." },
        { status: 404 }
      );
    }

    if ((customer.tokenBalance ?? 0) < tokenCost) {
      return NextResponse.json(
        {
          error: `Insufficient Token Coins. Available: ${customer.tokenBalance ?? 0}, Required: ${tokenCost}`,
        },
        { status: 400 }
      );
    }

    customer.tokenBalance = (customer.tokenBalance ?? 0) - tokenCost;
    await customer.save();

    const order = await PurchaseOrder.create({
      customerId: customer._id,
      customerName: customer.fullName,
      customerEmail: customer.email,
      branchId: customer.branchId,
      productId,
      productName,
      quantity,
      tokenCost,
      status: "Pending",
    });

    return NextResponse.json(
      {
        ok: true,
        tokenBalance: customer.tokenBalance,
        order: {
          id: String(order._id),
          productName: order.productName,
          tokenCost: order.tokenCost,
          status: order.status,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/user/orders error:", error);
    return NextResponse.json(
      { error: "Unable to submit purchase order." },
      { status: 500 }
    );
  }
}
