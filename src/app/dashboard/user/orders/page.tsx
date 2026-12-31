"use client";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { BuyerOrdersView } from "@/components/dashboard/BuyerOrdersView";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { USER_NAV_ITEMS } from "@/components/dashboard/UserNav";

export default function UserOrdersPage() {
  return (
    <ProtectedRoute>
      <DashboardShell
        title="My Orders"
        subtitle="Track shipments, download receipts, mark delivery, and rate sellers."
        roleLabel="Buyer"
        navItems={USER_NAV_ITEMS}
      >
        <BuyerOrdersView orderDetailBase="/dashboard/user/orders" />
      </DashboardShell>
    </ProtectedRoute>
  );
}
