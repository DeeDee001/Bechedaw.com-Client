import { cn } from "@/lib/utils";

export function ListingCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-[#E2DFD5] bg-white">
      <div className="aspect-[4/3] w-full animate-pulse bg-[#EAE7DD]" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="h-5 w-24 animate-pulse rounded bg-[#EAE7DD]" />
          <div className="h-5 w-16 animate-pulse rounded-full bg-[#EAE7DD]" />
        </div>
        <div className="h-4 w-5/6 animate-pulse rounded bg-[#EAE7DD]" />
        <div className="space-y-1.5">
          <div className="h-3 w-full animate-pulse rounded bg-[#F1EFE7]" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-[#F1EFE7]" />
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-[#F0EDE4] pt-3">
          <div className="h-3.5 w-24 animate-pulse rounded bg-[#EAE7DD]" />
          <div className="h-8 w-24 animate-pulse rounded-lg bg-[#EAE7DD]" />
        </div>
      </div>
    </div>
  );
}

export function DashboardSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-xl border border-[#E2DFD5] bg-white p-5"
          >
            <div className="h-3.5 w-24 rounded bg-[#EAE7DD]" />
            <div className="mt-4 h-7 w-32 rounded bg-[#EAE7DD]" />
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-[#E2DFD5] bg-white p-5">
        <div className="mb-4 h-5 w-40 animate-pulse rounded bg-[#EAE7DD]" />
        <div className="space-y-3">
          {Array.from({ length: rows }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-12 w-full animate-pulse rounded-lg bg-[#F4F2EC]",
                i % 2 === 1 && "opacity-75"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
