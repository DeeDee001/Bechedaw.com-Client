"use client";

import {
  DollarSign,
  Package,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ADMIN_NAV_ITEMS } from "@/components/dashboard/AdminNav";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

interface AdminAnalyticsData {
  totalUsers: number;
  sellers: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  listings: {
    total: number;
    active: number;
    pending: number;
    sold: number;
    rejected: number;
  };
  listingDistribution: Array<{ name: string; value: number }>;
  totalOrders: number;
  totalRevenue: number;
  monthlyTrends: Array<{
    month: string;
    orders: number;
    revenue: number;
    listings: number;
  }>;
  popularCategories: Array<{ name: string; count: number }>;
  pendingApplicationsCount: number;
  sellerApprovalTrends: Array<{
    month: string;
    pending: number;
    approved: number;
    rejected: number;
  }>;
}

const PIE_COLORS = ["#0D5C46", "#D97706", "#2563EB"];

function AdminOverviewInner() {
  const [data, setData] = useState<AdminAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: AdminAnalyticsData }>(
      "/api/analytics/admin",
      { auth: true }
    )
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      title="Admin Analytics & Control"
      subtitle="Platform-wide MongoDB aggregation metrics across users, sellers, listings, and revenue."
      roleLabel="Admin"
      navItems={ADMIN_NAV_ITEMS}
    >
      {loading || !data ? (
        <DashboardSkeleton rows={5} />
      ) : (
        <div className="space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#5C615E] uppercase">
                <span>Total Users</span>
                <Users className="h-4 w-4 text-[#0D5C46]" />
              </div>
              <p className="mt-3 tabular-nums text-2xl font-extrabold text-[#171918]">
                {data.totalUsers}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#5C615E] uppercase">
                <span>Sellers</span>
                <Store className="h-4 w-4 text-[#D95D24]" />
              </div>
              <p className="mt-3 tabular-nums text-2xl font-extrabold text-[#171918]">
                {data.sellers.total}
              </p>
              <p className="mt-1 text-xs text-[#5C615E]">
                {data.sellers.approved} approved • {data.sellers.pending} pending
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#5C615E] uppercase">
                <span>Total Listings</span>
                <Package className="h-4 w-4 text-[#0D5C46]" />
              </div>
              <p className="mt-3 tabular-nums text-2xl font-extrabold text-[#171918]">
                {data.listings.total}
              </p>
              <p className="mt-1 text-xs text-[#5C615E]">
                {data.listings.active} active • {data.listings.pending} pending •{" "}
                {data.listings.sold} sold
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#5C615E] uppercase">
                <span>Total Orders</span>
                <ShoppingBag className="h-4 w-4 text-[#0D5C46]" />
              </div>
              <p className="mt-3 tabular-nums text-2xl font-extrabold text-[#171918]">
                {data.totalOrders}
              </p>
              <p className="mt-1 text-xs text-[#5C615E]">
                {data.pendingApplicationsCount} pending seller apps
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#5C615E] uppercase">
                <span>Total Revenue</span>
                <DollarSign className="h-4 w-4 text-[#0D5C46]" />
              </div>
              <p className="mt-3 tabular-nums text-2xl font-extrabold text-[#0D5C46]">
                {formatPrice(data.totalRevenue)}
              </p>
            </div>
          </div>

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5 lg:col-span-7">
              <h2 className="text-base font-bold text-[#171918]">
                Monthly Listing & Order Trends
              </h2>
              {data.monthlyTrends.length === 0 ? (
                <p className="mt-4 text-sm text-[#5C615E]">
                  No monthly trend data yet.
                </p>
              ) : (
                <div className="mt-4 h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.monthlyTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EFECE4" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="listings"
                        stroke="#0D5C46"
                        strokeWidth={2.5}
                        name="New Listings"
                      />
                      <Line
                        type="monotone"
                        dataKey="orders"
                        stroke="#D95D24"
                        strokeWidth={2.5}
                        name="Orders"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5 lg:col-span-5">
              <h2 className="text-base font-bold text-[#171918]">
                Listing Status Distribution
              </h2>
              <div className="mt-4 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.listingDistribution}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {data.listingDistribution.map((_, idx) => (
                        <Cell
                          key={idx}
                          fill={PIE_COLORS[idx % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
              <h2 className="text-base font-bold text-[#171918]">
                Most Popular Categories by Listings
              </h2>
              {data.popularCategories.length === 0 ? (
                <p className="mt-4 text-sm text-[#5C615E]">
                  No category listing data yet.
                </p>
              ) : (
                <div className="mt-4 h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.popularCategories}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EFECE4" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar
                        dataKey="count"
                        fill="#0D5C46"
                        radius={[6, 6, 0, 0]}
                        name="Listings"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
              <h2 className="text-base font-bold text-[#171918]">
                Monthly Revenue (BDT)
              </h2>
              {data.monthlyTrends.length === 0 ? (
                <p className="mt-4 text-sm text-[#5C615E]">
                  No revenue data yet.
                </p>
              ) : (
                <div className="mt-4 h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.monthlyTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EFECE4" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar
                        dataKey="revenue"
                        fill="#D95D24"
                        radius={[6, 6, 0, 0]}
                        name="Revenue (BDT)"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminOverviewInner />
    </ProtectedRoute>
  );
}
