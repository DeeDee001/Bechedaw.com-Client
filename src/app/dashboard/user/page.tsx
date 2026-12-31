"use client";

import { Heart, ShoppingBag, Star, Wallet } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { USER_NAV_ITEMS } from "@/components/dashboard/UserNav";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/utils";

interface UserAnalyticsData {
  totalOrders: number;
  totalSpent: number;
  deliveredOrders: number;
  wishlistCount: number;
  monthlySpending: Array<{ month: string; amount: number; orders: number }>;
  recentOrders: Array<{
    _id: string;
    amount: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
    listingTitle?: string;
  }>;
  recentReviews: Array<{
    _id: string;
    rating: number;
    comment: string;
    createdAt: string;
    listingTitle?: string;
  }>;
}

function UserOverviewInner() {
  const [data, setData] = useState<UserAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: UserAnalyticsData }>(
      "/api/analytics/user",
      { auth: true }
    )
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      title="Buyer Dashboard"
      subtitle="Track your marketplace orders, spending, wishlist, and reviews."
      roleLabel="Buyer"
      navItems={USER_NAV_ITEMS}
    >
      {loading || !data ? (
        <DashboardSkeleton rows={4} />
      ) : (
        <div className="space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#5C615E] uppercase">
                <span>Total Orders</span>
                <ShoppingBag className="h-4 w-4 text-[#0D5C46]" />
              </div>
              <p className="mt-3 tabular-nums text-2xl font-extrabold text-[#171918]">
                {data.totalOrders}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#5C615E] uppercase">
                <span>Total Amount Spent</span>
                <Wallet className="h-4 w-4 text-[#D95D24]" />
              </div>
              <p className="mt-3 tabular-nums text-2xl font-extrabold text-[#0D5C46]">
                {formatPrice(data.totalSpent)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#5C615E] uppercase">
                <span>Wishlist Saved</span>
                <Heart className="h-4 w-4 text-red-500" />
              </div>
              <p className="mt-3 tabular-nums text-2xl font-extrabold text-[#171918]">
                {data.wishlistCount}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#5C615E] uppercase">
                <span>Delivered Orders</span>
                <Star className="h-4 w-4 text-amber-500" />
              </div>
              <p className="mt-3 tabular-nums text-2xl font-extrabold text-[#171918]">
                {data.deliveredOrders}
              </p>
            </div>
          </div>

          {/* Monthly Spending Chart */}
          <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
            <h2 className="text-base font-bold text-[#171918]">
              Monthly Spending Overview
            </h2>
            {data.monthlySpending.length === 0 ? (
              <p className="mt-4 text-sm text-[#5C615E]">
                No paid orders recorded yet to plot monthly spending.
              </p>
            ) : (
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.monthlySpending}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFECE4" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="amount" fill="#0D5C46" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Recent Orders & Recent Reviews */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#171918]">
                  Recent Orders
                </h2>
                <Link
                  href="/dashboard/user/orders"
                  className="text-xs font-semibold text-[#0D5C46] hover:underline"
                >
                  View all
                </Link>
              </div>
              {data.recentOrders.length === 0 ? (
                <p className="mt-4 text-sm text-[#5C615E]">No recent orders.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {data.recentOrders.map((o) => (
                    <Link
                      key={o._id}
                      href={`/dashboard/user/orders/${o._id}`}
                      className="flex items-center justify-between rounded-xl border border-[#EFECE4] bg-[#F6F5F0] p-3 transition hover:border-[#0D5C46]/40"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#171918]">
                          {o.listingTitle || "Marketplace Item"}
                        </p>
                        <p className="text-xs text-[#5C615E] capitalize">
                          {formatDate(o.createdAt)} • {o.status}
                        </p>
                      </div>
                      <span className="shrink-0 font-bold text-[#0D5C46] tabular-nums">
                        {formatPrice(o.amount)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#171918]">
                  Recent Reviews
                </h2>
                <Link
                  href="/dashboard/user/reviews"
                  className="text-xs font-semibold text-[#0D5C46] hover:underline"
                >
                  Manage reviews
                </Link>
              </div>
              {data.recentReviews.length === 0 ? (
                <p className="mt-4 text-sm text-[#5C615E]">
                  No reviews submitted yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {data.recentReviews.map((r) => (
                    <div
                      key={r._id}
                      className="rounded-xl border border-[#EFECE4] bg-[#F6F5F0] p-3"
                    >
                      <div className="flex items-center justify-between">
                        <p className="truncate text-xs font-bold text-[#171918]">
                          {r.listingTitle || "Order Review"}
                        </p>
                        <span className="text-xs font-bold text-amber-600">
                          {r.rating}/5 ★
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-[#4E534F]">
                        {r.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function UserDashboardPage() {
  return (
    <ProtectedRoute>
      <UserOverviewInner />
    </ProtectedRoute>
  );
}
