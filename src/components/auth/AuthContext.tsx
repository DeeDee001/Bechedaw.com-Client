"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { apiFetch, clearCachedJwt } from "@/lib/api";
import { signOut, useSession } from "@/lib/auth-client";
import type { SellerStatus, UserRole } from "@/types";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  profileImage: string;
  phone: string;
  address: string;
  role: UserRole;
  sellerStatus: SellerStatus | null;
  businessName: string;
  businessDescription: string;
  isBanned: boolean;
  wishlist: string[];
}

interface AuthContextValue {
  user: AppUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  refreshUser: () => Promise<void>;
  toggleWishlist: (listingId: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  refreshUser: async () => {},
  toggleWishlist: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = useSession();
  const [user, setUser] = useState<AppUser | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const loadBackendProfile = useCallback(async () => {
    if (!session?.user) {
      setUser(null);
      return;
    }

    const sessionUser = session.user as Record<string, unknown>;
    const fallbackUser: AppUser = {
      id: String(sessionUser.id || ""),
      name: String(sessionUser.name || "User"),
      email: String(sessionUser.email || ""),
      profileImage: String(
        sessionUser.profileImage || sessionUser.image || ""
      ),
      phone: String(sessionUser.phone || ""),
      address: String(sessionUser.address || ""),
      role: (sessionUser.role as UserRole) || "user",
      sellerStatus: (sessionUser.sellerStatus as SellerStatus) || null,
      businessName: String(sessionUser.businessName || ""),
      businessDescription: String(sessionUser.businessDescription || ""),
      isBanned: Boolean(sessionUser.isBanned),
      wishlist: Array.isArray(sessionUser.wishlist)
        ? (sessionUser.wishlist as string[])
        : [],
    };

    setProfileLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; data: AppUser }>(
        "/api/users/me",
        { auth: true }
      );
      if (res?.data) {
        setUser(res.data);
      } else {
        setUser(fallbackUser);
      }
    } catch {
      setUser(fallbackUser);
    } finally {
      setProfileLoading(false);
    }
  }, [session?.user]);

  useEffect(() => {
    if (!isPending) {
      if (session?.user) {
        loadBackendProfile();
      } else {
        clearCachedJwt();
        setUser(null);
      }
    }
  }, [isPending, session?.user, loadBackendProfile]);

  const toggleWishlist = useCallback(
    async (listingId: string) => {
      if (!user) {
        toast.error("Please login to save listings to your wishlist");
        return;
      }
      try {
        const res = await apiFetch<{
          success: boolean;
          saved: boolean;
          message: string;
        }>(`/api/users/me/wishlist/${listingId}`, {
          method: "POST",
          auth: true,
        });
        setUser((prev) => {
          if (!prev) return prev;
          const nextWishlist = res.saved
            ? Array.from(new Set([...prev.wishlist, listingId]))
            : prev.wishlist.filter((id) => id !== listingId);
          return { ...prev, wishlist: nextWishlist };
        });
        toast.success(res.message);
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to update wishlist"
        );
      }
    },
    [user]
  );

  const logout = useCallback(async () => {
    clearCachedJwt();
    await signOut();
    setUser(null);
    toast.success("Signed out successfully");
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: isPending || (Boolean(session?.user) && !user && profileLoading),
        isAuthenticated: Boolean(session?.user),
        refreshUser: loadBackendProfile,
        toggleWishlist,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAppAuth() {
  return useContext(AuthContext);
}
