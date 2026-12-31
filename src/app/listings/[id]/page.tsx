"use client";

import {
  ArrowLeft,
  Calendar,
  Eye,
  Heart,
  MapPin,
  MessageSquare,
  Send,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
  X,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAppAuth } from "@/components/auth/AuthContext";
import { apiFetch } from "@/lib/api";
import { CONDITION_LABELS, formatDate, formatPrice } from "@/lib/utils";
import type { ListingDetail } from "@/types";

export default function ListingDetailPage() {
  const params = useParams();
  const id = String(params?.id || "");
  const router = useRouter();
  const { user, isAuthenticated, toggleWishlist } = useAppAuth();

  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [msgModalOpen, setMsgModalOpen] = useState(false);
  const [msgText, setMsgText] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    apiFetch<{ success: boolean; data: ListingDetail }>(`/api/listings/${id}`, {
      auth: isAuthenticated,
    })
      .then((res) => setListing(res.data))
      .catch(() => setListing(null))
      .finally(() => setLoading(false));
  }, [id, isAuthenticated]);

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/checkout/${id}`);
      return;
    }
    if (listing?.sellerId === user?.id) {
      toast.error("You cannot purchase your own listing.");
      return;
    }
    router.push(`/checkout/${id}`);
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!listing || !msgText.trim()) return;
    setSendingMsg(true);
    try {
      await apiFetch("/api/messages", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          listingId: listing._id,
          receiverId: listing.sellerId,
          content: msgText.trim(),
        }),
      });
      toast.success("Message sent to seller!");
      setMsgText("");
      setMsgModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setSendingMsg(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="aspect-[4/3] animate-pulse rounded-2xl bg-[#EAE7DD] lg:col-span-7" />
          <div className="h-96 animate-pulse rounded-2xl bg-[#EAE7DD] lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-[#171918]">
          Listing Not Available
        </h1>
        <p className="mt-2 text-sm text-[#5C615E]">
          This item may have been removed or is no longer active.
        </p>
        <Link
          href="/listings"
          className="mt-6 inline-block rounded-lg bg-[#0D5C46] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Browse Other Listings
        </Link>
      </div>
    );
  }

  const images =
    listing.images && listing.images.length > 0
      ? listing.images
      : [
          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
        ];

  const isWishlisted = Boolean(user?.wishlist?.includes(listing._id));
  const isAvailable =
    listing.status === "active" || listing.status === "approved";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/listings"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4E534F] hover:text-[#0D5C46]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Listings
      </Link>

      <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Image Gallery & Description */}
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-[#E2DFD5] bg-white p-3">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#EFEDE6]">
              <img
                src={images[selectedImage] || images[0]}
                alt={listing.title}
                className="h-full w-full object-cover"
              />
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      selectedImage === idx
                        ? "border-[#0D5C46]"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${listing.title} ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description Card */}
          <div className="rounded-2xl border border-[#E2DFD5] bg-white p-6">
            <h2 className="text-base font-bold text-[#171918]">
              Product Description
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#4E534F]">
              {listing.description}
            </p>
          </div>

          {/* Reviews */}
          <div className="rounded-2xl border border-[#E2DFD5] bg-white p-6">
            <h2 className="text-base font-bold text-[#171918]">
              Reviews ({listing.reviews?.length || 0})
            </h2>
            {!listing.reviews || listing.reviews.length === 0 ? (
              <p className="mt-3 text-sm text-[#5C615E]">
                No reviews on this listing yet. Reviews can be submitted by
                verified buyers after delivery.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {listing.reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="rounded-xl border border-[#EFECE4] bg-[#F6F5F0] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#171918]">
                        {rev.reviewerName}
                      </span>
                      <div className="flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-3.5 w-3.5 fill-amber-500 text-amber-500"
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-[#4E534F]">{rev.comment}</p>
                    <p className="mt-1.5 text-[11px] text-[#767B77]">
                      {formatDate(rev.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Pricing, Actions, Seller Card */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-[#E2DFD5] bg-white p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#E7F2EE] px-3 py-1 text-xs font-bold text-[#0D5C46]">
                {CONDITION_LABELS[listing.condition] || listing.condition}
              </span>
              {listing.isFeatured && (
                <span className="rounded-full bg-[#D95D24]/15 px-3 py-1 text-xs font-bold text-[#D95D24]">
                  Featured Ad
                </span>
              )}
              {listing.status === "sold" && (
                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
                  Sold Out
                </span>
              )}
              {listing.status === "pending" && (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                  Pending Moderation
                </span>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#171918]">
              {listing.title}
            </h1>

            <p className="mt-3 tabular-nums text-3xl font-extrabold text-[#0D5C46]">
              {formatPrice(listing.price)}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3 border-y border-[#EFECE4] py-4 text-xs text-[#4E534F]">
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-[#0D5C46]" />
                <span>{listing.categoryName || "General"}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#D95D24]" />
                <span>{listing.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-[#767B77]" />
                <span className="tabular-nums">{listing.views} views</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#767B77]" />
                <span>Posted {formatDate(listing.createdAt)}</span>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                disabled={!isAvailable || listing.sellerId === user?.id}
                onClick={handleBuyNow}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D95D24] py-3.5 text-sm font-bold text-white transition hover:bg-[#BC4D1B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                {listing.status === "sold"
                  ? "Already Sold"
                  : listing.sellerId === user?.id
                  ? "This is Your Listing"
                  : "Buy Now Securely"}
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => toggleWishlist(listing._id)}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition ${
                    isWishlisted
                      ? "border-red-200 bg-red-50 text-red-600"
                      : "border-[#E2DFD5] bg-white text-[#171918] hover:bg-[#F6F5F0]"
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`}
                  />
                  {isWishlisted ? "Saved" : "Save Item"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!isAuthenticated) {
                      router.push(`/login?redirect=/listings/${listing._id}`);
                      return;
                    }
                    if (listing.sellerId === user?.id) {
                      toast.info("This is your own listing.");
                      return;
                    }
                    setMsgModalOpen(true);
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#E2DFD5] bg-white py-2.5 text-xs font-semibold text-[#171918] transition hover:bg-[#F6F5F0]"
                >
                  <MessageSquare className="h-4 w-4 text-[#0D5C46]" />
                  Message Seller
                </button>
              </div>
            </div>
          </div>

          {/* Seller Information Card */}
          {listing.seller && (
            <div className="rounded-2xl border border-[#E2DFD5] bg-white p-6">
              <p className="text-xs font-bold tracking-wider text-[#5C615E] uppercase">
                Seller Information
              </p>

              <div className="mt-4 flex items-center gap-3.5">
                <img
                  src={
                    listing.seller.profileImage ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      listing.seller.businessName || listing.seller.name
                    )}&background=0D5C46&color=fff`
                  }
                  alt={listing.seller.businessName}
                  className="h-12 w-12 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="truncate text-base font-bold text-[#171918]">
                      {listing.seller.businessName}
                    </h3>
                    {listing.seller.verified && (
                      <ShieldCheck
                        className="h-4 w-4 shrink-0 text-[#0D5C46]"
                        aria-label="Verified Seller"
                      />
                    )}
                  </div>
                  <p className="text-xs text-[#5C615E]">
                    {listing.seller.location || listing.location}
                  </p>
                </div>
              </div>

              {listing.seller.businessDescription && (
                <p className="mt-3 text-xs leading-relaxed text-[#4E534F]">
                  {listing.seller.businessDescription}
                </p>
              )}

              <div className="mt-4 flex items-center justify-between rounded-xl bg-[#F6F5F0] px-4 py-3 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-[#171918]">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  <span className="tabular-nums">
                    {listing.seller.avgRating > 0
                      ? `${listing.seller.avgRating} / 5`
                      : "New Seller"}
                  </span>
                </div>
                <span className="text-[#5C615E] tabular-nums">
                  {listing.seller.reviewCount} verified review
                  {listing.seller.reviewCount === 1 ? "" : "s"}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Message Seller Modal */}
      {msgModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E2DFD5] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#171918]">
                Message {listing.seller?.businessName || "Seller"}
              </h3>
              <button
                type="button"
                onClick={() => setMsgModalOpen(false)}
                className="rounded-lg p-1 text-[#767B77] hover:bg-[#F6F5F0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#5C615E]">
              Regarding: {listing.title}
            </p>
            <form onSubmit={handleSendMessage} className="mt-4 space-y-3">
              <textarea
                rows={4}
                required
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                placeholder="Ask about item condition, battery health, or delivery options..."
                className="w-full rounded-xl border border-[#E2DFD5] bg-[#F6F5F0] p-3 text-sm text-[#171918] focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={sendingMsg || !msgText.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D5C46] py-2.5 text-sm font-semibold text-white transition hover:bg-[#094333] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {sendingMsg ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
