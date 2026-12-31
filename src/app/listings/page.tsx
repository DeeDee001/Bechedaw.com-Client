"use client";

import {
  ChevronLeft,
  ChevronRight,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import { useAppAuth } from "@/components/auth/AuthContext";
import { ListingCard } from "@/components/marketplace/ListingCard";
import { ListingCardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import type { Category, Listing } from "@/types";

function BrowseListingsInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, toggleWishlist } = useAppAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [condition, setCondition] = useState(searchParams.get("condition") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "all");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 8,
    totalPages: 1,
  });

  // Sync URL params if user navigates from navbar search
  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setCategory(searchParams.get("category") || "all");
    setMinPrice(searchParams.get("minPrice") || "");
    setMaxPrice(searchParams.get("maxPrice") || "");
    setCondition(searchParams.get("condition") || "");
    setLocation(searchParams.get("location") || "all");
    setSort(searchParams.get("sort") || "newest");
    setPage(Number(searchParams.get("page")) || 1);
  }, [searchParams]);

  useEffect(() => {
    apiFetch<{ success: boolean; data: Category[] }>("/api/categories")
      .then((res) => setCategories(res.data || []))
      .catch(() => {});

    apiFetch<{ success: boolean; data: string[] }>("/api/listings/locations")
      .then((res) => setLocations(res.data || []))
      .catch(() => {});
  }, []);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (category && category !== "all") qs.set("category", category);
      if (minPrice.trim()) qs.set("minPrice", minPrice.trim());
      if (maxPrice.trim()) qs.set("maxPrice", maxPrice.trim());
      if (condition) qs.set("condition", condition);
      if (location && location !== "all") qs.set("location", location);
      if (sort) qs.set("sort", sort);
      qs.set("page", String(page));
      qs.set("limit", "8");

      const res = await apiFetch<{
        success: boolean;
        data: Listing[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      }>(`/api/listings?${qs.toString()}`);

      setListings(res.data || []);
      setPagination(
        res.pagination || { total: 0, page: 1, limit: 8, totalPages: 1 }
      );
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, minPrice, maxPrice, condition, location, sort, page]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const applyFiltersToUrl = (overrides?: Record<string, string | number>) => {
    const next = {
      search,
      category,
      minPrice,
      maxPrice,
      condition,
      location,
      sort,
      page: 1,
      ...overrides,
    };
    const qs = new URLSearchParams();
    if (String(next.search).trim()) qs.set("search", String(next.search).trim());
    if (next.category && next.category !== "all") qs.set("category", String(next.category));
    if (String(next.minPrice).trim()) qs.set("minPrice", String(next.minPrice).trim());
    if (String(next.maxPrice).trim()) qs.set("maxPrice", String(next.maxPrice).trim());
    if (next.condition) qs.set("condition", String(next.condition));
    if (next.location && next.location !== "all") qs.set("location", String(next.location));
    if (next.sort && next.sort !== "newest") qs.set("sort", String(next.sort));
    if (Number(next.page) > 1) qs.set("page", String(next.page));

    const query = qs.toString();
    router.push(query ? `/listings?${query}` : "/listings");
  };

  const handleReset = () => {
    setSearch("");
    setCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setCondition("");
    setLocation("all");
    setSort("newest");
    setPage(1);
    router.push("/listings");
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    applyFiltersToUrl({ page: 1 });
  };

  const filterSidebarContent = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold text-[#171918]">
          <SlidersHorizontal className="h-4 w-4 text-[#0D5C46]" />
          Filter Listings
        </h2>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#D95D24] hover:underline"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Category */}
      <div>
        <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
          Category
        </label>
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            applyFiltersToUrl({ category: e.target.value, page: 1 });
          }}
          className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm text-[#171918] focus:border-[#0D5C46] focus:bg-white focus:outline-none"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
          Price Range (BDT)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min ৳"
            className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm tabular-nums focus:border-[#0D5C46] focus:bg-white focus:outline-none"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max ৳"
            className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm tabular-nums focus:border-[#0D5C46] focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => applyFiltersToUrl({ page: 1 })}
          className="mt-2 w-full rounded-lg border border-[#0D5C46] py-1.5 text-xs font-semibold text-[#0D5C46] transition hover:bg-[#E7F2EE]"
        >
          Apply Price Filter
        </button>
      </div>

      {/* Condition */}
      <div>
        <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
          Condition
        </label>
        <select
          value={condition}
          onChange={(e) => {
            setCondition(e.target.value);
            applyFiltersToUrl({ condition: e.target.value, page: 1 });
          }}
          className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm text-[#171918] focus:border-[#0D5C46] focus:bg-white focus:outline-none"
        >
          <option value="">Any Condition</option>
          <option value="new">Brand New</option>
          <option value="like-new">Like New</option>
          <option value="used">Used</option>
          <option value="refurbished">Refurbished</option>
        </select>
      </div>

      {/* Location */}
      <div>
        <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
          Location
        </label>
        <select
          value={location}
          onChange={(e) => {
            setLocation(e.target.value);
            applyFiltersToUrl({ location: e.target.value, page: 1 });
          }}
          className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm text-[#171918] focus:border-[#0D5C46] focus:bg-white focus:outline-none"
        >
          <option value="all">All Locations</option>
          {Array.from(
            new Set([
              "Dhaka",
              "Chattogram",
              "Sylhet",
              "Rajshahi",
              "Khulna",
              ...locations,
            ])
          ).map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header + Search + Sort Bar */}
      <div className="rounded-xl border border-[#E2DFD5] bg-white p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#171918]">
              Browse Marketplace Listings
            </h1>
            <p className="mt-0.5 text-sm text-[#5C615E] tabular-nums">
              {loading
                ? "Searching marketplace..."
                : `${pagination.total} verified listing${
                    pagination.total === 1 ? "" : "s"
                  } found`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#767B77]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search title or description..."
                  className="h-10 w-56 rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] pr-3 pl-9 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none sm:w-64"
                />
              </div>
              <button
                type="submit"
                className="h-10 rounded-lg bg-[#0D5C46] px-4 text-sm font-semibold text-white transition hover:bg-[#094333]"
              >
                Go
              </button>
            </form>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                applyFiltersToUrl({ sort: e.target.value, page: 1 });
              }}
              aria-label="Sort listings"
              className="h-10 rounded-lg border border-[#E2DFD5] bg-white px-3 text-sm font-medium text-[#171918] focus:border-[#0D5C46] focus:outline-none"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="popular">Popularity (Most Viewed)</option>
            </select>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E2DFD5] bg-white px-3.5 text-sm font-semibold text-[#171918] lg:hidden"
            >
              <Filter className="h-4 w-4" />
              Filters
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-22 rounded-xl border border-[#E2DFD5] bg-white p-5">
            {filterSidebarContent}
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <ListingCardSkeleton key={i} />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#CDC9BC] bg-white p-12 text-center">
              <p className="text-base font-bold text-[#171918]">
                No listings match your filters
              </p>
              <p className="mt-1 text-sm text-[#5C615E]">
                Try broadening your price range, clearing the city filter, or
                searching another keyword.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-4 rounded-lg bg-[#0D5C46] px-4 py-2 text-sm font-semibold text-white"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {listings.map((item) => (
                  <ListingCard
                    key={item._id}
                    listing={item}
                    isWishlisted={user?.wishlist?.includes(item._id)}
                    onToggleWishlist={toggleWishlist}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-between rounded-xl border border-[#E2DFD5] bg-white px-4 py-3">
                  <p className="text-xs font-medium text-[#5C615E] tabular-nums">
                    Page {pagination.page} of {pagination.totalPages} (
                    {pagination.total} items)
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={pagination.page <= 1}
                      onClick={() =>
                        applyFiltersToUrl({ page: pagination.page - 1 })
                      }
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E2DFD5] px-2.5 text-xs font-semibold text-[#171918] transition hover:bg-[#F6F5F0] disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Prev
                    </button>

                    {Array.from({ length: pagination.totalPages }).map(
                      (_, idx) => {
                        const pageNumber = idx + 1;
                        return (
                          <button
                            key={pageNumber}
                            type="button"
                            onClick={() =>
                              applyFiltersToUrl({ page: pageNumber })
                            }
                            className={`h-8 w-8 rounded-lg text-xs font-bold tabular-nums transition ${
                              pageNumber === pagination.page
                                ? "bg-[#0D5C46] text-white"
                                : "border border-[#E2DFD5] bg-white text-[#171918] hover:bg-[#F6F5F0]"
                            }`}
                          >
                            {pageNumber}
                          </button>
                        );
                      }
                    )}

                    <button
                      type="button"
                      disabled={pagination.page >= pagination.totalPages}
                      onClick={() =>
                        applyFiltersToUrl({ page: pagination.page + 1 })
                      }
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E2DFD5] px-2.5 text-xs font-semibold text-[#171918] transition hover:bg-[#F6F5F0] disabled:opacity-40"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 lg:hidden">
          <div className="h-full w-80 max-w-full overflow-y-auto bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E2DFD5] pb-3">
              <span className="text-sm font-bold text-[#171918]">
                Marketplace Filters
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg p-1 text-[#5C615E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterSidebarContent}
          </div>
        </div>
      )}
    </div>
  );
}

export default function BrowseListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        </div>
      }
    >
      <BrowseListingsInner />
    </Suspense>
  );
}
