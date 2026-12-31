"use client";

import { Clock, ShieldAlert } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useAppAuth } from "@/components/auth/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

function ApprovedSellerCheck({ children }: { children: ReactNode }) {
  const { user } = useAppAuth();

  if (!user) return null;

  if (user.sellerStatus !== "approved") {
    const isRejected = user.sellerStatus === "rejected";
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <div className="rounded-2xl border border-[#E2DFD5] bg-white p-8 text-center">
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
              isRejected
                ? "bg-red-50 text-red-600"
                : "bg-amber-50 text-amber-600"
            }`}
          >
            {isRejected ? (
              <ShieldAlert className="h-7 w-7" />
            ) : (
              <Clock className="h-7 w-7" />
            )}
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-[#171918]">
            {isRejected
              ? "Seller Application Rejected"
              : "Seller Verification Pending"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5C615E]">
            {isRejected
              ? "Your seller account was not approved by our moderation team. You can still browse and purchase items as a buyer or update your application."
              : "Your seller account is currently awaiting admin approval. Once verified, you will unlock full access to listing creation, inventory management, and sales analytics."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/listings"
              className="rounded-lg bg-[#0D5C46] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Browse Marketplace
            </Link>
            <Link
              href="/dashboard/user/orders"
              className="rounded-lg border border-[#E2DFD5] bg-white px-5 py-2.5 text-sm font-semibold text-[#171918]"
            >
              My Buyer Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export function SellerGate({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={["seller"]}>
      <ApprovedSellerCheck>{children}</ApprovedSellerCheck>
    </ProtectedRoute>
  );
}
