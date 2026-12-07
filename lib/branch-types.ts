export type BranchStatus = "Active" | "Growing" | "Inactive";

export interface BranchDTO {
  id: string;
  name: string;
  code: string;
  city: string;
  state: string;
  address: string;
  phone: string;
  email: string;
  adminName: string;
  adminEmail: string;
  adminOriginalPassword?: string;
  monthlyTarget: number;
  targetKw: number;
  agentsCount: number;
  revenue: number;
  cost: number;
  pnl: number;
  margin: number;
  status: BranchStatus;
  createdAt: string;
}

export interface BranchesSummaryDTO {
  totalBranches: number;
  activeBranches: number;
  assignedAdmins: number;
  totalAgents: number;
  totalRevenue: number;
  totalCost: number;
  netPnl: number;
  margin: number;
}

export interface BranchesResponseDTO {
  branches: BranchDTO[];
  summary: BranchesSummaryDTO;
}
