"use client";

import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAppAuth } from "@/components/auth/AuthContext";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { authClient, signIn } from "@/lib/auth-client";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "";
  const { refreshUser } = useAppAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email.trim() || !password) {
      setErrorMsg("Please enter both your email and password.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        setErrorMsg(error.message || "Invalid email or password.");
        toast.error(error.message || "Invalid credentials");
        return;
      }

      await refreshUser();
      toast.success("Welcome back to Bechedaw.com!");
      router.push(redirect || "/");
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Unable to sign in right now.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: redirect || "/",
      });
    } catch {
      toast.error(
        "Google sign-in is not configured in environment variables yet."
      );
    }
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-2xl border border-[#E2DFD5] bg-white p-7 shadow-xs sm:p-8">
        <div className="mb-6">
          <BrandLogo />
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-[#171918]">
            Sign in to your account
          </h1>
          <p className="mt-1 text-sm text-[#5C615E]">
            Access your orders, saved items, or seller dashboard.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm text-[#171918] focus:border-[#0D5C46] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
              Password
            </label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] pr-10 pl-3 text-sm text-[#171918] focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#767B77] hover:text-[#171918]"
              >
                {showPass ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0D5C46] text-sm font-bold text-white transition hover:bg-[#094333] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E2DFD5]" />
          <span className="text-[11px] font-semibold text-[#767B77] uppercase">
            Or
          </span>
          <div className="h-px flex-1 bg-[#E2DFD5]" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#E2DFD5] bg-white text-sm font-semibold text-[#171918] transition hover:bg-[#F6F5F0]"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          Continue with Google
        </button>

        <p className="mt-6 text-center text-sm text-[#5C615E]">
          New to Bechedaw.com?{" "}
          <Link
            href="/register"
            className="font-bold text-[#0D5C46] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <LoginFormInner />
    </Suspense>
  );
}
