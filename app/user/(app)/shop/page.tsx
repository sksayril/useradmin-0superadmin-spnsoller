import type { Metadata } from "next";
import { UserShopView } from "@/components/user/UserShopView";

export const metadata: Metadata = {
  title: "Shop Products",
  description: "Browse solar panels, inverters, batteries, and accessories.",
};

export default function UserShopPage() {
  return <UserShopView />;
}
