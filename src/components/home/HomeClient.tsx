"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  CreditCard,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAppAuth } from "@/components/auth/AuthContext";
import { ListingCard } from "@/components/marketplace/ListingCard";
import { ListingCardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import type { Category, Listing } from "@/types";

interface Testimonial {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewerName: string;
  reviewerImage?: string;
  reviewerLocation?: string;
  sellerName: string;
  listingTitle: string;
}

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create Your Account",
    desc: "Sign up in seconds as a Buyer or apply as a Verified Seller during registration.",
    icon: UserCheck,
  },
  {
    step: "02",
    title: "List or Browse Goods",
    desc: "Sellers post moderated listings with real photos; buyers filter by price, city, and condition.",
    icon: Search,
  },
  {
    step: "03",
    title: "Pay Securely Online",
    desc: "Complete checkout via Stripe with server-side verification and full transaction tracking.",
    icon: CreditCard,
  },
  {
    step: "04",
    title: "Deliver & Review",
    desc: "Confirm delivery in your dashboard, download a PDF receipt, and rate your seller.",
    icon: Star,
  },
];

const WHY_CHOOSE = [
  {
    title: "Verified Sellers",
    desc: "Every seller submits business details and NID/identity documentation for admin approval before listing.",
    icon: ShieldCheck,
  },
  {
    title: "Moderated Listings",
    desc: "Each product goes through admin quality review to keep spam, counterfeits, and misleading ads out.",
    icon: CheckCircle2,
  },
  {
    title: "Secure Payments",
    desc: "Server-verified Stripe checkout prevents price tampering, duplicate charges, and risky cash meetups.",
    icon: CreditCard,
  },
  {
    title: "Community Reviews",
    desc: "Only verified buyers with delivered orders can leave one review per order — zero fake ratings.",
    icon: Star,
  },
  {
    title: "AI Shopping Assistant",
    desc: "Bechedaw Assistant matches your budget and city against live active inventory without inventing prices.",
    icon: Bot,
  },
];

export function HomeClient() {
  const router = useRouter();
  const { user, toggleWishlist } = useAppAuth();

  const [heroSearch, setHeroSearch] = useState("");
  const [heroCity, setHeroCity] = useState("");
  const [featuredListings, setFeaturedListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: Listing[] }>(
      "/api/listings?limit=8&sort=newest"
    )
      .then((res) => setFeaturedListings(res.data || []))
      .catch(() => setFeaturedListings([]))
      .finally(() => setLoadingListings(false));

    apiFetch<{ success: boolean; data: Category[] }>("/api/categories")
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]))
      .finally(() => setLoadingCategories(false));

    apiFetch<{ success: boolean; data: Testimonial[] }>(
      "/api/reviews/testimonials"
    )
      .then((res) => setTestimonials(res.data || []))
      .catch(() => setTestimonials([]));
  }, []);

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroSearch.trim()) params.set("search", heroSearch.trim());
    if (heroCity.trim()) params.set("location", heroCity.trim());
    const qs = params.toString();
    router.push(qs ? `/listings?${qs}` : "/listings");
  };

  return (
    <div>
      {/* Hero Section — Marketplace Editorial Layout */}
      <section className="border-b border-[#E2DFD5] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#0D5C46]/20 bg-[#E7F2EE] px-3 py-1 text-xs font-semibold text-[#0D5C46]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Community Marketplace Across Bangladesh
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#171918] sm:text-5xl sm:leading-[1.1]">
              Buy & sell pre-owned goods with real{" "}
              <span className="text-[#0D5C46]">community trust.</span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#4E534F] sm:text-lg">
              Skip unverified social-media groups. Discover inspected electronics,
              furniture, bikes, books, and appliances from admin-approved sellers
              with protected online checkout.
            </p>

            {/* Quick Marketplace Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-7 flex flex-col gap-2.5 rounded-xl border border-[#E2DFD5] bg-[#F6F5F0] p-2 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#767B77]" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="What are you looking for? (e.g. iPhone, Desk, Bike)"
                  className="h-11 w-full rounded-lg bg-white pr-3 pl-9 text-sm text-[#171918] placeholder:text-[#767B77] focus:outline-none"
                />
              </div>

              <div className="relative sm:w-44">
                <MapPin className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#D95D24]" />
                <select
                  value={heroCity}
                  onChange={(e) => setHeroCity(e.target.value)}
                  aria-label="Filter by city"
                  className="h-11 w-full rounded-lg bg-white pr-3 pl-9 text-sm text-[#171918] focus:outline-none"
                >
                  <option value="">All Cities</option>
                  <option value="Dhaka">Dhaka</option>
                  <option value="Chattogram">Chattogram</option>
                  <option value="Sylhet">Sylhet</option>
                  <option value="Rajshahi">Rajshahi</option>
                  <option value="Khulna">Khulna</option>
                </select>
              </div>

              <button
                type="submit"
                className="h-11 rounded-lg bg-[#0D5C46] px-5 text-sm font-semibold text-white transition hover:bg-[#094333]"
              >
                Search
              </button>
            </form>

            {/* Primary & Secondary CTAs */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/become-seller"
                className="inline-flex items-center gap-2 rounded-lg bg-[#D95D24] px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#BC4D1B]"
              >
                <Store className="h-4 w-4" />
                Start Selling
              </Link>
              <Link
                href="/listings"
                className="inline-flex items-center gap-2 rounded-lg border border-[#CDC9BC] bg-white px-5 py-3 text-sm font-bold text-[#171918] transition hover:bg-[#F6F5F0]"
              >
                Explore Listings
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>

          {/* Right Visual — Real Photographic Marketplace Collage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="grid grid-cols-2 gap-3.5 lg:col-span-5"
          >
            <div className="space-y-3.5">
              <div className="overflow-hidden rounded-xl border border-[#E2DFD5] bg-[#EFEDE6]">
                <img
                  src="https://images.unsplash.com/photo-1611186871348-b1ce96e52c9?auto=format&fit=crop&w=700&q=80"
                  alt="Pre-owned laptops and tech"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="bg-white px-3 py-2.5">
                  <p className="text-xs font-bold text-[#171918]">
                    Inspected Laptops & Tech
                  </p>
                  <p className="text-[11px] text-[#5C615E]">
                    Verified seller listings
                  </p>
                </div>
              </div>
              <div className="overflow-hidden rounded-xl border border-[#E2DFD5] bg-[#0D5C46] p-4 text-white">
                <p className="text-xs font-semibold text-emerald-200 uppercase">
                  Escrow-Style Safety
                </p>
                <p className="mt-1 text-base font-bold leading-snug">
                  Admin-moderated ads & Stripe-verified checkout.
                </p>
              </div>
            </div>

            <div className="space-y-3.5 pt-6">
              <div className="overflow-hidden rounded-xl border border-[#E2DFD5] bg-[#F6F5F0] p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0D5C46]">
                  <Sparkles className="h-4 w-4 text-[#D95D24]" />
                  AI Shopping Helper
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4E534F]">
                  Ask Bechedaw Assistant for items by budget and city in plain
                  language.
                </p>
              </div>
              <div className="overflow-hidden rounded-xl border border-[#E2DFD5] bg-[#EFEDE6]">
                <img
                  src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=700&q=80"
                  alt="Pre-owned home furniture"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="bg-white px-3 py-2.5">
                  <p className="text-xs font-bold text-[#171918]">
                    Furniture & Home Goods
                  </p>
                  <p className="text-[11px] text-[#5C615E]">
                    Local pickup or delivery
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 1: Popular Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#171918]">
              Popular Categories
            </h2>
            <p className="mt-1 text-sm text-[#5C615E]">
              Jump straight into verified pre-owned categories.
            </p>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D5C46] hover:underline"
          >
            All Categories
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loadingCategories ? (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-40 animate-pulse rounded-xl border border-[#E2DFD5] bg-white"
              />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-[#CDC9BC] bg-white p-8 text-center text-sm text-[#5C615E]">
            Categories will appear here once configured by the marketplace admin.
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat._id}
                href={`/categories/${cat._id}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E2DFD5] bg-white transition hover:-translate-y-0.5 hover:border-[#0D5C46]/50 hover:shadow-sm"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#EFEDE6]">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-3">
                  <h3 className="text-sm font-bold text-[#171918] group-hover:text-[#0D5C46]">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#5C615E] tabular-nums">
                    {cat.listingCount ?? 0} active ads
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured & Fresh Listings */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#171918]">
              Featured & Recent Listings
            </h2>
            <p className="mt-1 text-sm text-[#5C615E]">
              Every listing is reviewed by our moderation team before going live.
            </p>
          </div>
          <Link
            href="/listings"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DFD5] bg-white px-4 py-2 text-sm font-semibold text-[#171918] transition hover:bg-[#EFEDE6]"
          >
            Browse All
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loadingListings ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : featuredListings.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-[#CDC9BC] bg-white p-12 text-center">
            <p className="text-base font-bold text-[#171918]">
              No approved listings yet
            </p>
            <p className="mt-1 text-sm text-[#5C615E]">
              Be the first verified seller to publish an item on Bechedaw.com.
            </p>
            <Link
              href="/become-seller"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0D5C46] px-4 py-2 text-sm font-semibold text-white"
            >
              Become a Seller
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredListings.map((listing) => (
              <ListingCard
                key={listing._id}
                listing={listing}
                isWishlisted={user?.wishlist?.includes(listing._id)}
                onToggleWishlist={toggleWishlist}
              />
            ))}
          </div>
        )}
      </section>

      {/* How Bechedaw.com Works */}
      <section className="border-y border-[#E2DFD5] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#171918]">
              How Bechedaw.com Works
            </h2>
            <p className="mt-1.5 text-sm text-[#5C615E]">
              Four simple, accountable steps from listing to verified delivery.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: idx * 0.06 }}
                  className="flex flex-col rounded-xl border border-[#E2DFD5] bg-[#F6F5F0] p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0D5C46] text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="tabular-nums text-2xl font-extrabold text-[#CDC9BC]">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#171918]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4E534F]">
                    {item.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 2: Why Choose Bechedaw.com? */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#171918]">
            Why Choose Bechedaw.com?
          </h2>
          <p className="mt-1.5 text-sm text-[#5C615E]">
            Built specifically to replace chaotic social-media buy-and-sell groups.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {WHY_CHOOSE.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <div
                key={benefit.title}
                className="flex flex-col rounded-xl border border-[#E2DFD5] bg-white p-5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E7F2EE] text-[#0D5C46]">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-[#171918]">
                  {benefit.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5C615E]">
                  {benefit.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Customer Testimonials (Dynamic from Backend) */}
      {testimonials.length > 0 && (
        <section className="border-t border-[#E2DFD5] bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#171918]">
              Verified Buyer Feedback
            </h2>
            <p className="mt-1 text-sm text-[#5C615E]">
              Real reviews submitted after completed, delivered marketplace orders.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
              {testimonials.slice(0, 3).map((t) => (
                <div
                  key={t._id}
                  className="flex flex-col justify-between rounded-xl border border-[#E2DFD5] bg-[#F6F5F0] p-5"
                >
                  <div>
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="h-4 w-4 fill-amber-500 text-amber-500"
                        />
                      ))}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#171918]">
                      &ldquo;{t.comment}&rdquo;
                    </p>
                  </div>
                  <div className="mt-5 border-t border-[#E2DFD5] pt-3.5">
                    <p className="text-xs font-bold text-[#171918]">
                      {t.reviewerName}
                    </p>
                    <p className="text-[11px] text-[#5C615E]">
                      Bought {t.listingTitle} from {t.sellerName}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Bottom Seller CTA */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0D5C46] p-8 text-white sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-xl">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Have pre-owned tech, furniture, or gear sitting idle?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-emerald-100">
              Apply for a verified seller account in minutes and reach buyers
              across Dhaka, Chattogram, Sylhet, and beyond.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/become-seller"
              className="rounded-lg bg-[#D95D24] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#BC4D1B]"
            >
              Start Selling Today
            </Link>
            <Link
              href="/listings"
              className="rounded-lg border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
            >
              Explore Marketplace
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
