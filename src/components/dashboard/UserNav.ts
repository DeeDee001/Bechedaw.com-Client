import {
  Heart,
  LayoutDashboard,
  MessageSquare,
  Settings,
  ShoppingBag,
  Star,
  Store,
} from "lucide-react";
import type { DashboardNavItem } from "./DashboardShell";

export const USER_NAV_ITEMS: DashboardNavItem[] = [
  { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
  { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
  { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/user/messages", label: "Messages", icon: MessageSquare },
  { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: Store },
  { href: "/dashboard/user/profile", label: "Profile Settings", icon: Settings },
];
