"use client";

import {
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  Star,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import { downloadOrderReceipt } from "@/lib/pdf-receipt";
import { formatDate, formatPrice } from "@/lib/utils";
import type { Order } from "@/types";

export function BuyerOrdersView({
  orderDetailBase = "/dashboard/user/orders",
}: {
  orderDetailBase?: string;
}) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewTarget, setReviewTarget] = useState<Order | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; data: Order[] }>(
        "/api/orders/buyer/mine",
        { auth: true }
      );
      setOrders(res.data || []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handlePayNow = async (orderId: string) => {
    try {
      const res = await apiFetch<{
        success: boolean;
        data: { url: string };
      }>("/api/payments/create-checkout-session", {
        method: "POST",
        auth: true,
        body: JSON.stringify({ orderId }),
      });
      if (res.data?.url) window.location.href = res.data.url;
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to initiate payment"
      );
    }
  };

  const handleMarkDelivered = async (orderId: string) => {
    try {
      await apiFetch(`/api/orders/${orderId}/deliver`, {
        method: "PATCH",
        auth: true,
      });
      toast.success("Order marked as delivered!");
      loadOrders();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update order"
      );
    }
  };

  const handleSubmitReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setSubmittingReview(true);
    try {
      await apiFetch("/api/reviews", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          orderId: reviewTarget._id,
          rating,
          comment: comment.trim(),
        }),
      });
      toast.success("Thank you! Your review has been posted.");
      setReviewTarget(null);
      setComment("");
      setRating(5);
      loadOrders();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit review"
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <DashboardSkeleton rows={4} />;

  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#CDC9BC] bg-white p-12 text-center">
        <p className="text-base font-bold text-[#171918]">No orders yet</p>
        <p className="mt-1 text-sm text-[#5C615E]">
          Once you purchase a pre-owned item, your order tracking and receipts
          will appear here.
        </p>
        <Link
          href="/listings"
          className="mt-4 inline-block rounded-lg bg-[#0D5C46] px-4 py-2 text-sm font-semibold text-white"
        >
          Browse Listings
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E2DFD5] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b border-[#E2DFD5] bg-[#F6F5F0] text-xs font-bold text-[#4E534F] uppercase">
            <tr>
              <th className="px-4 py-3.5">Order ID</th>
              <th className="px-4 py-3.5">Listing</th>
              <th className="px-4 py-3.5">Amount</th>
              <th className="px-4 py-3.5">Payment</th>
              <th className="px-4 py-3.5">Order Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFECE4]">
            {orders.map((order) => (
              <tr key={order._id} className="hover:bg-[#F6F5F0]/50">
                <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#171918]">
                  #{order._id.slice(-8).toUpperCase()}
                  <p className="mt-0.5 font-sans font-normal text-[#767B77]">
                    {formatDate(order.createdAt)}
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  <p className="max-w-56 truncate font-semibold text-[#171918]">
                    {order.listing?.title || "Marketplace Listing"}
                  </p>
                  <p className="text-xs text-[#5C615E]">
                    Seller: {order.seller?.businessName || order.seller?.name}
                  </p>
                </td>
                <td className="px-4 py-3.5 font-bold text-[#0D5C46] tabular-nums">
                  {formatPrice(order.amount)}
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                      order.paymentStatus === "paid"
                        ? "bg-emerald-50 text-emerald-700"
                        : order.paymentStatus === "refunded"
                        ? "bg-sky-50 text-sky-700"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {order.paymentStatus}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <span className="inline-block rounded-full bg-[#EFEDE6] px-2.5 py-0.5 text-xs font-bold text-[#171918] capitalize">
                    {order.status}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                    {order.paymentStatus === "unpaid" &&
                      order.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => handlePayNow(order._id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#D95D24] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#BC4D1B]"
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          Pay
                        </button>
                      )}

                    {order.status === "shipped" && (
                      <button
                        type="button"
                        onClick={() => handleMarkDelivered(order._id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0D5C46] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#094333]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Delivered
                      </button>
                    )}

                    {order.status === "delivered" && !order.hasReview && (
                      <button
                        type="button"
                        onClick={() => setReviewTarget(order)}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                      >
                        <Star className="h-3.5 w-3.5" />
                        Review
                      </button>
                    )}

                    {order.paymentStatus === "paid" && (
                      <button
                        type="button"
                        onClick={() => downloadOrderReceipt(order)}
                        title="Download PDF Receipt"
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E2DFD5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#171918] hover:bg-[#F6F5F0]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        PDF
                      </button>
                    )}

                    <Link
                      href={`${orderDetailBase}/${order._id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2DFD5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#171918] hover:bg-[#F6F5F0]"
                    >
                      Details
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E2DFD5] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#171918]">
                Rate Your Experience
              </h3>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="rounded-lg p-1 text-[#767B77]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#5C615E]">
              {reviewTarget.listing?.title}
            </p>
            <form onSubmit={handleSubmitReview} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
                  Rating
                </label>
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
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
                  Review Comment
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share how the item condition and delivery matched the listing..."
                  className="w-full rounded-xl border border-[#E2DFD5] bg-[#F6F5F0] p-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full rounded-xl bg-[#0D5C46] py-2.5 text-sm font-bold text-white hover:bg-[#094333] disabled:opacity-60"
              >
                {submittingReview ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
