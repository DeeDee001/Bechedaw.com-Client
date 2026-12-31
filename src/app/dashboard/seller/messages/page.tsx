"use client";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { MessagesPanel } from "@/components/dashboard/MessagesPanel";
import { SellerGate } from "@/components/dashboard/SellerGate";
import { SELLER_NAV_ITEMS } from "@/components/dashboard/SellerNav";

export default function SellerMessagesPage() {
  return (
    <SellerGate>
      <DashboardShell
        title="Buyer Messages"
        subtitle="Respond to buyer questions about your active listings."
        roleLabel="Verified Seller"
        navItems={SELLER_NAV_ITEMS}
      >
        <MessagesPanel />
      </DashboardShell>
    </SellerGate>
  );
}
