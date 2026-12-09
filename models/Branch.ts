import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const branchSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 24,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    state: {
      type: String,
      default: "West Bengal",
      trim: true,
      maxlength: 80,
    },
    address: {
      type: String,
      default: "",
      trim: true,
      maxlength: 240,
    },
    phone: {
      type: String,
      default: "",
      trim: true,
      maxlength: 30,
    },
    email: {
      type: String,
      default: "",
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    adminName: {
      type: String,
      default: "Unassigned",
      trim: true,
      maxlength: 100,
    },
    adminEmail: {
      type: String,
      default: "",
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    adminPasswordHash: {
      type: String,
      default: "",
    },
    adminPasswordEncrypted: {
      type: String,
      default: "",
    },
    monthlyTarget: {
      type: Number,
      default: 500000,
      min: 0,
    },
    targetKw: {
      type: Number,
      default: 25,
      min: 0,
    },
    commissionPercent: {
      type: Number,
      default: 5,
      min: 0,
      max: 100,
    },
    agentsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    revenue: {
      type: Number,
      default: 0,
      min: 0,
    },
    cost: {
      type: Number,
      default: 0,
      min: 0,
    },
    pnl: {
      type: Number,
      default: 0,
    },
    margin: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["Active", "Growing", "Inactive"],
      default: "Active",
    },
  },
  {
    timestamps: true,
    collection: "branches",
  }
);

export type BranchDocument = InferSchemaType<typeof branchSchema>;

const existingBranchModel = mongoose.models.Branch as
  | Model<BranchDocument>
  | undefined;
if (
  existingBranchModel &&
  (!existingBranchModel.schema.path("adminPasswordEncrypted") ||
    !existingBranchModel.schema.path("adminPasswordHash") ||
    !existingBranchModel.schema.path("adminEmail") ||
    !existingBranchModel.schema.path("monthlyTarget"))
) {
  mongoose.deleteModel("Branch");
}

export const Branch: Model<BranchDocument> =
  (mongoose.models.Branch as Model<BranchDocument>) ||
  mongoose.model<BranchDocument>("Branch", branchSchema);
