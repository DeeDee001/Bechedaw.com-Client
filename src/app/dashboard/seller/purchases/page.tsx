"use client";

import { BuyerOrdersView } from "@/components/dashboard/BuyerOrdersView";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { SellerGate } from "@/components/dashboard/SellerGate";
import { SELLER_NAV_ITEMS } from "@/components/dashboard/SellerNav";

export default function SellerPurchasesPage() {
  return (
    <SellerGate>
      <DashboardShell
        title="My Purchases"
        subtitle="Orders you placed as a buyer on Bechedaw.com."
        roleLabel="Verified Seller"
        navItems={SELLER_NAV_ITEMS}
      >
        <BuyerOrdersView orderDetailBase="/dashboard/user/orders" />
      </DashboardShell>
    </SellerGate>
  );
}
