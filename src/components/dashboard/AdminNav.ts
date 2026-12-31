import {
  CreditCard,
  Layers,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Star,
  Store,
  Users,
} from "lucide-react";
import type { DashboardNavItem } from "./DashboardShell";

export const ADMIN_NAV_ITEMS: DashboardNavItem[] = [
  { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
  { href: "/dashboard/admin/sellers", label: "Manage Sellers", icon: Store },
  { href: "/dashboard/admin/listings", label: "Manage Listings", icon: Package },
  { href: "/dashboard/admin/categories", label: "Categories", icon: Layers },
  { href: "/dashboard/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
  { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
];
