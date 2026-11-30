import type { Metadata } from "next";
import { DashboardOverview } from "@/components/superadmin/dashboard/DashboardOverview";

export const metadata: Metadata = {
  title: "Super Admin Dashboard",
  description:
    "Overview of branches, admins, products, agents, and real-time PnL.",
};

export default function SuperAdminDashboardPage() {
  return <DashboardOverview />;
}
