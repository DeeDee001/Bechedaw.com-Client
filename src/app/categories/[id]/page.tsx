"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAppAuth } from "@/components/auth/AuthContext";
import { ListingCard } from "@/components/marketplace/ListingCard";
import { ListingCardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import type { Category, Listing } from "@/types";

export default function CategoryDetailPage() {
  const params = useParams();
  const id = String(params?.id || "");
  const { user, toggleWishlist } = useAppAuth();

  const [category, setCategory] = useState<Category | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      apiFetch<{ success: boolean; data: Category }>(`/api/categories/${id}`),
      apiFetch<{ success: boolean; data: Listing[] }>(
        `/api/listings?categoryId=${id}&limit=24`
      ),
    ])
      .then(([catRes, listRes]) => {
        setCategory(catRes.data);
        setListings(listRes.data || []);
      })
      .catch(() => {
        setCategory(null);
        setListings([]);
      })
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/categories"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4E534F] hover:text-[#0D5C46]"
      >
        <ArrowLeft className="h-4 w-4" />
        All Categories
      </Link>

      {category && (
        <div className="mt-4 overflow-hidden rounded-2xl border border-[#E2DFD5] bg-white p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div>
            <h1 className="text-2xl font-extrabold text-[#171918] sm:text-3xl">
              {category.name}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#5C615E]">
              {category.description}
            </p>
          </div>
          <Link
            href={`/listings?category=${category._id}`}
            className="mt-4 inline-block shrink-0 rounded-lg bg-[#0D5C46] px-4 py-2 text-xs font-semibold text-white sm:mt-0"
          >
            Advanced Filters
          </Link>
        </div>
      )}

      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <ListingCardSkeleton key={i} />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-[#CDC9BC] bg-white p-12 text-center">
          <p className="text-base font-bold text-[#171918]">
            No active listings in this category yet
          </p>
          <p className="mt-1 text-sm text-[#5C615E]">
            Check back soon or browse all marketplace items.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((item) => (
            <ListingCard
              key={item._id}
              listing={item}
              isWishlisted={user?.wishlist?.includes(item._id)}
              onToggleWishlist={toggleWishlist}
            />
          ))}
        </div>
      )}
    </div>
  );
}
