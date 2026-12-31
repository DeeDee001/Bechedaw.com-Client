"use client";

import { Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { USER_NAV_ITEMS } from "@/components/dashboard/UserNav";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Order } from "@/types";

interface MyReview {
  _id: string;
  orderId: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  sellerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

function UserReviewsInner() {
  const [reviews, setReviews] = useState<MyReview[]>([]);
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<{ success: boolean; data: MyReview[] }>("/api/reviews/mine", {
        auth: true,
      }),
      apiFetch<{ success: boolean; data: Order[] }>("/api/orders/buyer/mine", {
        auth: true,
      }),
    ])
      .then(([revRes, ordRes]) => {
        setReviews(revRes.data || []);
        setPendingOrders(
          (ordRes.data || []).filter(
            (o) => o.status === "delivered" && !o.hasReview
          )
        );
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      title="My Reviews"
      subtitle="Reviews you've shared for completed, delivered marketplace orders."
      roleLabel="Buyer"
      navItems={USER_NAV_ITEMS}
    >
      {loading ? (
        <DashboardSkeleton rows={3} />
      ) : (
        <div className="space-y-6">
          {pendingOrders.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <h2 className="text-sm font-bold text-amber-900">
                Delivered Orders Awaiting Your Review ({pendingOrders.length})
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {pendingOrders.map((o) => (
                  <Link
                    key={o._id}
                    href={`/dashboard/user/orders/${o._id}`}
                    className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#171918] shadow-2xs hover:text-[#0D5C46]"
                  >
                    Rate &ldquo;{o.listing?.title}&rdquo; →
                  </Link>
                ))}
              </div>
            </div>
          )}

          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#CDC9BC] bg-white p-12 text-center text-sm text-[#5C615E]">
              You have not submitted any reviews yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {reviews.map((r) => (
                <div
                  key={r._id}
                  className="rounded-2xl border border-[#E2DFD5] bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/listings/${r.listingId}`}
                        className="text-sm font-bold text-[#171918] hover:text-[#0D5C46]"
                      >
                        {r.listingTitle}
                      </Link>
                      <p className="text-xs text-[#5C615E]">
                        Seller: {r.sellerName} • {formatDate(r.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="h-3.5 w-3.5 fill-amber-500 text-amber-500"
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#4E534F]">
                    {r.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}

export default function UserReviewsPage() {
  return (
    <ProtectedRoute>
      <UserReviewsInner />
    </ProtectedRoute>
  );
}
