import React from "react";
import { UserAppProvider } from "@/components/user/UserAppContext";

export default function UserRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <UserAppProvider>{children}</UserAppProvider>;
}
