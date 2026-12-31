"use client";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ProfileSettingsForm } from "@/components/dashboard/ProfileSettingsForm";
import { USER_NAV_ITEMS } from "@/components/dashboard/UserNav";

export default function UserProfilePage() {
  return (
    <ProtectedRoute>
      <DashboardShell
        title="Profile Settings"
        subtitle="Update your name, profile photo, phone, and delivery address."
        roleLabel="Buyer"
        navItems={USER_NAV_ITEMS}
      >
        <ProfileSettingsForm />
      </DashboardShell>
    </ProtectedRoute>
  );
}
