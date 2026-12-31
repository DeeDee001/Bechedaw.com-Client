"use client";

import {
  DollarSign,
  Package,
  PlusCircle,
  ShoppingBag,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { SellerGate } from "@/components/dashboard/SellerGate";
import { SELLER_NAV_ITEMS } from "@/components/dashboard/SellerNav";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/utils";

interface SellerAnalyticsData {
  listings: {
    total: number;
    active: number;
    pending: number;
    sold: number;
    rejected: number;
    totalViews: number;
  };
  listingDistribution: Array<{ name: string; value: number }>;
  totalOrders: number;
  totalRevenue: number;
  pendingShipments: number;
  monthlyRevenue: Array<{ month: string; revenue: number; orders: number }>;
  recentOrders: Array<{
    _id: string;
    amount: number;
    status: string;
    paymentStatus: string;
    buyerName?: string;
    listingTitle?: string;
    createdAt: string;
  }>;
}

const PIE_COLORS = ["#0D5C46", "#D97706", "#2563EB"];

function SellerOverviewInner() {
  const [data, setData] = useState<SellerAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: SellerAnalyticsData }>(
      "/api/analytics/seller",
      { auth: true }
    )
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      title="Seller Dashboard"
      subtitle="Monitor listings, incoming orders, pending shipments, and revenue."
      roleLabel="Verified Seller"
      navItems={SELLER_NAV_ITEMS}
    >
      {loading || !data ? (
        <DashboardSkeleton rows={4} />
      ) : (
        <div className="space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                <span>Orders Received</span>
                <ShoppingBag className="h-4 w-4 text-[#0D5C46]" />
              </div>
              <p className="mt-3 tabular-nums text-2xl font-extrabold text-[#171918]">
                {data.totalOrders}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#5C615E] uppercase">
                <span>Sales Revenue</span>
                <DollarSign className="h-4 w-4 text-[#0D5C46]" />
              </div>
              <p className="mt-3 tabular-nums text-2xl font-extrabold text-[#0D5C46]">
                {formatPrice(data.totalRevenue)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#5C615E] uppercase">
                <span>Pending Shipments</span>
                <Truck className="h-4 w-4 text-[#D95D24]" />
              </div>
              <p className="mt-3 tabular-nums text-2xl font-extrabold text-[#D95D24]">
                {data.pendingShipments}
              </p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5 lg:col-span-7">
              <h2 className="text-base font-bold text-[#171918]">
                Monthly Sales Revenue
              </h2>
              {data.monthlyRevenue.length === 0 ? (
                <p className="mt-4 text-sm text-[#5C615E]">
                  Revenue trends will appear once your listings receive paid
                  orders.
                </p>
              ) : (
                <div className="mt-4 h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.monthlyRevenue}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EFECE4" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar
                        dataKey="revenue"
                        fill="#0D5C46"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5 lg:col-span-5">
              <h2 className="text-base font-bold text-[#171918]">
                Listing Status Distribution
              </h2>
              {data.listings.total === 0 ? (
                <div className="mt-4">
                  <p className="text-sm text-[#5C615E]">
                    You haven&apos;t created any listings yet.
                  </p>
                  <Link
                    href="/dashboard/seller/listings/create"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#D95D24] px-4 py-2 text-xs font-bold text-white"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    Create First Listing
                  </Link>
                </div>
              ) : (
                <div className="mt-4 h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.listingDistribution}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={50}
                        outerRadius={80}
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
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#171918]">
                Recent Incoming Orders
              </h2>
              <Link
                href="/dashboard/seller/sales"
                className="text-xs font-semibold text-[#0D5C46] hover:underline"
              >
                Manage All Sales
              </Link>
            </div>
            {data.recentOrders.length === 0 ? (
              <p className="mt-4 text-sm text-[#5C615E]">
                No orders received yet.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {data.recentOrders.map((o) => (
                  <div
                    key={o._id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EFECE4] bg-[#F6F5F0] p-3.5"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#171918]">
                        {o.listingTitle || "Listing"}
                      </p>
                      <p className="text-xs text-[#5C615E]">
                        Buyer: {o.buyerName || "Customer"} •{" "}
                        {formatDate(o.createdAt)} • Status:{" "}
                        <span className="font-semibold capitalize">
                          {o.status}
                        </span>
                      </p>
                    </div>
                    <span className="font-bold text-[#0D5C46] tabular-nums">
                      {formatPrice(o.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function SellerDashboardPage() {
  return (
    <SellerGate>
      <SellerOverviewInner />
    </SellerGate>
  );
}
