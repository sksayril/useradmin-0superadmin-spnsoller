export interface CategoryTarget {
  id: string;
  label: string;
  targetAmount: number;
  achievedPercent: number;
  iconType: "panel" | "inverter" | "battery" | "accessories";
}

export interface AgentActivityEntry {
  id: string;
  title: string;
  detail: string;
  time: string;
  status: "done" | "active" | "pending";
}

export const DEMO_AGENT_PROFILE = {
  name: "Sayril Amed",
  email: "agent.sayril@cripcccode.tech",
  phone: "+91 98300 77210",
  password: "Agent@1234",
  branch: "Kolkata Branch",
  agentCode: "AGT-204",
  initials: "SA",
  initialWalletBalance: 24650,
} as const;

export const MONTHLY_TARGET_SUMMARY = {
  monthLabel: "Dec 2026",
  targetAmount: 500000,
  achievedAmount: 360000,
  remainingAmount: 140000,
  percent: 72,
  totalSales: 28,
  totalOrders: 42,
} as const;

export const TARGET_BY_CATEGORY: CategoryTarget[] = [
  {
    id: "cat-panel",
    label: "Solar Panel",
    targetAmount: 200000,
    achievedPercent: 75,
    iconType: "panel",
  },
  {
    id: "cat-inv",
    label: "Inverter",
    targetAmount: 150000,
    achievedPercent: 68,
    iconType: "inverter",
  },
  {
    id: "cat-bat",
    label: "Battery",
    targetAmount: 100000,
    achievedPercent: 70,
    iconType: "battery",
  },
  {
    id: "cat-acc",
    label: "Accessories",
    targetAmount: 50000,
    achievedPercent: 80,
    iconType: "accessories",
  },
];

export const MONTH_ACTIVITY_METRICS = {
  newLeads: 12,
  orders: 8,
  meetings: 15,
  followUps: 4,
} as const;

export const INITIAL_ATTENDANCE_LOG = [
  { date: "30 Nov, 2026", checkIn: "09:02 AM", checkOut: "--", status: "On Duty" },
  { date: "29 Nov, 2026", checkIn: "08:58 AM", checkOut: "06:15 PM", status: "Present" },
  { date: "28 Nov, 2026", checkIn: "09:05 AM", checkOut: "06:04 PM", status: "Present" },
  { date: "27 Nov, 2026", checkIn: "09:11 AM", checkOut: "05:52 PM", status: "Present" },
];
