"use client";

import { ArrowRight, Layers } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/types";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: Category[] }>("/api/categories")
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2DFD5] pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#0D5C46] uppercase">
            <Layers className="h-3.5 w-3.5" />
            Marketplace Directory
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#171918]">
            Browse by Category
          </h1>
          <p className="mt-1 text-sm text-[#5C615E]">
            Explore moderated pre-owned goods organized by category.
          </p>
        </div>
        <Link
          href="/listings"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DFD5] bg-white px-4 py-2 text-sm font-semibold text-[#171918] hover:bg-[#EFEDE6]"
        >
          View All Listings
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-xl border border-[#E2DFD5] bg-white"
            />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-[#CDC9BC] bg-white p-12 text-center text-sm text-[#5C615E]">
          No categories available right now.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              href={`/categories/${cat._id}`}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E2DFD5] bg-white transition hover:-translate-y-0.5 hover:border-[#0D5C46]/50 hover:shadow-md"
            >
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#EFEDE6]">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-[#171918] group-hover:text-[#0D5C46]">
                    {cat.name}
                  </h2>
                  <span className="rounded-full bg-[#E7F2EE] px-2.5 py-0.5 text-xs font-bold text-[#0D5C46] tabular-nums">
                    {cat.listingCount ?? 0} ads
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-[#5C615E]">
                  {cat.description}
                </p>
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-bold text-[#D95D24]">
                  Explore {cat.name}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
