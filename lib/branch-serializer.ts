import type { BranchDTO, BranchStatus } from "@/lib/branch-types";

/** Serializes a lean or plain Mongoose branch document into a BranchDTO. */
export function serializeBranch(doc: {
  _id: unknown;
  name: string;
  code: string;
  city: string;
  state?: string;
  address?: string;
  phone?: string;
  email?: string;
  adminName?: string;
  agentsCount?: number;
  revenue?: number;
  cost?: number;
  pnl?: number;
  margin?: number;
  status?: string;
  createdAt?: Date;
}): BranchDTO {
  const status: BranchStatus =
    doc.status === "Growing" || doc.status === "Inactive" ? doc.status : "Active";

  return {
    id: String(doc._id),
    name: doc.name,
    code: doc.code,
    city: doc.city,
    state: doc.state ?? "West Bengal",
    address: doc.address ?? "",
    phone: doc.phone ?? "",
    email: doc.email ?? "",
    adminName: doc.adminName ?? "Unassigned",
    agentsCount: doc.agentsCount ?? 0,
    revenue: doc.revenue ?? 0,
    cost: doc.cost ?? 0,
    pnl: doc.pnl ?? 0,
    margin: doc.margin ?? 0,
    status,
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : new Date().toISOString(),
  };
}
