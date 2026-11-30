import type { Metadata } from "next";
import { AgentHomeView } from "@/components/agent/AgentHomeView";

export const metadata: Metadata = {
  title: "Agent Home",
  description: "Cripcccode Agent mobile dashboard for wallet, targets, and activity.",
};

export default function AgentHomePage() {
  return <AgentHomeView />;
}
