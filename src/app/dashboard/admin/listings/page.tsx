"use client";

import { CheckCircle2, Search, Star, Trash2, XCircle } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ADMIN_NAV_ITEMS } from "@/components/dashboard/AdminNav";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { Listing } from "@/types";

interface AdminListingRow extends Listing {
  sellerEmail?: string;
}

function AdminListingsInner() {
  const [listings, setListings] = useState<AdminListingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [deleteTarget, setDeleteTarget] = useState<AdminListingRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (status !== "all") qs.set("status", status);
      qs.set("sort", sort);
      const res = await apiFetch<{ success: boolean; data: AdminListingRow[] }>(
        `/api/listings/admin/all?${qs.toString()}`,
        { auth: true }
      );
      setListings(res.data || []);
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [search, status, sort]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const handleAction = async (
    id: string,
    payload: { status?: string; isFeatured?: boolean }
  ) => {
    try {
      await apiFetch(`/api/listings/admin/${id}/status`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify(payload),
      });
      toast.success("Listing updated");
      loadListings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/listings/admin/${deleteTarget._id}`, {
        method: "DELETE",
        auth: true,
      });
      toast.success("Listing removed");
      setDeleteTarget(null);
      loadListings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    loadListings();
  };

  return (
    <DashboardShell
      title="Manage Listings"
      subtitle="Approve pending ads, feature quality goods, or remove policy violations."
      roleLabel="Admin"
      navItems={ADMIN_NAV_ITEMS}
    >
      <form
        onSubmit={handleSearchSubmit}
        className="mb-5 flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#E2DFD5] bg-white p-4"
      >
        <div className="relative flex-1 min-w-52">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#767B77]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search listings or city..."
            className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] pr-3 pl-9 text-sm"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-10 rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="sold">Sold</option>
          <option value="rejected">Rejected</option>
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="h-10 rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="popular">Most Viewed</option>
        </select>
        <button
          type="submit"
          className="h-10 rounded-lg bg-[#0D5C46] px-4 text-sm font-semibold text-white"
        >
          Filter
        </button>
      </form>

      {loading ? (
        <DashboardSkeleton rows={5} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E2DFD5] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-[#E2DFD5] bg-[#F6F5F0] text-xs font-bold text-[#4E534F] uppercase">
                <tr>
                  <th className="px-4 py-3.5">Listing</th>
                  <th className="px-4 py-3.5">Seller</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Featured</th>
                  <th className="px-4 py-3.5 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {listings.map((item) => (
                  <tr key={item._id} className="hover:bg-[#F6F5F0]/50">
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/listings/${item._id}`}
                        className="block max-w-56 truncate font-semibold text-[#171918] hover:text-[#0D5C46]"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-[#5C615E]">
                        {item.categoryName} • {item.location}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-semibold text-[#171918]">
                        {item.sellerName}
                      </p>
                      <p className="text-[#5C615E]">{item.sellerEmail}</p>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#0D5C46] tabular-nums">
                      {formatPrice(item.price)}
                    </td>
                    <td className="px-4 py-3.5 capitalize font-semibold">
                      {item.status}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleAction(item._id, {
                            isFeatured: !item.isFeatured,
                          })
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          item.isFeatured
                            ? "bg-amber-100 text-amber-800"
                            : "bg-[#F6F5F0] text-[#5C615E]"
                        }`}
                      >
                        <Star
                          className={`h-3 w-3 ${
                            item.isFeatured ? "fill-amber-500 text-amber-500" : ""
                          }`}
                        />
                        {item.isFeatured ? "Featured" : "Standard"}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex gap-1.5">
                        {item.status === "pending" && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                handleAction(item._id, { status: "active" })
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-[#0D5C46] px-2.5 py-1.5 text-xs font-semibold text-white"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleAction(item._id, { status: "rejected" })
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1.5 text-xs font-semibold text-white"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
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
        title="Remove Listing?"
        description={`Remove "${deleteTarget?.title}" from the marketplace?`}
        confirmLabel="Remove Listing"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardShell>
  );
}

export default function AdminListingsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminListingsInner />
    </ProtectedRoute>
  );
}
