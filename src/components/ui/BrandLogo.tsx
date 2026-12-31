import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  compact?: boolean;
  dark?: boolean;
}

export function BrandLogo({ className, compact = false, dark = false }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 select-none group focus:outline-none",
        className
      )}
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-[#0D5C46] text-white shadow-xs transition-transform duration-200 group-hover:scale-[1.03]">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3.5 11.2V5.5C3.5 4.395 4.395 3.5 5.5 3.5H11.2C11.73 3.5 12.239 3.711 12.614 4.086L19.914 11.386C20.695 12.167 20.695 13.433 19.914 14.214L14.214 19.914C13.433 20.695 12.167 20.695 11.386 19.914L4.086 12.614C3.711 12.239 3.5 11.73 3.5 11.2Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <circle cx="8" cy="8" r="1.4" fill="#F59E0B" />
          <path
            d="M10.5 13.2L12.2 14.9L15.6 11.5"
            stroke="#FDE68A"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "text-[1.15rem] font-extrabold tracking-tight",
              dark ? "text-white" : "text-[#171918]"
            )}
          >
            Bechedaw<span className="text-[#D95D24]">.com</span>
          </span>
          <span
            className={cn(
              "text-[10px] font-medium tracking-wider uppercase",
              dark ? "text-neutral-300" : "text-[#5C615E]"
            )}
          >
            Verified Marketplace
          </span>
        </span>
      )}
    </Link>
  );
}
