"use client";

import {
  ArrowLeft,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useAppAuth } from "@/components/auth/AuthContext";
import { cn } from "@/lib/utils";

export interface DashboardNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

interface DashboardShellProps {
  title: string;
  subtitle?: string;
  roleLabel: string;
  navItems: DashboardNavItem[];
  children: ReactNode;
}

export function DashboardShell({
  title,
  subtitle,
  roleLabel,
  navItems,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const { user } = useAppAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="mb-4 rounded-xl border border-[#E2DFD5] bg-[#F6F5F0] p-3.5">
          <div className="flex items-center gap-3">
            <img
              src={
                user?.profileImage ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  user?.name || "U"
                )}&background=0D5C46&color=fff`
              }
              alt={user?.name || "User"}
              className="h-10 w-10 rounded-lg object-cover"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#171918]">
                {user?.name}
              </p>
              <span className="inline-block rounded-full bg-[#0D5C46] px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                {roleLabel}
              </span>
            </div>
          </div>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                  active
                    ? "bg-[#0D5C46] font-semibold text-white"
                    : "text-[#4E534F] hover:bg-[#F6F5F0] hover:text-[#171918]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <Link
        href="/"
        className="mt-6 flex items-center gap-2 rounded-lg border border-[#E2DFD5] px-3 py-2 text-xs font-semibold text-[#4E534F] transition hover:bg-[#F6F5F0] hover:text-[#171918]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Marketplace
      </Link>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 xl:col-span-2 lg:block">
          <div className="sticky top-22 rounded-2xl border border-[#E2DFD5] bg-white">
            {navContent}
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 xl:col-span-10">
          {/* Top Dashboard Header */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2DFD5] bg-white px-5 py-4">
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-[#171918] sm:text-2xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-0.5 text-xs text-[#5C615E] sm:text-sm">
                  {subtitle}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 py-2 text-xs font-semibold text-[#171918] lg:hidden"
            >
              <Menu className="h-4 w-4" />
              Dashboard Menu
            </button>
          </div>

          {children}
        </div>
      </div>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2DFD5] px-4 py-3">
              <span className="text-sm font-bold text-[#171918]">
                {roleLabel} Menu
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1 text-[#5C615E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {navContent}
          </div>
        </div>
      )}
    </div>
  );
}
