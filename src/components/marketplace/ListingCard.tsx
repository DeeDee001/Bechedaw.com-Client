"use client";

import { Heart, MapPin, ShieldCheck, Tag } from "lucide-react";
import Link from "next/link";
import { CONDITION_LABELS, formatPrice } from "@/lib/utils";
import type { Listing } from "@/types";

interface ListingCardProps {
  listing: Listing;
  isWishlisted?: boolean;
  onToggleWishlist?: (listingId: string) => void;
}

const CONDITION_STYLES: Record<string, string> = {
  new: "bg-emerald-50 text-emerald-800 border-emerald-200",
  "like-new": "bg-teal-50 text-teal-800 border-teal-200",
  used: "bg-amber-50 text-amber-800 border-amber-200",
  refurbished: "bg-sky-50 text-sky-800 border-sky-200",
};

export function ListingCard({
  listing,
  isWishlisted = false,
  onToggleWishlist,
}: ListingCardProps) {
  const mainImage =
    listing.images?.[0] ||
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E2DFD5] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D5C46]/40 hover:shadow-md">
      {/* Equal 4:3 image container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFEDE6]">
        <Link href={`/listings/${listing._id}`} className="block h-full w-full">
          <img
            src={mainImage}
            alt={listing.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        </Link>

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          {listing.isFeatured ? (
            <span className="rounded-md bg-[#D95D24] px-2.5 py-1 text-[11px] font-bold tracking-wide text-white uppercase shadow-xs">
              Featured
            </span>
          ) : (
            <span />
          )}

          {onToggleWishlist && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleWishlist(listing._id);
              }}
              aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
              className={`pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full border transition ${
                isWishlisted
                  ? "border-red-200 bg-red-50 text-red-600"
                  : "border-white/70 bg-white/90 text-[#4E534F] hover:text-red-600"
              }`}
            >
              <Heart
                className={`h-4 w-4 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`}
              />
            </button>
          )}
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="tabular-nums text-lg font-extrabold tracking-tight text-[#0D5C46]">
            {formatPrice(listing.price)}
          </span>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
              CONDITION_STYLES[listing.condition] || CONDITION_STYLES.used
            }`}
          >
            {CONDITION_LABELS[listing.condition] || listing.condition}
          </span>
        </div>

        <Link
          href={`/listings/${listing._id}`}
          className="line-clamp-1 text-[15px] font-bold text-[#171918] transition-colors group-hover:text-[#0D5C46]"
        >
          {listing.title}
        </Link>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5C615E]">
          {listing.description}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5C615E]">
          <span className="inline-flex items-center gap-1">
            <Tag className="h-3.5 w-3.5 text-[#0D5C46]" />
            {listing.categoryName || "General"}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-[#D95D24]" />
            {listing.location}
          </span>
        </div>

        {/* Footer pinned to bottom for uniform height */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#F0EDE4] pt-3.5 mt-4">
          <span className="inline-flex items-center gap-1 truncate text-[11px] font-medium text-[#4E534F]">
            {listing.sellerVerified && (
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0D5C46]" />
            )}
            <span className="truncate">{listing.sellerName || "Verified Seller"}</span>
          </span>

          <Link
            href={`/listings/${listing._id}`}
            className="shrink-0 rounded-lg border border-[#0D5C46] bg-[#0D5C46] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#094333]"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
