import type { Metadata } from "next";
import { LoginView } from "@/components/superadmin/auth/LoginView";

export const metadata: Metadata = {
  title: "Super Admin Login",
  description: "Log in to your Cripcccode Super Admin Business Management Portal.",
};

export default function SuperAdminLoginPage() {
  return <LoginView />;
}
