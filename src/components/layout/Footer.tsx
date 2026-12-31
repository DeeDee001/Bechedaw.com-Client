"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("Subscribed to Bechedaw.com weekly marketplace picks!");
    setEmail("");
  };

  return (
    <footer className="border-t border-[#E2DFD5] bg-[#141715] text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & description */}
          <div className="space-y-4">
            <BrandLogo dark />
            <p className="text-sm leading-relaxed text-neutral-400">
              A trusted community buy-and-sell marketplace for pre-owned electronics,
              furniture, vehicles, and everyday essentials across Bangladesh.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {/* Official new X logo (not old Twitter bird) */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Bechedaw.com on X"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-700 bg-neutral-800/70 text-neutral-200 transition hover:border-[#0D5C46] hover:bg-[#0D5C46] hover:text-white"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>

              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Bechedaw.com on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-700 bg-neutral-800/70 text-neutral-200 transition hover:border-[#0D5C46] hover:bg-[#0D5C46] hover:text-white"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.5v3h2.8v8h3.2z" />
                </svg>
              </a>

              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Bechedaw.com on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-700 bg-neutral-800/70 text-neutral-200 transition hover:border-[#0D5C46] hover:bg-[#0D5C46] hover:text-white"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.21 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-white uppercase">
              Marketplace
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/listings" className="text-neutral-400 transition hover:text-white">
                  Browse All Listings
                </Link>
              </li>
              <li>
                <Link href="/categories" className="text-neutral-400 transition hover:text-white">
                  Popular Categories
                </Link>
              </li>
              <li>
                <Link href="/become-seller" className="text-neutral-400 transition hover:text-white">
                  Start Selling
                </Link>
              </li>
              <li>
                <Link href="/register" className="text-neutral-400 transition hover:text-white">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Contact */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-white uppercase">
              Company & Support
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="text-neutral-400 transition hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-neutral-400 transition hover:text-white">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-neutral-400 transition hover:text-white">
                  Terms & Safety Policy
                </Link>
              </li>
            </ul>
            <div className="mt-5 space-y-2 text-xs text-neutral-400">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#D95D24]" />
                Road 11, Banani, Dhaka 1213
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#D95D24]" />
                support@bechedaw.com
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#D95D24]" />
                +880 1700-000100
              </p>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-white uppercase">
              Weekly Deals Digest
            </h3>
            <p className="mt-4 text-sm text-neutral-400">
              Get verified price drops and curated second-hand finds every Friday.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 space-y-2.5">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-10 w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#0D5C46] focus:outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-[#D95D24] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#BC4D1B]"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-neutral-800 pt-6 text-xs text-neutral-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Bechedaw.com. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/about" className="hover:text-neutral-300">
              About
            </Link>
            <Link href="/terms" className="hover:text-neutral-300">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-neutral-300">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
