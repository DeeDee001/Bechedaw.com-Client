"use client";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { MessagesPanel } from "@/components/dashboard/MessagesPanel";
import { USER_NAV_ITEMS } from "@/components/dashboard/UserNav";

export default function UserMessagesPage() {
  return (
    <ProtectedRoute>
      <DashboardShell
        title="Messages"
        subtitle="Direct conversations with sellers about pre-owned listings."
        roleLabel="Buyer"
        navItems={USER_NAV_ITEMS}
      >
        <MessagesPanel />
      </DashboardShell>
    </ProtectedRoute>
  );
}
