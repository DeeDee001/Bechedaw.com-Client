"use client";

import { CheckCircle2, Truck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { SellerGate } from "@/components/dashboard/SellerGate";
import { SELLER_NAV_ITEMS } from "@/components/dashboard/SellerNav";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/utils";
import type { Order } from "@/types";

function SellerSalesInner() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSales = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; data: Order[] }>(
        "/api/orders/seller/mine",
        { auth: true }
      );
      setOrders(res.data || []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSales();
  }, [loadSales]);

  const handleShip = async (id: string) => {
    try {
      await apiFetch(`/api/orders/${id}/ship`, { method: "PATCH", auth: true });
      toast.success("Order marked as shipped!");
      loadSales();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to ship");
    }
  };

  const handleDeliver = async (id: string) => {
    try {
      await apiFetch(`/api/orders/${id}/deliver`, {
        method: "PATCH",
        auth: true,
      });
      toast.success("Order marked as delivered!");
      loadSales();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update");
    }
  };

  return (
    <DashboardShell
      title="My Sales"
      subtitle="Fulfill confirmed orders and update shipment status."
      roleLabel="Verified Seller"
      navItems={SELLER_NAV_ITEMS}
    >
      {loading ? (
        <DashboardSkeleton rows={4} />
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CDC9BC] bg-white p-12 text-center text-sm text-[#5C615E]">
          No sales orders received yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E2DFD5] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[#E2DFD5] bg-[#F6F5F0] text-xs font-bold text-[#4E534F] uppercase">
                <tr>
                  <th className="px-4 py-3.5">Order</th>
                  <th className="px-4 py-3.5">Item</th>
                  <th className="px-4 py-3.5">Buyer & Shipping</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Fulfillment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-[#F6F5F0]/50">
                    <td className="px-4 py-3.5 font-mono text-xs font-bold">
                      #{o._id.slice(-8).toUpperCase()}
                      <p className="font-sans font-normal text-[#767B77]">
                        {formatDate(o.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#171918]">
                      {o.listing?.title || "Item"}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#4E534F]">
                      <p className="font-bold text-[#171918]">
                        {o.shippingAddress?.fullName || o.buyer?.name}
                      </p>
                      <p>
                        {o.shippingAddress?.phone} • {o.shippingAddress?.city}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#0D5C46] tabular-nums">
                      {formatPrice(o.amount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                          o.paymentStatus === "paid"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 capitalize font-semibold">
                      {o.status}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex gap-1.5">
                        {o.paymentStatus === "paid" &&
                          o.status === "confirmed" && (
                            <button
                              type="button"
                              onClick={() => handleShip(o._id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#0D5C46] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#094333]"
                            >
                              <Truck className="h-3.5 w-3.5" />
                              Mark Shipped
                            </button>
                          )}
                        {o.paymentStatus === "paid" &&
                          (o.status === "shipped" || o.status === "confirmed") && (
                            <button
                              type="button"
                              onClick={() => handleDeliver(o._id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#0D5C46] bg-white px-3 py-1.5 text-xs font-semibold text-[#0D5C46] hover:bg-[#E7F2EE]"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Mark Delivered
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
    </DashboardShell>
  );
}

export default function SellerSalesPage() {
  return (
    <SellerGate>
      <SellerSalesInner />
    </SellerGate>
  );
}
