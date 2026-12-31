"use client";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ProfileSettingsForm } from "@/components/dashboard/ProfileSettingsForm";
import { SellerGate } from "@/components/dashboard/SellerGate";
import { SELLER_NAV_ITEMS } from "@/components/dashboard/SellerNav";

export default function SellerProfilePage() {
  return (
    <SellerGate>
      <DashboardShell
        title="Store & Profile Settings"
        subtitle="Update your business name, description, contact info, and avatar."
        roleLabel="Verified Seller"
        navItems={SELLER_NAV_ITEMS}
      >
        <ProfileSettingsForm isSeller />
      </DashboardShell>
    </SellerGate>
  );
}
