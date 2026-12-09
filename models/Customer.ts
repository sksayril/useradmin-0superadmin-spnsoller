import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const customerSchema = new Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    address: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },
    city: {
      type: String,
      default: "",
      trim: true,
      maxlength: 80,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    identityType: {
      type: String,
      enum: ["Aadhaar", "PAN", "Voter ID"],
      default: "Aadhaar",
    },
    identityNumber: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
    identityProofUrl: {
      type: String,
      default: "",
      trim: true,
    },
    referralCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    referredByAgentId: {
      type: Schema.Types.ObjectId,
      ref: "BranchCoordinator",
      required: true,
      index: true,
    },
    referredByAgentName: {
      type: String,
      default: "",
      trim: true,
    },
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      index: true,
    },
    branchName: {
      type: String,
      default: "",
      trim: true,
    },
    assignedPanelName: {
      type: String,
      default: "",
      trim: true,
    },
    assignedPanelKw: {
      type: Number,
      default: 0,
      min: 0,
    },
    installationStatus: {
      type: String,
      enum: [
        "Pending",
        "Panel Assigned",
        "Agent Assigned",
        "Verification Pending",
        "Completed",
      ],
      default: "Pending",
    },
    installationAgentId: {
      type: Schema.Types.ObjectId,
      ref: "BranchCoordinator",
      default: null,
    },
    installationAgentName: {
      type: String,
      default: "",
      trim: true,
    },
    installationPhotoUrl: {
      type: String,
      default: "",
      trim: true,
    },
    installationNotes: {
      type: String,
      default: "",
      trim: true,
    },
    installationCompletedAt: {
      type: Date,
      default: null,
    },
    tokenBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    commissionAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

export type CustomerDocument = InferSchemaType<typeof customerSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Customer: Model<CustomerDocument> =
  mongoose.models.Customer ||
  mongoose.model<CustomerDocument>("Customer", customerSchema);
