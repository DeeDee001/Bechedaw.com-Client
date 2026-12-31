import { AlertCircle } from "lucide-react";
import Link from "next/link";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <div className="rounded-2xl border border-[#E2DFD5] bg-white p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <AlertCircle className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-[#171918]">
          Payment Cancelled
        </h1>
        <p className="mt-2 text-sm text-[#5C615E]">
          Your payment was cancelled and you have not been charged. You can
          retry payment from your orders list or browse other items.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/user/orders"
            className="rounded-lg bg-[#0D5C46] px-5 py-2.5 text-sm font-semibold text-white"
          >
            View My Orders
          </Link>
          <Link
            href="/listings"
            className="rounded-lg border border-[#E2DFD5] bg-white px-5 py-2.5 text-sm font-semibold text-[#171918]"
          >
            Browse Listings
          </Link>
        </div>
      </div>
    </div>
  );
}
