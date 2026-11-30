import type { Metadata } from "next";
import { SignupView } from "@/components/superadmin/auth/SignupView";

export const metadata: Metadata = {
  title: "Create Super Admin Account",
  description:
    "Sign up for a Cripcccode Super Admin account to manage branches, admins, products, agents, and PnL.",
};

export default function SuperAdminSignupPage() {
  return <SignupView />;
}
