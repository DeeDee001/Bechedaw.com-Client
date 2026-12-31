import { ShieldAlert } from "lucide-react";
import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <p className="mt-5 text-xs font-bold tracking-widest text-red-600 uppercase">
        403 — Restricted Access
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-[#171918]">
        Unauthorized Access
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#5C615E]">
        You do not have permission to view this page with your current account
        role. If you believe this is a mistake, sign in with the appropriate
        account or return to the homepage.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-lg bg-[#0D5C46] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#094333]"
        >
          Return to Homepage
        </Link>
        <Link
          href="/login"
          className="rounded-lg border border-[#E2DFD5] bg-white px-5 py-2.5 text-sm font-semibold text-[#171918] transition hover:bg-[#EFEDE6]"
        >
          Switch Account
        </Link>
      </div>
    </div>
  );
}
