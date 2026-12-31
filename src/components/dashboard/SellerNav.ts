import {
  LayoutDashboard,
  MessageSquare,
  Package,
  PlusCircle,
  Receipt,
  Settings,
  ShoppingBag,
} from "lucide-react";
import type { DashboardNavItem } from "./DashboardShell";

export const SELLER_NAV_ITEMS: DashboardNavItem[] = [
  { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/seller/listings", label: "My Listings", icon: Package, exact: true },
  { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: PlusCircle },
  { href: "/dashboard/seller/sales", label: "My Sales", icon: Receipt },
  { href: "/dashboard/seller/purchases", label: "My Purchases", icon: ShoppingBag },
  { href: "/dashboard/seller/messages", label: "Messages", icon: MessageSquare },
  { href: "/dashboard/seller/profile", label: "Store Profile", icon: Settings },
];
