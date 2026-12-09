import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const withdrawalRequestSchema = new Schema(
  {
    agentId: {
      type: Schema.Types.ObjectId,
      ref: "BranchCoordinator",
      required: true,
      index: true,
    },
    agentName: { type: String, required: true, trim: true },
    employeeCode: { type: String, required: true, trim: true },
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
      index: true,
    },
    branchName: { type: String, default: "", trim: true },
    amount: { type: Number, required: true, min: 1 },
    bankAccountHolder: { type: String, default: "", trim: true },
    bankName: { type: String, default: "", trim: true },
    bankAccountNumber: { type: String, default: "", trim: true },
    bankIfscCode: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["Pending Admin", "Submitted to Super Admin", "Paid", "Rejected"],
      default: "Pending Admin",
      index: true,
    },
    adminRemarks: { type: String, default: "", trim: true },
    superAdminRemarks: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

export type WithdrawalRequestDocument = InferSchemaType<
  typeof withdrawalRequestSchema
> & {
  _id: mongoose.Types.ObjectId;
};

export const WithdrawalRequest: Model<WithdrawalRequestDocument> =
  mongoose.models.WithdrawalRequest ||
  mongoose.model<WithdrawalRequestDocument>(
    "WithdrawalRequest",
    withdrawalRequestSchema
  );
