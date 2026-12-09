import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const branchCoordinatorSchema = new Schema(
  {
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
      index: true,
    },
    branchCode: {
      type: String,
      required: true,
      trim: true,
    },
    branchName: {
      type: String,
      required: true,
      trim: true,
    },
    employeeCode: {
      type: String,
      required: true,
      trim: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    designation: {
      type: String,
      default: "Solar Field Coordinator",
      trim: true,
      maxlength: 100,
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
    passwordHash: {
      type: String,
      default: "",
    },
    passwordEncrypted: {
      type: String,
      default: "",
    },
    city: {
      type: String,
      default: "",
      trim: true,
      maxlength: 80,
    },
    monthlyTarget: {
      type: Number,
      default: 250000,
      min: 0,
    },
    achievedAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalSalesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalOrdersCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    walletBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    baseSalary: {
      type: Number,
      default: 18000,
      min: 0,
    },
    commissionPercent: {
      type: Number,
      default: 3.5,
      min: 0,
    },
    joiningDate: {
      type: String,
      default: "",
      trim: true,
    },
    joiningLetterStatus: {
      type: String,
      enum: ["Not Issued", "Issued"],
      default: "Not Issued",
    },
    joiningLetterNumber: {
      type: String,
      default: "",
      trim: true,
    },
    joiningLetterIssuedAt: {
      type: Date,
      default: null,
    },
    joiningLetterRemarks: {
      type: String,
      default: "",
      trim: true,
      maxlength: 400,
    },
    status: {
      type: String,
      enum: ["Active", "On Leave", "Inactive"],
      default: "Active",
    },
    onboardingType: {
      type: String,
      enum: ["AdminCreated", "SelfSignup"],
      default: "AdminCreated",
    },
    approvalStatus: {
      type: String,
      enum: ["Approved", "Pending", "Rejected"],
      default: "Approved",
      index: true,
    },
    rejectionReason: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },
    panNumber: {
      type: String,
      default: "",
      uppercase: true,
      trim: true,
      maxlength: 20,
    },
    panCardUrl: { type: String, default: "" },
    panCardKey: { type: String, default: "" },
    aadhaarNumber: {
      type: String,
      default: "",
      trim: true,
      maxlength: 20,
    },
    aadhaarFrontUrl: { type: String, default: "" },
    aadhaarFrontKey: { type: String, default: "" },
    aadhaarBackUrl: { type: String, default: "" },
    aadhaarBackKey: { type: String, default: "" },
    profilePhotoUrl: { type: String, default: "" },
    profilePhotoKey: { type: String, default: "" },
    bankAccountHolder: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120,
    },
    bankName: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120,
    },
    bankAccountNumber: {
      type: String,
      default: "",
      trim: true,
      maxlength: 40,
    },
    bankIfscCode: {
      type: String,
      default: "",
      uppercase: true,
      trim: true,
      maxlength: 20,
    },
    cancelledChequeUrl: { type: String, default: "" },
    cancelledChequeKey: { type: String, default: "" },
  },
  {
    timestamps: true,
    collection: "branch_coordinators",
  }
);

export type BranchCoordinatorDocument = InferSchemaType<
  typeof branchCoordinatorSchema
>;

const existingCoordinatorModel = mongoose.models.BranchCoordinator as
  | Model<BranchCoordinatorDocument>
  | undefined;
if (
  existingCoordinatorModel &&
  (!existingCoordinatorModel.schema.path("passwordEncrypted") ||
    !existingCoordinatorModel.schema.path("totalSalesCount") ||
    !existingCoordinatorModel.schema.path("walletBalance") ||
    !existingCoordinatorModel.schema.path("approvalStatus") ||
    !existingCoordinatorModel.schema.path("panNumber") ||
    !existingCoordinatorModel.schema.path("bankAccountNumber"))
) {
  mongoose.deleteModel("BranchCoordinator");
}

export const BranchCoordinator: Model<BranchCoordinatorDocument> =
  (mongoose.models.BranchCoordinator as Model<BranchCoordinatorDocument>) ||
  mongoose.model<BranchCoordinatorDocument>(
    "BranchCoordinator",
    branchCoordinatorSchema
  );
