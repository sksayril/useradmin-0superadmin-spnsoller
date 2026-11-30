import type { Metadata } from "next";
import { UserAuthShell } from "@/components/user/UserAuthShell";
import { UserLoginForm } from "@/components/user/UserLoginForm";

export const metadata: Metadata = {
  title: "User Login",
  description:
    "Login to your Cripcccode account to shop solar products, manage your wallet, and track solar panels.",
};

export default function UserLoginPage() {
  return (
    <UserAuthShell
      title="Welcome Back"
      subtitle="Login to your Cripcccode account to shop, manage your wallet and solar panels."
    >
      <UserLoginForm />
    </UserAuthShell>
  );
}
