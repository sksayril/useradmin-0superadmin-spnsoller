import type { Metadata } from "next";
import { AgentAuthShell } from "@/components/agent/AgentAuthShell";
import { AgentSignupForm } from "@/components/agent/AgentSignupForm";

export const metadata: Metadata = {
  title: "Agent Sign Up",
  description: "Create your Cripcccode Solar Agent App account.",
};

export default function AgentSignupPage() {
  return (
    <AgentAuthShell
      title="Create Account"
      subtitle="Register as a Solar Field Agent to track targets, leads & attendance"
    >
      <AgentSignupForm />
    </AgentAuthShell>
  );
}
