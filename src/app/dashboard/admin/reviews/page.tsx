"use client";

import { Star, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ADMIN_NAV_ITEMS } from "@/components/dashboard/AdminNav";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";

interface AdminReviewRow {
  _id: string;
  rating: number;
  comment: string;
  reviewerName: string;
  reviewerEmail: string;
  sellerName: string;
  listingTitle: string;
  createdAt: string;
}

function AdminReviewsInner() {
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<AdminReviewRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; data: AdminReviewRow[] }>(
        "/api/reviews/admin/all",
        { auth: true }
      );
      setReviews(res.data || []);
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/reviews/admin/${deleteTarget._id}`, {
        method: "DELETE",
        auth: true,
      });
      toast.success("Review removed");
      setDeleteTarget(null);
      loadReviews();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardShell
      title="Manage Reviews"
      subtitle="Inspect buyer ratings and remove abusive or fraudulent reviews."
      roleLabel="Admin"
      navItems={ADMIN_NAV_ITEMS}
    >
      {loading ? (
        <DashboardSkeleton rows={4} />
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CDC9BC] bg-white p-12 text-center text-sm text-[#5C615E]">
          No platform reviews yet.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#E2DFD5] bg-white p-5"
            >
              <div className="max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                    {rev.rating}/5
                  </span>
                  <span className="text-sm font-bold text-[#171918]">
                    {rev.listingTitle}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#4E534F]">{rev.comment}</p>
                <p className="mt-2 text-xs text-[#767B77]">
                  By {rev.reviewerName} ({rev.reviewerEmail}) for{" "}
                  {rev.sellerName} • {formatDate(rev.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(rev)}
                className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Review?"
        description="Are you sure you want to permanently remove this review?"
        confirmLabel="Remove Review"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardShell>
  );
}

export default function AdminReviewsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminReviewsInner />
    </ProtectedRoute>
  );
}
