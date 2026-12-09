export interface BranchDashboardData {
  profile: {
    branchId: string;
    branchCode: string;
    branchName: string;
    city: string;
    state: string;
    adminName: string;
    adminEmail: string;
    status: string;
  };
  kpis: {
    coordinatorsCount: number;
    activeCoordinators: number;
    joiningLettersIssued: number;
    totalRevenue: number;
    totalCost: number;
    netPnl: number;
    margin: number;
    monthlyTarget: number;
    monthlyAchieved: number;
    kwTarget: number;
    kwAchieved: number;
  };
  recentCoordinators: {
    id: string;
    employeeCode: string;
    fullName: string;
    designation: string;
    monthlyTarget: number;
    achievedAmount: number;
    joiningLetterStatus: "Issued" | "Not Issued";
    status: string;
  }[];
  recentPnlEntries: {
    id: string;
    title: string;
    type: "Revenue" | "Expense";
    category: string;
    amount: number;
    entryDate: string;
    coordinatorName: string;
  }[];
}

export interface CoordinatorDTO {
  id: string;
  branchId: string;
  branchCode: string;
  branchName: string;
  employeeCode: string;
  fullName: string;
  designation: string;
  phone: string;
  email: string;
  city: string;
  monthlyTarget: number;
  achievedAmount: number;
  totalSalesCount: number;
  totalOrdersCount: number;
  walletBalance: number;
  baseSalary: number;
  commissionPercent: number;
  originalPassword?: string;
  joiningDate: string;
  joiningLetterStatus: "Issued" | "Not Issued";
  joiningLetterNumber: string;
  joiningLetterIssuedAt: string | null;
  joiningLetterRemarks: string;
  status: "Active" | "On Leave" | "Inactive";
  onboardingType?: "AdminCreated" | "SelfSignup";
  approvalStatus?: "Approved" | "Pending" | "Rejected";
  rejectionReason?: string;
  panNumber?: string;
  panCardUrl?: string;
  aadhaarNumber?: string;
  aadhaarFrontUrl?: string;
  aadhaarBackUrl?: string;
  profilePhotoUrl?: string;
  bankAccountHolder?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankIfscCode?: string;
  cancelledChequeUrl?: string;
}

export interface BranchTargetCategoryDTO {
  name: string;
  target: number;
  achieved: number;
  unit: string;
}

export interface BranchTargetDTO {
  id: string;
  monthKey: string;
  revenueTarget: number;
  revenueAchieved: number;
  kwTarget: number;
  kwAchieved: number;
  leadsTarget: number;
  leadsAchieved: number;
  installationsTarget: number;
  installationsAchieved: number;
  categories: BranchTargetCategoryDTO[];
}

export interface BranchPnlEntryDTO {
  id: string;
  title: string;
  type: "Revenue" | "Expense";
  category: string;
  amount: number;
  entryDate: string;
  coordinatorName: string;
  notes: string;
}

export interface BranchPnlResponseDTO {
  summary: {
    totalRevenue: number;
    totalCost: number;
    netPnl: number;
    margin: number;
    entriesCount: number;
  };
  entries: BranchPnlEntryDTO[];
}
