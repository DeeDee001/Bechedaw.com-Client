"use client";

import { useEffect, useState } from "react";
import { useAppAuth } from "@/components/auth/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { USER_NAV_ITEMS } from "@/components/dashboard/UserNav";
import { ListingCard } from "@/components/marketplace/ListingCard";
import { ListingCardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import type { Listing } from "@/types";

function WishlistInner() {
  const { user, toggleWishlist } = useAppAuth();
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: Listing[] }>("/api/users/me/wishlist", {
      auth: true,
    })
      .then((res) => setItems(res.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [user?.wishlist?.length]);

  return (
    <DashboardShell
      title="Saved Wishlist"
      subtitle="Items you saved for later — you'll get notified automatically if a seller lowers the price."
      roleLabel="Buyer"
      navItems={USER_NAV_ITEMS}
    >
      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <ListingCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CDC9BC] bg-white p-12 text-center text-sm text-[#5C615E]">
          Your wishlist is empty. Click the heart icon on any listing to save
          it here.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <ListingCard
              key={item._id}
              listing={item}
              isWishlisted={true}
              onToggleWishlist={toggleWishlist}
            />
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

export default function UserWishlistPage() {
  return (
    <ProtectedRoute>
      <WishlistInner />
    </ProtectedRoute>
  );
}
