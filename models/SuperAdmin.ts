import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const superAdminSchema = new Schema(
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
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    securityQuestion: {
      type: String,
      required: true,
      trim: true,
    },
    securityAnswerHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      default: "Super Admin",
    },
  },
  {
    timestamps: true,
    collection: "superadmins",
  }
);

export type SuperAdminDocument = InferSchemaType<typeof superAdminSchema>;

export const SuperAdmin: Model<SuperAdminDocument> =
  (mongoose.models.SuperAdmin as Model<SuperAdminDocument>) ||
  mongoose.model<SuperAdminDocument>("SuperAdmin", superAdminSchema);
