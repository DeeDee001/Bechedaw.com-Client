"use client";

import { Ban, CheckCircle2, Eye, Search, Store, X } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ADMIN_NAV_ITEMS } from "@/components/dashboard/AdminNav";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/utils";

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  profileImage: string;
  phone: string;
  address: string;
  role: string;
  sellerStatus: string | null;
  isBanned: boolean;
  ordersCount: number;
  createdAt: string;
}

interface UserDetailsModalData {
  user: AdminUserRow;
  orders: Array<{
    _id: string;
    amount: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
  }>;
}

function AdminUsersInner() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [banTarget, setBanTarget] = useState<AdminUserRow | null>(null);
  const [promoteTarget, setPromoteTarget] = useState<AdminUserRow | null>(null);
  const [details, setDetails] = useState<UserDetailsModalData | null>(null);
  const [acting, setActing] = useState(false);

  const loadUsers = useCallback(async (q = "") => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (q.trim()) qs.set("search", q.trim());
      const res = await apiFetch<{ success: boolean; data: AdminUserRow[] }>(
        `/api/admin/users?${qs.toString()}`,
        { auth: true }
      );
      setUsers(res.data || []);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    loadUsers(search);
  };

  const handleViewDetails = async (uid: string) => {
    try {
      const res = await apiFetch<{
        success: boolean;
        data: UserDetailsModalData;
      }>(`/api/admin/users/${uid}`, { auth: true });
      setDetails(res.data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load user");
    }
  };

  const handleConfirmBan = async () => {
    if (!banTarget) return;
    setActing(true);
    try {
      const res = await apiFetch<{ success: boolean; message: string }>(
        `/api/admin/users/${banTarget.id}/ban`,
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({ isBanned: !banTarget.isBanned }),
        }
      );
      toast.success(res.message);
      setBanTarget(null);
      loadUsers(search);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setActing(false);
    }
  };

  const handleConfirmPromote = async () => {
    if (!promoteTarget) return;
    setActing(true);
    try {
      const res = await apiFetch<{ success: boolean; message: string }>(
        `/api/admin/users/${promoteTarget.id}/promote-seller`,
        { method: "PATCH", auth: true }
      );
      toast.success(res.message);
      setPromoteTarget(null);
      loadUsers(search);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setActing(false);
    }
  };

  return (
    <DashboardShell
      title="Manage Users"
      subtitle="Search community accounts, inspect order history, promote to seller, or ban/unban."
      roleLabel="Admin"
      navItems={ADMIN_NAV_ITEMS}
    >
      <form
        onSubmit={handleSearch}
        className="mb-5 flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#E2DFD5] bg-white p-4"
      >
        <div className="relative flex-1 min-w-56">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#767B77]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by user name or email..."
            className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] pr-3 pl-9 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="h-10 rounded-lg bg-[#0D5C46] px-4 text-sm font-semibold text-white"
        >
          Search
        </button>
      </form>

      {loading ? (
        <DashboardSkeleton rows={5} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E2DFD5] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[#E2DFD5] bg-[#F6F5F0] text-xs font-bold text-[#4E534F] uppercase">
                <tr>
                  <th className="px-4 py-3.5">User</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Orders</th>
                  <th className="px-4 py-3.5">Account State</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F6F5F0]/50">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#171918]">{u.name}</p>
                      <p className="text-xs text-[#5C615E]">{u.email}</p>
                    </td>
                    <td className="px-4 py-3.5 capitalize font-semibold">
                      {u.role}
                      {u.sellerStatus ? ` (${u.sellerStatus})` : ""}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums">{u.ordersCount}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          u.isBanned
                            ? "bg-red-50 text-red-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {u.isBanned ? "Banned" : "Active"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#5C615E]">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleViewDetails(u.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E2DFD5] bg-white px-2.5 py-1.5 text-xs font-semibold hover:bg-[#F6F5F0]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                        {u.role === "user" && (
                          <button
                            type="button"
                            onClick={() => setPromoteTarget(u)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#0D5C46] bg-[#E7F2EE] px-2.5 py-1.5 text-xs font-semibold text-[#0D5C46]"
                          >
                            <Store className="h-3.5 w-3.5" />
                            Promote
                          </button>
                        )}
                        {u.role !== "admin" && (
                          <button
                            type="button"
                            onClick={() => setBanTarget(u)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                              u.isBanned
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            {u.isBanned ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <Ban className="h-3.5 w-3.5" />
                            )}
                            {u.isBanned ? "Unban" : "Ban"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {details && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E2DFD5] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#171918]">
                User Details — {details.user.name}
              </h3>
              <button
                type="button"
                onClick={() => setDetails(null)}
                className="rounded-lg p-1 text-[#767B77]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 space-y-1 text-xs text-[#4E534F]">
              <p>Email: {details.user.email}</p>
              <p>Phone: {details.user.phone || "—"}</p>
              <p>Address: {details.user.address || "—"}</p>
              <p>Role: {details.user.role}</p>
            </div>

            <h4 className="mt-5 text-xs font-bold text-[#171918] uppercase">
              Orders ({details.orders.length})
            </h4>
            {details.orders.length === 0 ? (
              <p className="mt-2 text-xs text-[#5C615E]">No orders placed.</p>
            ) : (
              <div className="mt-2 space-y-2">
                {details.orders.map((o) => (
                  <div
                    key={o._id}
                    className="flex items-center justify-between rounded-lg border border-[#EFECE4] bg-[#F6F5F0] px-3 py-2 text-xs"
                  >
                    <span className="font-mono font-bold">
                      #{o._id.slice(-6).toUpperCase()} ({o.status})
                    </span>
                    <span className="font-bold text-[#0D5C46] tabular-nums">
                      {formatPrice(o.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(banTarget)}
        title={banTarget?.isBanned ? "Unban User?" : "Ban User?"}
        description={
          banTarget?.isBanned
            ? `Restore marketplace access for ${banTarget?.name}?`
            : `Suspend ${banTarget?.name}? They will be blocked from signing in or calling protected APIs.`
        }
        confirmLabel={banTarget?.isBanned ? "Unban User" : "Ban User"}
        variant={banTarget?.isBanned ? "primary" : "danger"}
        loading={acting}
        onConfirm={handleConfirmBan}
        onCancel={() => setBanTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(promoteTarget)}
        title="Promote User to Seller?"
        description={`Promote ${promoteTarget?.name} (${promoteTarget?.email}) directly to an approved Seller account?`}
        confirmLabel="Promote to Seller"
        variant="primary"
        loading={acting}
        onConfirm={handleConfirmPromote}
        onCancel={() => setPromoteTarget(null)}
      />
    </DashboardShell>
  );
}

export default function AdminUsersPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminUsersInner />
    </ProtectedRoute>
  );
}
