"use client";

import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Download,
  MapPin,
  Package,
  Star,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { USER_NAV_ITEMS } from "@/components/dashboard/UserNav";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import { downloadOrderReceipt } from "@/lib/pdf-receipt";
import { formatDate, formatPrice } from "@/lib/utils";
import type { Order } from "@/types";

const TIMELINE_STEPS = [
  { key: "pending", label: "Order Placed", icon: Package },
  { key: "confirmed", label: "Payment Confirmed", icon: CreditCard },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
];

function OrderDetailsInner() {
  const params = useParams();
  const id = String(params?.id || "");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; data: Order }>(
        `/api/orders/${id}`,
        { auth: true }
      );
      setOrder(res.data);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleMarkDelivered = async () => {
    if (!order) return;
    try {
      await apiFetch(`/api/orders/${order._id}/deliver`, {
        method: "PATCH",
        auth: true,
      });
      toast.success("Order marked as delivered!");
      loadOrder();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    }
  };

  const handleSubmitReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!order) return;
    setSubmittingReview(true);
    try {
      await apiFetch("/api/reviews", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          orderId: order._id,
          rating,
          comment: comment.trim(),
        }),
      });
      toast.success("Review submitted!");
      loadOrder();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit review"
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  const activeIdx = order
    ? TIMELINE_STEPS.findIndex((s) => s.key === order.status)
    : 0;

  return (
    <DashboardShell
      title="Order Details"
      subtitle={order ? `Order #${order._id.slice(-8).toUpperCase()}` : ""}
      roleLabel="Buyer"
      navItems={USER_NAV_ITEMS}
    >
      <Link
        href="/dashboard/user/orders"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4E534F] hover:text-[#0D5C46]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Orders
      </Link>

      {loading ? (
        <DashboardSkeleton rows={3} />
      ) : !order ? (
        <div className="rounded-2xl border border-[#E2DFD5] bg-white p-8 text-center text-sm text-[#5C615E]">
          Order not found or you do not have access to it.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Timeline */}
          <div className="rounded-2xl border border-[#E2DFD5] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#171918]">
                  Order Progress
                </h2>
                <p className="text-xs text-[#5C615E]">
                  Placed on {formatDate(order.createdAt)} • Payment:{" "}
                  <strong className="uppercase">{order.paymentStatus}</strong>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {order.paymentStatus === "paid" && (
                  <button
                    type="button"
                    onClick={() => downloadOrderReceipt(order)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DFD5] bg-white px-3.5 py-2 text-xs font-semibold text-[#171918] hover:bg-[#F6F5F0]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Receipt
                  </button>
                )}
                {order.status === "shipped" && (
                  <button
                    type="button"
                    onClick={handleMarkDelivered}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D5C46] px-4 py-2 text-xs font-semibold text-white hover:bg-[#094333]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark as Delivered
                  </button>
                )}
              </div>
            </div>

            {order.status === "cancelled" || order.status === "refunded" ? (
              <div className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-xs font-bold text-red-700 capitalize">
                Order status: {order.status}
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {TIMELINE_STEPS.map((step, idx) => {
                  const Icon = step.icon;
                  const completed = idx <= activeIdx;
                  return (
                    <div
                      key={step.key}
                      className={`rounded-xl border p-3.5 ${
                        completed
                          ? "border-[#0D5C46]/40 bg-[#E7F2EE]/60 text-[#0D5C46]"
                          : "border-[#EFECE4] bg-[#F6F5F0] text-[#767B77]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <p className="mt-2 text-xs font-bold">{step.label}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Item, Seller, Shipping */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-6">
              <h3 className="text-sm font-bold text-[#171918] uppercase">
                Item & Payment
              </h3>
              <div className="mt-4 flex items-center gap-3.5">
                <img
                  src={order.listing?.images?.[0]}
                  alt={order.listing?.title || "Item"}
                  className="h-16 w-20 rounded-lg object-cover bg-[#EFEDE6]"
                />
                <div>
                  <Link
                    href={`/listings/${order.listingId}`}
                    className="text-sm font-bold text-[#171918] hover:text-[#0D5C46]"
                  >
                    {order.listing?.title}
                  </Link>
                  <p className="mt-1 tabular-nums text-base font-extrabold text-[#0D5C46]">
                    {formatPrice(order.amount)}
                  </p>
                </div>
              </div>
              {order.payment && (
                <div className="mt-4 rounded-xl bg-[#F6F5F0] p-3 text-xs text-[#4E534F]">
                  <p>
                    Transaction ID:{" "}
                    <span className="font-mono font-semibold text-[#171918]">
                      {order.payment.transactionId}
                    </span>
                  </p>
                  <p className="mt-1">
                    Paid on {formatDate(order.payment.createdAt)} via{" "}
                    {order.payment.method.toUpperCase()}
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-6">
              <h3 className="text-sm font-bold text-[#171918] uppercase">
                Seller & Shipping Address
              </h3>
              <div className="mt-4 space-y-2 text-sm text-[#4E534F]">
                <p>
                  <span className="font-semibold text-[#171918]">Seller:</span>{" "}
                  {order.seller?.businessName || order.seller?.name}
                </p>
                <p>
                  <span className="font-semibold text-[#171918]">Recipient:</span>{" "}
                  {order.shippingAddress?.fullName} ({order.shippingAddress?.phone})
                </p>
                <p className="flex items-start gap-1.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D95D24]" />
                  <span>
                    {order.shippingAddress?.address},{" "}
                    {order.shippingAddress?.city}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Review Section */}
          {order.status === "delivered" && (
            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-6">
              <h3 className="text-base font-bold text-[#171918]">
                {order.hasReview ? "Your Submitted Review" : "Leave a Review"}
              </h3>
              {order.hasReview && order.review ? (
                <div className="mt-3 rounded-xl bg-[#F6F5F0] p-4">
                  <p className="text-sm font-bold text-amber-600">
                    {order.review.rating} / 5 Stars
                  </p>
                  <p className="mt-1 text-sm text-[#171918]">
                    {order.review.comment}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="mt-4 space-y-4">
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="rounded-lg border border-[#E2DFD5] p-2 hover:bg-[#F6F5F0]"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= rating
                              ? "fill-amber-500 text-amber-500"
                              : "text-neutral-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    required
                    minLength={5}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Write your honest feedback about the item and seller..."
                    className="w-full rounded-xl border border-[#E2DFD5] bg-[#F6F5F0] p-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="rounded-lg bg-[#0D5C46] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#094333] disabled:opacity-60"
                  >
                    {submittingReview ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}

export default function UserOrderDetailPage() {
  return (
    <ProtectedRoute>
      <OrderDetailsInner />
    </ProtectedRoute>
  );
}
