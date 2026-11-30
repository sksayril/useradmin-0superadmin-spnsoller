import type { Metadata } from "next";
import { AgentAuthShell } from "@/components/agent/AgentAuthShell";
import { AgentLoginForm } from "@/components/agent/AgentLoginForm";

export const metadata: Metadata = {
  title: "Agent Login",
  description: "Login to your Cripcccode Solar Agent App account.",
};

export default function AgentLoginPage() {
  return (
    <AgentAuthShell
      title="Welcome Back"
      subtitle="Login to your Agent account"
    >
      <AgentLoginForm />
    </AgentAuthShell>
  );
}
