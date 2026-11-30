import React from "react";
import { SuperAdminShell } from "@/components/superadmin/panel/SuperAdminShell";

export default function SuperAdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SuperAdminShell>{children}</SuperAdminShell>;
}
