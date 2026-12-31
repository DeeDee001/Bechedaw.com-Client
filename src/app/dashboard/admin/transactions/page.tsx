"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ADMIN_NAV_ITEMS } from "@/components/dashboard/AdminNav";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/utils";

interface TransactionRow {
  _id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  method: string;
  status: string;
  buyerName: string;
  buyerEmail: string;
  sellerName: string;
  listingTitle: string;
  createdAt: string;
}

function AdminTransactionsInner() {
  const [rows, setRows] = useState<TransactionRow[]>([]);
  const [summary, setSummary] = useState({
    totalTransactions: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{
      success: boolean;
      data: TransactionRow[];
      summary: { totalTransactions: number; totalRevenue: number };
    }>("/api/payments/admin/all", { auth: true })
      .then((res) => {
        setRows(res.data || []);
        if (res.summary) setSummary(res.summary);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      title="Payment Transactions"
      subtitle="Monitor Stripe transaction logs and platform-wide verified revenue."
      roleLabel="Admin"
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
          <p className="text-xs font-bold text-[#5C615E] uppercase">
            Recorded Transactions
          </p>
          <p className="mt-2 tabular-nums text-2xl font-extrabold text-[#171918]">
            {summary.totalTransactions}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2DFD5] bg-white p-5">
          <p className="text-xs font-bold text-[#5C615E] uppercase">
            Settled Platform Volume
          </p>
          <p className="mt-2 tabular-nums text-2xl font-extrabold text-[#0D5C46]">
            {formatPrice(summary.totalRevenue)}
          </p>
        </div>
      </div>

      {loading ? (
        <DashboardSkeleton rows={5} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E2DFD5] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-[#E2DFD5] bg-[#F6F5F0] text-xs font-bold text-[#4E534F] uppercase">
                <tr>
                  <th className="px-4 py-3.5">Transaction ID</th>
                  <th className="px-4 py-3.5">Order / Item</th>
                  <th className="px-4 py-3.5">Buyer</th>
                  <th className="px-4 py-3.5">Seller</th>
                  <th className="px-4 py-3.5">Method</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {rows.map((tx) => (
                  <tr key={tx._id} className="hover:bg-[#F6F5F0]/50">
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#171918]">
                      <span className="block max-w-44 truncate">
                        {tx.transactionId}
                      </span>
                      <span className="font-sans text-[11px] font-normal text-[#767B77]">
                        {formatDate(tx.createdAt)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-bold text-[#171918]">
                        {tx.listingTitle}
                      </p>
                      <p className="font-mono text-[#767B77]">
                        Order #{tx.orderId.slice(-6).toUpperCase()}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">{tx.buyerName}</td>
                    <td className="px-4 py-3.5 text-xs">{tx.sellerName}</td>
                    <td className="px-4 py-3.5 text-xs uppercase font-semibold">
                      {tx.method}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#0D5C46] tabular-nums">
                      {formatPrice(tx.amount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                          tx.status === "paid"
                            ? "bg-emerald-50 text-emerald-700"
                            : tx.status === "refunded"
                            ? "bg-sky-50 text-sky-700"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function AdminTransactionsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminTransactionsInner />
    </ProtectedRoute>
  );
}
