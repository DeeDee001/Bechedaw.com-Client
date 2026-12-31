import { CheckCircle2, CreditCard, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "Verified Seller Onboarding",
    desc: "Every seller account goes through identity and business review before publishing a single item.",
  },
  {
    icon: CheckCircle2,
    title: "Listing Moderation",
    desc: "Our moderation team reviews new product submissions to prevent misleading pricing and spam.",
  },
  {
    icon: CreditCard,
    title: "Protected Online Checkout",
    desc: "Server-verified Stripe transactions keep buyer funds accountable and eliminate risky manual transfers.",
  },
  {
    icon: Users,
    title: "Real Buyer Reviews",
    desc: "Only buyers with confirmed, delivered orders can submit a rating, building genuine seller trust.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-[#E2DFD5] bg-white p-8 sm:p-12">
        <span className="inline-block rounded-full bg-[#E7F2EE] px-3 py-1 text-xs font-bold text-[#0D5C46] uppercase">
          About Bechedaw.com
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#171918] sm:text-4xl">
          Making pre-owned commerce safe, structured, and local.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#4E534F]">
          Bechedaw.com was built to solve the everyday frustrations of buying and
          selling second-hand goods in unverified social media groups—missing
          prices, unverified sellers, unsearchable chat threads, and zero
          payment accountability.
        </p>
        <p className="mt-3 text-base leading-relaxed text-[#4E534F]">
          By combining admin-reviewed seller verification, moderated product
          listings, structured search filters, Stripe checkout verification, and
          our Gemini-powered Bechedaw Assistant, we help communities give quality
          items a reliable second life.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-[#E2DFD5] bg-[#F6F5F0] p-5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0D5C46] text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-3.5 text-base font-bold text-[#171918]">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4E534F]">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-[#E2DFD5] pt-8">
          <Link
            href="/listings"
            className="rounded-lg bg-[#0D5C46] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#094333]"
          >
            Browse Marketplace
          </Link>
          <Link
            href="/become-seller"
            className="rounded-lg border border-[#E2DFD5] bg-white px-5 py-2.5 text-sm font-semibold text-[#171918] transition hover:bg-[#F6F5F0]"
          >
            Become a Verified Seller
          </Link>
        </div>
      </div>
    </div>
  );
}
