"use client";

import { Loader2, Save } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAppAuth } from "@/components/auth/AuthContext";
import { apiFetch } from "@/lib/api";

export function ProfileSettingsForm({ isSeller = false }: { isSeller?: boolean }) {
  const { user, refreshUser } = useAppAuth();

  const [name, setName] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setProfileImage(user.profileImage || "");
      setPhone(user.phone || "");
      setAddress(user.address || "");
      setBusinessName(user.businessName || "");
      setBusinessDescription(user.businessDescription || "");
    }
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/api/users/me", {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({
          name: name.trim(),
          profileImage: profileImage.trim(),
          phone: phone.trim(),
          address: address.trim(),
          ...(isSeller
            ? {
                businessName: businessName.trim(),
                businessDescription: businessDescription.trim(),
              }
            : {}),
        }),
      });
      await refreshUser();
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-5 rounded-2xl border border-[#E2DFD5] bg-white p-6 sm:p-8"
    >
      <div className="flex items-center gap-4 border-b border-[#EFECE4] pb-5">
        <img
          src={
            profileImage ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(
              name || "U"
            )}&background=0D5C46&color=fff`
          }
          alt={name}
          className="h-16 w-16 rounded-xl object-cover bg-[#EFEDE6]"
        />
        <div>
          <p className="text-base font-bold text-[#171918]">{user?.email}</p>
          <p className="text-xs text-[#5C615E] capitalize">
            Account Role: {user?.role}
            {user?.role === "seller" && ` (${user?.sellerStatus})`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
            Phone Number
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
          Profile Image URL
        </label>
        <input
          type="url"
          value={profileImage}
          onChange={(e) => setProfileImage(e.target.value)}
          placeholder="https://..."
          className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
          Address / City
        </label>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
        />
      </div>

      {isSeller && (
        <div className="space-y-4 border-t border-[#EFECE4] pt-4">
          <h3 className="text-xs font-bold tracking-wider text-[#0D5C46] uppercase">
            Business Profile
          </h3>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
              Business / Store Name
            </label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
              Business Description
            </label>
            <textarea
              rows={3}
              value={businessDescription}
              onChange={(e) => setBusinessDescription(e.target.value)}
              className="w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] p-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-lg bg-[#0D5C46] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#094333] disabled:opacity-60"
      >
        {saving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        {saving ? "Saving..." : "Save Profile Changes"}
      </button>
    </form>
  );
}
