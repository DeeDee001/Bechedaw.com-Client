"use client";

import { Eye, EyeOff, Loader2, ShoppingBag, Store, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAppAuth } from "@/components/auth/AuthContext";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { signUp } from "@/lib/auth-client";
import { validatePasswordStrength } from "@/lib/utils";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser } = useAppAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [intent, setIntent] = useState<"user" | "seller">("user");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (name.trim().length < 2) {
      setErrorMsg("Full name must be at least 2 characters.");
      return;
    }

    const pwError = validatePasswordStrength(password);
    if (pwError) {
      setErrorMsg(pwError);
      return;
    }

    if (intent === "seller" && businessName.trim().length < 2) {
      setErrorMsg("Please provide your store or business name.");
      return;
    }

    setLoading(true);
    try {
      const payload: Record<string, unknown> = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: profileImage.trim() || undefined,
        profileImage: profileImage.trim(),
        phone: phone.trim(),
        address: address.trim(),
        role: intent,
        businessName: intent === "seller" ? businessName.trim() : "",
        businessDescription:
          intent === "seller" ? businessDescription.trim() : "",
      };

      const { error } = await signUp.email(
        payload as Parameters<typeof signUp.email>[0]
      );

      if (error) {
        setErrorMsg(error.message || "Registration failed.");
        toast.error(error.message || "Registration failed");
        return;
      }

      await refreshUser();
      if (intent === "seller") {
        toast.success(
          "Seller account created! It is currently pending admin approval."
        );
        router.push("/dashboard/seller");
      } else {
        toast.success("Account created successfully!");
        router.push("/dashboard/user");
      }
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not complete registration.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <div className="rounded-2xl border border-[#E2DFD5] bg-white p-7 shadow-xs sm:p-9">
        <BrandLogo />
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-[#171918]">
          Create your Bechedaw.com account
        </h1>
        <p className="mt-1 text-sm text-[#5C615E]">
          Choose whether you want to buy or sell pre-owned goods.
        </p>

        {/* Role Selector */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setIntent("user")}
            className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
              intent === "user"
                ? "border-[#0D5C46] bg-[#E7F2EE]/60"
                : "border-[#E2DFD5] bg-[#F6F5F0] hover:bg-white"
            }`}
          >
            <ShoppingBag
              className={`h-5 w-5 ${
                intent === "user" ? "text-[#0D5C46]" : "text-[#5C615E]"
              }`}
            />
            <span className="mt-2 text-sm font-bold text-[#171918]">
              I want to Buy
            </span>
            <span className="mt-0.5 text-xs text-[#5C615E]">
              Active immediately
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIntent("seller")}
            className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
              intent === "seller"
                ? "border-[#D95D24] bg-[#D95D24]/10"
                : "border-[#E2DFD5] bg-[#F6F5F0] hover:bg-white"
            }`}
          >
            <Store
              className={`h-5 w-5 ${
                intent === "seller" ? "text-[#D95D24]" : "text-[#5C615E]"
              }`}
            />
            <span className="mt-2 text-sm font-bold text-[#171918]">
              I want to Sell
            </span>
            <span className="mt-0.5 text-xs text-[#5C615E]">
              Requires admin approval
            </span>
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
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
                placeholder="e.g. Nusrat Jahan"
                className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
              Password *
            </label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
                className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] pr-10 pl-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#767B77]"
              >
                {showPass ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            <p className="mt-1 text-[11px] text-[#767B77]">
              Must be at least 6 characters with at least one uppercase and one
              lowercase letter.
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
              Profile Image URL *
            </label>
            <input
              type="url"
              required
              value={profileImage}
              onChange={(e) => setProfileImage(e.target.value)}
              placeholder="https://images.unsplash.com/photo-..."
              className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 17..."
                className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
                City / Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Dhaka, Bangladesh"
                className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {intent === "seller" && (
            <div className="space-y-3 rounded-xl border border-[#D95D24]/30 bg-[#D95D24]/5 p-4">
              <p className="text-xs font-bold text-[#D95D24] uppercase">
                Seller Store Details
              </p>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4E534F]">
                  Business / Store Name *
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Dhaka Tech Resale"
                  className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-white px-3 text-sm focus:border-[#0D5C46] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4E534F]">
                  What do you plan to sell?
                </label>
                <textarea
                  rows={2}
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  placeholder="Briefly describe the pre-owned products you sell..."
                  className="w-full rounded-lg border border-[#E2DFD5] bg-white p-2.5 text-sm focus:border-[#0D5C46] focus:outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0D5C46] text-sm font-bold text-white transition hover:bg-[#094333] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#5C615E]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-bold text-[#0D5C46] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
