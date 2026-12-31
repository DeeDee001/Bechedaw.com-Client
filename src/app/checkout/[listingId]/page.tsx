"use client";

import { ArrowLeft, CreditCard, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAppAuth } from "@/components/auth/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { apiFetch } from "@/lib/api";
import { CONDITION_LABELS, formatPrice } from "@/lib/utils";
import type { ListingDetail } from "@/types";

function CheckoutInner() {
  const params = useParams();
  const listingId = String(params?.listingId || "");
  const { user } = useAppAuth();

  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Dhaka");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.name || "");
      setPhone((prev) => prev || user.phone || "");
      setAddress((prev) => prev || user.address || "");
    }
  }, [user]);

  useEffect(() => {
    if (!listingId) return;
    apiFetch<{ success: boolean; data: ListingDetail }>(
      `/api/listings/${listingId}`,
      { auth: true }
    )
      .then((res) => setListing(res.data))
      .catch(() => setListing(null))
      .finally(() => setLoading(false));
  }, [listingId]);

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (!listing) return;

    setProcessing(true);
    try {
      const orderRes = await apiFetch<{
        success: boolean;
        data: { _id: string };
      }>("/api/orders", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          listingId: listing._id,
          shippingAddress: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            address: address.trim(),
            city: city.trim(),
            notes: notes.trim(),
          },
        }),
      });

      const sessionRes = await apiFetch<{
        success: boolean;
        data: { url: string; sessionId: string; orderId: string };
      }>("/api/payments/create-checkout-session", {
        method: "POST",
        auth: true,
        body: JSON.stringify({ orderId: orderRes.data._id }),
      });

      if (sessionRes.data?.url) {
        window.location.href = sessionRes.data.url;
      } else {
        throw new Error("Stripe did not return a checkout URL.");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to initiate checkout"
      );
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="h-80 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-[#171918]">
          Listing unavailable for checkout
        </h1>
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
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href={`/listings/${listing._id}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4E534F] hover:text-[#0D5C46]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Listing
      </Link>

      <h1 className="mt-4 text-2xl font-extrabold text-[#171918]">
        Secure Checkout
      </h1>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Shipping Form */}
        <form
          onSubmit={handleCheckout}
          className="space-y-4 rounded-2xl border border-[#E2DFD5] bg-white p-6 lg:col-span-7"
        >
          <h2 className="text-base font-bold text-[#171918]">
            Delivery & Contact Details
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
                Recipient Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 17..."
                className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
                Street Address *
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, Road, Area"
                className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
                City *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
              Delivery Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Preferred delivery window or landmark..."
              className="w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] p-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={processing || listing.status === "sold"}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#D95D24] text-sm font-bold text-white transition hover:bg-[#BC4D1B] disabled:opacity-50"
          >
            <CreditCard className="h-4 w-4" />
            {processing
              ? "Redirecting to Stripe..."
              : `Pay ${formatPrice(listing.price)} with Stripe`}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-[#5C615E]">
            <Lock className="h-3.5 w-3.5 text-[#0D5C46]" />
            Final amount is verified server-side directly from marketplace records.
          </p>
        </form>

        {/* Order Summary */}
        <div className="h-fit space-y-4 rounded-2xl border border-[#E2DFD5] bg-white p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-[#171918]">Order Summary</h2>
          <div className="flex items-center gap-3.5 border-b border-[#EFECE4] pb-4">
            <img
              src={listing.images?.[0]}
              alt={listing.title}
              className="h-16 w-20 rounded-lg object-cover bg-[#EFEDE6]"
            />
            <div className="min-w-0">
              <p className="line-clamp-2 text-sm font-bold text-[#171918]">
                {listing.title}
              </p>
              <p className="mt-0.5 text-xs text-[#5C615E]">
                {CONDITION_LABELS[listing.condition] || listing.condition} •{" "}
                {listing.location}
              </p>
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-[#4E534F]">
              <span>Item Price</span>
              <span className="font-semibold tabular-nums">
                {formatPrice(listing.price)}
              </span>
            </div>
            <div className="flex justify-between text-[#4E534F]">
              <span>Platform Verification</span>
              <span className="font-semibold text-[#0D5C46]">Included</span>
            </div>
            <div className="flex justify-between border-t border-[#EFECE4] pt-3 text-base font-extrabold text-[#171918]">
              <span>Total</span>
              <span className="tabular-nums text-[#0D5C46]">
                {formatPrice(listing.price)}
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-[#E7F2EE]/70 p-3.5 text-xs text-[#0D5C46]">
            <p className="flex items-center gap-1.5 font-bold">
              <ShieldCheck className="h-4 w-4" />
              Buyer Protection Active
            </p>
            <p className="mt-1 leading-relaxed">
              Your seller is notified immediately upon payment confirmation and
              must ship before you mark the order delivered.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <ProtectedRoute>
      <CheckoutInner />
    </ProtectedRoute>
  );
}
