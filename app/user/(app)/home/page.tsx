import type { Metadata } from "next";
import { UserHomeView } from "@/components/user/UserHomeView";

export const metadata: Metadata = {
  title: "User Home",
  description: "Cripcccode mobile home dashboard for wallet, solar panels, and store.",
};

export default function UserHomePage() {
  return <UserHomeView />;
}
