import React from "react";
import { BranchAdminShell } from "@/components/branchadmin/BranchAdminShell";

export default function BranchAdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <BranchAdminShell>{children}</BranchAdminShell>;
}
