"use client";

import { CheckCircle2, Clock, Loader2, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAppAuth } from "@/components/auth/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { USER_NAV_ITEMS } from "@/components/dashboard/UserNav";
import { apiFetch } from "@/lib/api";

interface SellerApp {
  _id: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
}

function DashboardBecomeSellerInner() {
  const { user, refreshUser } = useAppAuth();
  const router = useRouter();
  const [app, setApp] = useState<SellerApp | null>(null);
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
      .then((res) => setApp(res.data))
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
      setApp(res.data);
      await refreshUser();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell
      title="Become a Seller"
      subtitle="Upgrade your buyer account to list and sell pre-owned products."
      roleLabel="Buyer"
      navItems={USER_NAV_ITEMS}
    >
      <div className="max-w-2xl rounded-2xl border border-[#E2DFD5] bg-white p-6 sm:p-8">
        {loading ? (
          <div className="h-40 animate-pulse rounded-xl bg-[#F6F5F0]" />
        ) : app?.status === "pending" ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
            <div className="flex items-center gap-2 font-bold text-amber-800">
              <Clock className="h-5 w-5" />
              Application Pending Review
            </div>
            <p className="mt-2 text-sm text-amber-900/80">
              Your application for <strong>{app.businessName}</strong> is being
              reviewed by an administrator.
            </p>
          </div>
        ) : app?.status === "approved" ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex items-center gap-2 font-bold text-emerald-800">
              <CheckCircle2 className="h-5 w-5" />
              Seller Application Approved!
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {app?.status === "rejected" && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
                <p className="flex items-center gap-1.5 font-bold">
                  <ShieldAlert className="h-4 w-4" />
                  Previous application rejected:{" "}
                  {app.rejectionReason || "Verification criteria not met"}
                </p>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
                Business / Store Name *
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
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
                className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D95D24] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#BC4D1B] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Application
            </button>
          </form>
        )}
      </div>
    </DashboardShell>
  );
}

export default function DashboardBecomeSellerPage() {
  return (
    <ProtectedRoute>
      <DashboardBecomeSellerInner />
    </ProtectedRoute>
  );
}
