import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const purchaseOrderSchema = new Schema(
  {
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      index: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    customerEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      index: true,
    },
    productId: {
      type: String,
      required: true,
      trim: true,
    },
    productName: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      default: 1,
      min: 1,
    },
    tokenCost: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["Pending", "Checked Out", "Delivered"],
      default: "Pending",
    },
    adminNotes: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true }
);

export type PurchaseOrderDocument = InferSchemaType<
  typeof purchaseOrderSchema
> & {
  _id: mongoose.Types.ObjectId;
};

export const PurchaseOrder: Model<PurchaseOrderDocument> =
  mongoose.models.PurchaseOrder ||
  mongoose.model<PurchaseOrderDocument>("PurchaseOrder", purchaseOrderSchema);
