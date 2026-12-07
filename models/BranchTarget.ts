import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const targetCategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    target: { type: Number, required: true, min: 0 },
    achieved: { type: Number, required: true, min: 0 },
    unit: { type: String, default: "₹" },
  },
  { _id: false }
);

const branchTargetSchema = new Schema(
  {
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
      index: true,
    },
    monthKey: {
      type: String,
      required: true,
      default: "Dec 2026",
      trim: true,
    },
    revenueTarget: {
      type: Number,
      default: 500000,
      min: 0,
    },
    revenueAchieved: {
      type: Number,
      default: 0,
      min: 0,
    },
    kwTarget: {
      type: Number,
      default: 25,
      min: 0,
    },
    kwAchieved: {
      type: Number,
      default: 0,
      min: 0,
    },
    leadsTarget: {
      type: Number,
      default: 40,
      min: 0,
    },
    leadsAchieved: {
      type: Number,
      default: 0,
      min: 0,
    },
    installationsTarget: {
      type: Number,
      default: 8,
      min: 0,
    },
    installationsAchieved: {
      type: Number,
      default: 0,
      min: 0,
    },
    categories: {
      type: [targetCategorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: "branch_targets",
  }
);

branchTargetSchema.index({ branchId: 1, monthKey: 1 }, { unique: true });

export type BranchTargetDocument = InferSchemaType<typeof branchTargetSchema>;

export const BranchTarget: Model<BranchTargetDocument> =
  (mongoose.models.BranchTarget as Model<BranchTargetDocument>) ||
  mongoose.model<BranchTargetDocument>("BranchTarget", branchTargetSchema);
