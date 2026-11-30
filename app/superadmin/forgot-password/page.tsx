import type { Metadata } from "next";
import { ForgotPasswordView } from "@/components/superadmin/auth/ForgotPasswordView";

export const metadata: Metadata = {
  title: "Forgot Password",
  description:
    "Reset your Cripcccode Super Admin password using your security question.",
};

export default function SuperAdminForgotPasswordPage() {
  return <ForgotPasswordView />;
}
