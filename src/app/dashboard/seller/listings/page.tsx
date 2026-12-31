"use client";

import { Edit, Eye, PlusCircle, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { SellerGate } from "@/components/dashboard/SellerGate";
import { SELLER_NAV_ITEMS } from "@/components/dashboard/SellerNav";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/utils";
import type { Listing } from "@/types";

function SellerListingsInner() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; data: Listing[] }>(
        "/api/listings/seller/mine",
        { auth: true }
      );
      setListings(res.data || []);
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/listings/${deleteTarget._id}`, {
        method: "DELETE",
        auth: true,
      });
      toast.success("Listing removed");
      setDeleteTarget(null);
      loadListings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardShell
      title="My Listings"
      subtitle="Manage your active, pending moderation, and sold listings."
      roleLabel="Verified Seller"
      navItems={SELLER_NAV_ITEMS}
    >
      <div className="mb-4 flex justify-end">
        <Link
          href="/dashboard/seller/listings/create"
          className="inline-flex items-center gap-2 rounded-lg bg-[#D95D24] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#BC4D1B]"
        >
          <PlusCircle className="h-4 w-4" />
          Create New Listing
        </Link>
      </div>

      {loading ? (
        <DashboardSkeleton rows={4} />
      ) : listings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CDC9BC] bg-white p-12 text-center">
          <p className="text-base font-bold text-[#171918]">
            You haven&apos;t posted any listings yet
          </p>
          <Link
            href="/dashboard/seller/listings/create"
            className="mt-4 inline-block rounded-lg bg-[#0D5C46] px-4 py-2 text-sm font-semibold text-white"
          >
            Post Your First Item
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E2DFD5] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-[#E2DFD5] bg-[#F6F5F0] text-xs font-bold text-[#4E534F] uppercase">
                <tr>
                  <th className="px-4 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Views</th>
                  <th className="px-4 py-3.5">Created</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {listings.map((item) => (
                  <tr key={item._id} className="hover:bg-[#F6F5F0]/50">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.images?.[0]}
                          alt={item.title}
                          className="h-11 w-14 shrink-0 rounded-lg object-cover bg-[#EFEDE6]"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/listings/${item._id}`}
                            className="block max-w-60 truncate font-semibold text-[#171918] hover:text-[#0D5C46]"
                          >
                            {item.title}
                          </Link>
                          <p className="text-xs text-[#5C615E]">
                            {item.categoryName} • {item.location}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#0D5C46] tabular-nums">
                      {formatPrice(item.price)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                          item.status === "active" || item.status === "approved"
                            ? "bg-emerald-50 text-emerald-700"
                            : item.status === "pending"
                            ? "bg-amber-50 text-amber-800"
                            : item.status === "sold"
                            ? "bg-sky-50 text-sky-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#5C615E] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" />
                        {item.views}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#5C615E]">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/dashboard/seller/listings/${item._id}/edit`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E2DFD5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#171918] hover:bg-[#F6F5F0]"
                        >
                          <Edit className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Listing?"
        description={`Are you sure you want to remove "${deleteTarget?.title}"? Existing historical order records will remain preserved.`}
        confirmLabel="Delete Listing"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardShell>
  );
}

export default function SellerListingsPage() {
  return (
    <SellerGate>
      <SellerListingsInner />
    </SellerGate>
  );
}
