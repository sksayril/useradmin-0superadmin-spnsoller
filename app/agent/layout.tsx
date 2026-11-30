import React from "react";
import { AgentAppProvider } from "@/components/agent/AgentAppContext";

export default function AgentRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AgentAppProvider>{children}</AgentAppProvider>;
}
