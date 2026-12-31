"use client";

import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useAppAuth } from "@/components/auth/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

function PaymentSuccessInner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const { user } = useAppAuth();

  const [state, setState] = useState<"loading" | "paid" | "error">("loading");
  const [details, setDetails] = useState<{
    orderId: string;
    transactionId: string;
    amount: number;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!sessionId) {
      setState("error");
      setErrorMsg("Missing Stripe checkout session ID.");
      return;
    }

    apiFetch<{
      success: boolean;
      status: string;
      message?: string;
      data?: { orderId: string; transactionId: string; amount: number };
    }>(`/api/payments/verify-session?session_id=${encodeURIComponent(sessionId)}`, {
      auth: true,
    })
      .then((res) => {
        if (res.success && res.data) {
          setDetails(res.data);
          setState("paid");
        } else {
          setState("error");
          setErrorMsg(res.message || "Payment has not completed.");
        }
      })
      .catch((err) => {
        setState("error");
        setErrorMsg(
          err instanceof Error ? err.message : "Payment verification failed."
        );
      });
  }, [sessionId]);

  const orderUrl = details
    ? user?.role === "seller"
      ? `/dashboard/user/orders/${details.orderId}`
      : `/dashboard/user/orders/${details.orderId}`
    : "/dashboard/user/orders";

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <div className="rounded-2xl border border-[#E2DFD5] bg-white p-8 text-center">
        {state === "loading" && (
          <div className="py-6">
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#0D5C46]" />
            <h1 className="mt-4 text-xl font-bold text-[#171918]">
              Verifying Your Payment...
            </h1>
            <p className="mt-1.5 text-sm text-[#5C615E]">
              Please wait while our server confirms your Stripe transaction.
            </p>
          </div>
        )}

        {state === "paid" && details && (
          <div>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="mt-4 text-2xl font-extrabold text-[#171918]">
              Payment Confirmed!
            </h1>
            <p className="mt-2 text-sm text-[#5C615E]">
              Your order is now confirmed and the seller has been notified to
              prepare shipment.
            </p>

            <div className="mt-6 space-y-2 rounded-xl border border-[#E2DFD5] bg-[#F6F5F0] p-4 text-left text-xs">
              <div className="flex justify-between">
                <span className="text-[#5C615E]">Order ID</span>
                <span className="font-mono font-bold text-[#171918]">
                  #{details.orderId.slice(-8).toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C615E]">Transaction ID</span>
                <span className="font-mono font-semibold text-[#171918] truncate max-w-48">
                  {details.transactionId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C615E]">Amount Paid</span>
                <span className="font-bold text-[#0D5C46] tabular-nums">
                  {formatPrice(details.amount)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href={orderUrl}
                className="rounded-lg bg-[#0D5C46] px-5 py-2.5 text-sm font-semibold text-white"
              >
                View Order & Receipt
              </Link>
              <Link
                href="/listings"
                className="rounded-lg border border-[#E2DFD5] bg-white px-5 py-2.5 text-sm font-semibold text-[#171918]"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}

        {state === "error" && (
          <div>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <XCircle className="h-8 w-8" />
            </div>
            <h1 className="mt-4 text-xl font-extrabold text-[#171918]">
              Verification Issue
            </h1>
            <p className="mt-2 text-sm text-[#5C615E]">{errorMsg}</p>
            <Link
              href="/dashboard/user/orders"
              className="mt-6 inline-block rounded-lg bg-[#0D5C46] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Check My Orders
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <ProtectedRoute>
      <Suspense fallback={<div className="min-h-[60vh]" />}>
        <PaymentSuccessInner />
      </Suspense>
    </ProtectedRoute>
  );
}
