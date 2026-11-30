import type { Metadata } from "next";
import { UserAuthShell } from "@/components/user/UserAuthShell";
import { UserSignupForm } from "@/components/user/UserSignupForm";

export const metadata: Metadata = {
  title: "User Sign Up",
  description:
    "Create your Cripcccode user account to shop solar products, manage your wallet, and track warranty.",
};

export default function UserSignupPage() {
  return (
    <UserAuthShell
      title="Create Account"
      subtitle="Sign up for a Cripcccode account to shop solar panels, manage wallet & track service."
    >
      <UserSignupForm />
    </UserAuthShell>
  );
}
