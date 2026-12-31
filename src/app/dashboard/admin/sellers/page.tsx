"use client";

import { Ban, CheckCircle2, Eye, X, XCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ADMIN_NAV_ITEMS } from "@/components/dashboard/AdminNav";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/utils";

interface SellerRow {
  id: string;
  name: string;
  email: string;
  businessName: string;
  sellerStatus: string;
  isBanned: boolean;
  listingsCount: number;
  salesCount: number;
  totalRevenue: number;
}

interface ApplicationRow {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: string;
  createdAt: string;
  applicant?: {
    name: string;
    email: string;
  } | null;
}

interface SellerActivityModal {
  user: { name: string; businessName: string; email: string };
  listings: Array<{ _id: string; title: string; price: number; status: string }>;
  sales: Array<{ _id: string; amount: number; status: string; createdAt: string }>;
}

function AdminSellersInner() {
  const [sellers, setSellers] = useState<SellerRow[]>([]);
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [activityModal, setActivityModal] = useState<SellerActivityModal | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = statusFilter !== "all" ? `?status=${statusFilter}` : "";
      const [sellersRes, appsRes] = await Promise.all([
        apiFetch<{ success: boolean; data: SellerRow[] }>(
          `/api/admin/sellers${qs}`,
          { auth: true }
        ),
        apiFetch<{ success: boolean; data: ApplicationRow[] }>(
          "/api/seller-applications?status=pending",
          { auth: true }
        ),
      ]);
      setSellers(sellersRes.data || []);
      setApplications(appsRes.data || []);
    } catch {
      setSellers([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleReviewApp = async (
    appId: string,
    decision: "approved" | "rejected"
  ) => {
    try {
      await apiFetch(`/api/seller-applications/${appId}/review`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status: decision }),
      });
      toast.success(`Seller application ${decision}`);
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Review failed");
    }
  };

  const handleToggleSuspend = async (seller: SellerRow) => {
    try {
      const res = await apiFetch<{ success: boolean; message: string }>(
        `/api/admin/users/${seller.id}/ban`,
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({ isBanned: !seller.isBanned }),
        }
      );
      toast.success(res.message);
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    }
  };

  const handleViewSellerActivity = async (sellerId: string) => {
    try {
      const res = await apiFetch<{
        success: boolean;
        data: SellerActivityModal;
      }>(`/api/admin/users/${sellerId}`, { auth: true });
      setActivityModal(res.data);
    } catch {
      toast.error("Failed to load seller activity");
    }
  };

  return (
    <DashboardShell
      title="Manage Sellers & Applications"
      subtitle="Review pending seller verification documents, approve/reject applications, and monitor seller sales."
      roleLabel="Admin"
      navItems={ADMIN_NAV_ITEMS}
    >
      {/* Pending Seller Applications */}
      {applications.length > 0 && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
          <h2 className="text-base font-bold text-amber-900">
            Pending Seller Applications ({applications.length})
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {applications.map((app) => (
              <div
                key={app._id}
                className="rounded-xl border border-amber-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#171918]">
                      {app.businessName}
                    </h3>
                    <p className="text-xs text-[#5C615E]">
                      Applicant: {app.applicant?.name || app.userId} (
                      {app.applicant?.email})
                    </p>
                  </div>
                  <span className="text-[11px] text-[#767B77]">
                    {formatDate(app.createdAt)}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#4E534F]">
                  {app.businessDescription}
                </p>
                <p className="mt-2 rounded bg-[#F6F5F0] px-2.5 py-1.5 font-mono text-[11px] text-[#171918]">
                  NID / Doc: {app.nidOrDocument}
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleReviewApp(app._id, "approved")}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0D5C46] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReviewApp(app._id, "rejected")}
                    className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="mb-4 flex items-center justify-between rounded-2xl border border-[#E2DFD5] bg-white px-4 py-3">
        <span className="text-sm font-bold text-[#171918]">
          All Seller Accounts
        </span>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-xs font-semibold"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <DashboardSkeleton rows={4} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E2DFD5] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[#E2DFD5] bg-[#F6F5F0] text-xs font-bold text-[#4E534F] uppercase">
                <tr>
                  <th className="px-4 py-3.5">Seller / Store</th>
                  <th className="px-4 py-3.5">Verification</th>
                  <th className="px-4 py-3.5">Listings</th>
                  <th className="px-4 py-3.5">Sales</th>
                  <th className="px-4 py-3.5">Revenue</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {sellers.map((s) => (
                  <tr key={s.id} className="hover:bg-[#F6F5F0]/50">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#171918]">
                        {s.businessName || s.name}
                      </p>
                      <p className="text-xs text-[#5C615E]">{s.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                          s.isBanned
                            ? "bg-red-50 text-red-700"
                            : s.sellerStatus === "approved"
                            ? "bg-emerald-50 text-emerald-700"
                            : s.sellerStatus === "rejected"
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {s.isBanned ? "Suspended" : s.sellerStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 tabular-nums">
                      {s.listingsCount}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums">{s.salesCount}</td>
                    <td className="px-4 py-3.5 font-bold text-[#0D5C46] tabular-nums">
                      {formatPrice(s.totalRevenue)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleViewSellerActivity(s.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E2DFD5] bg-white px-2.5 py-1.5 text-xs font-semibold"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Listings & Sales
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleSuspend(s)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                            s.isBanned
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          <Ban className="h-3.5 w-3.5" />
                          {s.isBanned ? "Reinstate" : "Suspend"}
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

      {activityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E2DFD5] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#171918]">
                {activityModal.user.businessName || activityModal.user.name}
              </h3>
              <button
                type="button"
                onClick={() => setActivityModal(null)}
                className="rounded-lg p-1 text-[#767B77]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h4 className="mt-4 text-xs font-bold uppercase text-[#5C615E]">
              Listings ({activityModal.listings.length})
            </h4>
            <div className="mt-2 space-y-2">
              {activityModal.listings.map((l) => (
                <div
                  key={l._id}
                  className="flex justify-between rounded-lg bg-[#F6F5F0] px-3 py-2 text-xs"
                >
                  <span className="truncate font-semibold">{l.title}</span>
                  <span className="font-bold text-[#0D5C46] tabular-nums">
                    {formatPrice(l.price)} ({l.status})
                  </span>
                </div>
              ))}
            </div>
            <h4 className="mt-4 text-xs font-bold uppercase text-[#5C615E]">
              Sales ({activityModal.sales.length})
            </h4>
            <div className="mt-2 space-y-2">
              {activityModal.sales.map((s) => (
                <div
                  key={s._id}
                  className="flex justify-between rounded-lg bg-[#F6F5F0] px-3 py-2 text-xs"
                >
                  <span className="font-mono">
                    #{s._id.slice(-6).toUpperCase()} ({s.status})
                  </span>
                  <span className="font-bold text-[#0D5C46] tabular-nums">
                    {formatPrice(s.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function AdminSellersPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminSellersInner />
    </ProtectedRoute>
  );
}
