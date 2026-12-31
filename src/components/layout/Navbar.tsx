"use client";

import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingBag,
  Store,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useAppAuth } from "@/components/auth/AuthContext";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { apiFetch } from "@/lib/api";
import { cn, formatDate } from "@/lib/utils";
import type { NotificationItem } from "@/types";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const { user, isAuthenticated, logout } = useAppAuth();
  const pathname = usePathname();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
    setNotifOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    apiFetch<{
      success: boolean;
      data: NotificationItem[];
      unreadCount: number;
    }>("/api/users/me/notifications", { auth: true })
      .then((res) => {
        setNotifications(res.data || []);
        setUnreadCount(res.unreadCount || 0);
      })
      .catch(() => {});
  }, [isAuthenticated, user, pathname]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/listings?search=${encodeURIComponent(q)}` : "/listings");
  };

  const handleMarkAllRead = async () => {
    try {
      await apiFetch("/api/users/me/notifications/read-all", {
        method: "PATCH",
        auth: true,
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {}
  };

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "seller"
      ? "/dashboard/seller"
      : "/dashboard/user";

  const ordersHref =
    user?.role === "seller"
      ? "/dashboard/seller/purchases"
      : user?.role === "admin"
      ? "/dashboard/admin/orders"
      : "/dashboard/user/orders";

  const profileHref =
    user?.role === "seller"
      ? "/dashboard/seller/profile"
      : "/dashboard/user/profile";

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2DFD5] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Logo + Nav links */}
        <div className="flex items-center gap-7">
          <BrandLogo />

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#E7F2EE] font-semibold text-[#0D5C46]"
                      : "text-[#4E534F] hover:bg-[#F6F5F0] hover:text-[#171918]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Center/Right: Search bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden flex-1 max-w-sm items-center md:flex"
        >
          <div className="relative w-full">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#767B77]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search phones, laptops, desks..."
              className="h-9 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] pr-3 pl-9 text-sm text-[#171918] placeholder:text-[#767B77] focus:border-[#0D5C46] focus:bg-white focus:outline-none"
            />
          </div>
        </form>

        {/* Right: Auth / Profile */}
        <div className="flex items-center gap-2.5">
          {!isAuthenticated ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/login"
                className="rounded-lg border border-[#E2DFD5] bg-white px-3.5 py-2 text-sm font-semibold text-[#171918] transition hover:bg-[#F6F5F0]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-[#0D5C46] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#094333]"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {user?.role === "user" && (
                <Link
                  href="/become-seller"
                  className="hidden items-center gap-1.5 rounded-lg bg-[#D95D24]/10 px-3 py-1.5 text-xs font-semibold text-[#D95D24] transition hover:bg-[#D95D24]/15 xl:inline-flex"
                >
                  <Store className="h-3.5 w-3.5" />
                  Become a Seller
                </Link>
              )}

              {/* Notifications bell */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  aria-label="Notifications"
                  className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2DFD5] bg-white text-[#4E534F] transition hover:bg-[#F6F5F0] hover:text-[#171918]"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D95D24] px-1 text-[10px] font-bold text-white">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-[#E2DFD5] bg-white shadow-lg">
                    <div className="flex items-center justify-between border-b border-[#EFECE4] px-4 py-2.5">
                      <span className="text-xs font-bold tracking-wide text-[#171918] uppercase">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="text-xs font-semibold text-[#0D5C46] hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#F4F1EA]">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-[#767B77]">
                          No notifications yet.
                        </div>
                      ) : (
                        notifications.slice(0, 8).map((item) => (
                          <Link
                            key={item._id}
                            href={item.link || dashboardHref}
                            onClick={() => setNotifOpen(false)}
                            className={cn(
                              "block px-4 py-3 transition hover:bg-[#F6F5F0]",
                              !item.isRead && "bg-[#E7F2EE]/40"
                            )}
                          >
                            <p className="text-xs font-semibold text-[#171918]">
                              {item.title}
                            </p>
                            <p className="mt-0.5 line-clamp-2 text-xs text-[#5C615E]">
                              {item.message}
                            </p>
                            <p className="mt-1 text-[10px] text-[#767B77]">
                              {formatDate(item.createdAt)}
                            </p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User profile dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-lg border border-[#E2DFD5] bg-white py-1 pr-2.5 pl-1.5 transition hover:bg-[#F6F5F0]"
                >
                  <img
                    src={
                      user?.profileImage ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        user?.name || "U"
                      )}&background=0D5C46&color=fff`
                    }
                    alt={user?.name || "User"}
                    className="h-7 w-7 rounded-md object-cover"
                  />
                  <span className="hidden max-w-28 truncate text-sm font-semibold text-[#171918] sm:inline">
                    {user?.name?.split(" ")[0]}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#767B77]" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-[#E2DFD5] bg-white py-1.5 shadow-lg">
                    <div className="border-b border-[#EFECE4] px-4 py-2.5">
                      <p className="truncate text-sm font-bold text-[#171918]">
                        {user?.name}
                      </p>
                      <p className="truncate text-xs text-[#767B77]">
                        {user?.email}
                      </p>
                      <span className="mt-1.5 inline-block rounded-full bg-[#E7F2EE] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#0D5C46] uppercase">
                        {user?.role === "seller"
                          ? `Seller (${user.sellerStatus || "pending"})`
                          : user?.role}
                      </span>
                    </div>

                    <div className="py-1">
                      <Link
                        href={dashboardHref}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#171918] hover:bg-[#F6F5F0]"
                      >
                        <LayoutDashboard className="h-4 w-4 text-[#0D5C46]" />
                        Dashboard
                      </Link>

                      {user?.role === "seller" && (
                        <Link
                          href="/dashboard/seller/listings"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#171918] hover:bg-[#F6F5F0]"
                        >
                          <Package className="h-4 w-4 text-[#0D5C46]" />
                          My Listings
                        </Link>
                      )}

                      <Link
                        href={ordersHref}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#171918] hover:bg-[#F6F5F0]"
                      >
                        <ShoppingBag className="h-4 w-4 text-[#0D5C46]" />
                        My Orders
                      </Link>

                      <Link
                        href={profileHref}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#171918] hover:bg-[#F6F5F0]"
                      >
                        <Settings className="h-4 w-4 text-[#0D5C46]" />
                        Profile Settings
                      </Link>
                    </div>

                    <div className="border-t border-[#EFECE4] pt-1">
                      <button
                        type="button"
                        onClick={async () => {
                          await logout();
                          router.push("/");
                        }}
                        className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2DFD5] bg-white text-[#171918] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E2DFD5] bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#767B77]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] pr-3 pl-9 text-sm text-[#171918] focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              />
            </div>
          </form>

          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium",
                    active
                      ? "bg-[#E7F2EE] font-semibold text-[#0D5C46]"
                      : "text-[#4E534F] hover:bg-[#F6F5F0]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {!isAuthenticated && (
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#EFECE4] pt-4 sm:hidden">
              <Link
                href="/login"
                className="rounded-lg border border-[#E2DFD5] py-2 text-center text-sm font-semibold text-[#171918]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-[#0D5C46] py-2 text-center text-sm font-semibold text-white"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
