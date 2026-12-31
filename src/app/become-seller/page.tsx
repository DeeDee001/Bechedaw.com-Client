"use client";

import { CheckCircle2, Clock, Loader2, ShieldAlert, Store } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAppAuth } from "@/components/auth/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { apiFetch } from "@/lib/api";

interface SellerApp {
  _id: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
}

function BecomeSellerInner() {
  const { user, refreshUser } = useAppAuth();
  const router = useRouter();

  const [existing, setExisting] = useState<SellerApp | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [nidOrDocument, setNidOrDocument] = useState("");

  useEffect(() => {
    if (user?.role === "seller" && user?.sellerStatus === "approved") {
      router.replace("/dashboard/seller");
      return;
    }

    apiFetch<{ success: boolean; data: SellerApp | null }>(
      "/api/seller-applications/me",
      { auth: true }
    )
      .then((res) => setExisting(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{
        success: boolean;
        message: string;
        data: SellerApp;
      }>("/api/seller-applications", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
          nidOrDocument: nidOrDocument.trim(),
        }),
      });
      toast.success(res.message);
      setExisting(res.data);
      await refreshUser();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit application"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="h-72 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="rounded-2xl border border-[#E2DFD5] bg-white p-7 sm:p-9">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E7F2EE] text-[#0D5C46]">
            <Store className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#171918]">
              Become a Verified Seller
            </h1>
            <p className="text-sm text-[#5C615E]">
              Apply to list pre-owned products on Bechedaw.com.
            </p>
          </div>
        </div>

        {user?.role === "admin" && (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            You are signed in as an Administrator. Admins manage the platform
            rather than selling items.
          </div>
        )}

        {existing?.status === "pending" && (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-6">
            <div className="flex items-center gap-2.5 text-amber-800">
              <Clock className="h-5 w-5" />
              <h2 className="text-base font-bold">
                Application Under Admin Review
              </h2>
            </div>
            <p className="mt-2 text-sm text-amber-900/80">
              Your application for <strong>{existing.businessName}</strong> is
              currently pending approval. You will receive a notification as
              soon as an admin reviews it.
            </p>
          </div>
        )}

        {existing?.status === "approved" && (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-6">
            <div className="flex items-center gap-2.5 text-emerald-800">
              <CheckCircle2 className="h-5 w-5" />
              <h2 className="text-base font-bold">Seller Account Approved!</h2>
            </div>
            <p className="mt-2 text-sm text-emerald-900/80">
              You can now create and manage listings in your Seller Dashboard.
            </p>
            <Link
              href="/dashboard/seller"
              className="mt-4 inline-block rounded-lg bg-[#0D5C46] px-4 py-2 text-sm font-semibold text-white"
            >
              Go to Seller Dashboard
            </Link>
          </div>
        )}

        {existing?.status === "rejected" && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5">
            <div className="flex items-center gap-2 text-red-700">
              <ShieldAlert className="h-5 w-5" />
              <h2 className="text-sm font-bold">
                Previous Application Not Approved
              </h2>
            </div>
            <p className="mt-1.5 text-xs text-red-700">
              Reason: {existing.rejectionReason || "Did not meet verification criteria."}
            </p>
            <p className="mt-1 text-xs text-red-600">
              You can update your details and submit a new application below.
            </p>
          </div>
        )}

        {user?.role !== "admin" &&
          existing?.status !== "pending" &&
          existing?.status !== "approved" && (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
                  Business / Store Name *
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Banani Verified Gadgets"
                  className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
                  Business Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  placeholder="Describe the categories of pre-owned goods you sell and how you verify condition..."
                  className="w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] p-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
                  NID Number or Verification Document URL *
                </label>
                <input
                  type="text"
                  required
                  value={nidOrDocument}
                  onChange={(e) => setNidOrDocument(e.target.value)}
                  placeholder="e.g. NID 1998261044219 or document link"
                  className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#D95D24] text-sm font-bold text-white transition hover:bg-[#BC4D1B] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? "Submitting Application..." : "Submit Seller Application"}
              </button>
            </form>
          )}
      </div>
    </div>
  );
}

export default function BecomeSellerPage() {
  return (
    <ProtectedRoute>
      <BecomeSellerInner />
    </ProtectedRoute>
  );
}
