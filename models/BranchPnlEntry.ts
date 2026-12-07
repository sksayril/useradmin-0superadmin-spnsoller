import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const branchPnlEntrySchema = new Schema(
  {
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 160,
    },
    type: {
      type: String,
      enum: ["Revenue", "Expense"],
      required: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    entryDate: {
      type: String,
      required: true,
      trim: true,
    },
    coordinatorName: {
      type: String,
      default: "",
      trim: true,
      maxlength: 100,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },
  },
  {
    timestamps: true,
    collection: "branch_pnl_entries",
  }
);

export type BranchPnlEntryDocument = InferSchemaType<
  typeof branchPnlEntrySchema
>;

export const BranchPnlEntry: Model<BranchPnlEntryDocument> =
  (mongoose.models.BranchPnlEntry as Model<BranchPnlEntryDocument>) ||
  mongoose.model<BranchPnlEntryDocument>("BranchPnlEntry", branchPnlEntrySchema);
