"use client";

import { Eye, RotateCcw, Search, X } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ADMIN_NAV_ITEMS } from "@/components/dashboard/AdminNav";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/utils";
import type { Order } from "@/types";

function AdminOrdersInner() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  const [refundTarget, setRefundTarget] = useState<Order | null>(null);
  const [refunding, setRefunding] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (status !== "all") qs.set("status", status);
      if (paymentStatus !== "all") qs.set("paymentStatus", paymentStatus);
      if (from) qs.set("from", from);
      if (to) qs.set("to", to);

      const res = await apiFetch<{ success: boolean; data: Order[] }>(
        `/api/orders/admin/all?${qs.toString()}`,
        { auth: true }
      );
      setOrders(res.data || []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [search, status, paymentStatus, from, to]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleRefund = async () => {
    if (!refundTarget) return;
    setRefunding(true);
    try {
      await apiFetch(`/api/orders/admin/${refundTarget._id}/refund`, {
        method: "PATCH",
        auth: true,
      });
      toast.success("Order refunded successfully");
      setRefundTarget(null);
      loadOrders();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Refund failed");
    } finally {
      setRefunding(false);
    }
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    loadOrders();
  };

  return (
    <DashboardShell
      title="Manage Orders"
      subtitle="Inspect all marketplace orders, filter by payment/status/date, and handle refunds."
      roleLabel="Admin"
      navItems={ADMIN_NAV_ITEMS}
    >
      <form
        onSubmit={handleSearchSubmit}
        className="mb-5 grid grid-cols-1 gap-2.5 rounded-2xl border border-[#E2DFD5] bg-white p-4 sm:grid-cols-2 lg:grid-cols-6"
      >
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#767B77]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order ID or user name/email..."
            className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] pr-3 pl-9 text-sm"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-10 rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-xs font-semibold"
        >
          <option value="all">Order: All</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </select>
        <select
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
          className="h-10 rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-xs font-semibold"
        >
          <option value="all">Payment: All</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
          <option value="refunded">Refunded</option>
        </select>
        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          aria-label="From date"
          className="h-10 rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-xs"
        />
        <button
          type="submit"
          className="h-10 rounded-lg bg-[#0D5C46] px-4 text-sm font-semibold text-white"
        >
          Apply
        </button>
      </form>

      {loading ? (
        <DashboardSkeleton rows={5} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E2DFD5] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-[#E2DFD5] bg-[#F6F5F0] text-xs font-bold text-[#4E534F] uppercase">
                <tr>
                  <th className="px-4 py-3.5">Order ID</th>
                  <th className="px-4 py-3.5">Buyer & Seller</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-[#F6F5F0]/50">
                    <td className="px-4 py-3.5 font-mono text-xs font-bold">
                      #{o._id.slice(-8).toUpperCase()}
                      <p className="font-sans font-normal text-[#767B77]">
                        {formatDate(o.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-semibold text-[#171918]">
                        Buyer: {o.buyer?.name || o.shippingAddress?.fullName}
                      </p>
                      <p className="text-[#5C615E]">
                        Seller: {o.seller?.businessName || o.seller?.name}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#0D5C46] tabular-nums">
                      {formatPrice(o.amount)}
                    </td>
                    <td className="px-4 py-3.5 capitalize font-semibold">
                      {o.paymentStatus}
                    </td>
                    <td className="px-4 py-3.5 capitalize font-semibold">
                      {o.status}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailOrder(o)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E2DFD5] bg-white px-2.5 py-1.5 text-xs font-semibold"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </button>
                        {o.paymentStatus === "paid" &&
                          o.status !== "refunded" && (
                            <button
                              type="button"
                              onClick={() => setRefundTarget(o)}
                              className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Refund
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {detailOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E2DFD5] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#171918]">
                Order #{detailOrder._id.slice(-8).toUpperCase()}
              </h3>
              <button
                type="button"
                onClick={() => setDetailOrder(null)}
                className="rounded-lg p-1 text-[#767B77]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2 text-xs text-[#4E534F]">
              <p>
                <strong>Listing:</strong> {detailOrder.listing?.title}
              </p>
              <p>
                <strong>Amount:</strong> {formatPrice(detailOrder.amount)}
              </p>
              <p>
                <strong>Status:</strong> {detailOrder.status} /{" "}
                {detailOrder.paymentStatus}
              </p>
              <p>
                <strong>Shipping:</strong>{" "}
                {detailOrder.shippingAddress?.fullName},{" "}
                {detailOrder.shippingAddress?.address},{" "}
                {detailOrder.shippingAddress?.city} (
                {detailOrder.shippingAddress?.phone})
              </p>
              {detailOrder.payment && (
                <p>
                  <strong>Transaction ID:</strong>{" "}
                  <span className="font-mono">
                    {detailOrder.payment.transactionId}
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(refundTarget)}
        title="Process Order Refund?"
        description={`Refund ${formatPrice(
          refundTarget?.amount || 0
        )} for order #${refundTarget?._id
          .slice(-8)
          .toUpperCase()}? This will update payment status to refunded.`}
        confirmLabel="Issue Refund"
        loading={refunding}
        onConfirm={handleRefund}
        onCancel={() => setRefundTarget(null)}
      />
    </DashboardShell>
  );
}

export default function AdminOrdersPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminOrdersInner />
    </ProtectedRoute>
  );
}
