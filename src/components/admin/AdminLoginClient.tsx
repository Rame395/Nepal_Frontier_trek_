"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import TurnstileWidget from "@/components/auth/TurnstileWidget";

function AdminLoginForm({ portalBase }: { portalBase: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await authFetch("/api/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email,
          password,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        nextStep?: "mfa_setup" | "mfa_verify" | "done";
      };

      if (!res.ok || !json.ok) {
        setError(json.error || "Invalid email or password");
        return;
      }

      const qs = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";
      if (json.nextStep === "mfa_setup") {
        router.push(`/admin/mfa-setup${qs}`);
      } else if (json.nextStep === "mfa_verify") {
        router.push(`/admin/mfa-verify${qs}`);
      } else {
        router.push(nextPath.startsWith("/admin") ? nextPath : "/admin");
      }
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="admin-email"
          className="block text-xs font-semibold uppercase tracking-wider text-[#102019]"
        >
          Administrator Email
        </label>
        <input
          id="admin-email"
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@nepalfrontiertrek.com"
          className="w-full rounded-none border border-[#d2cec4] bg-white px-4 py-3 text-sm text-[#102019] placeholder:text-[#4e5e56]/75 focus:border-[#f7841e] focus:outline-none focus:ring-2 focus:ring-[#f7841e]/15"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="admin-password"
            className="block text-xs font-semibold uppercase tracking-wider text-[#102019]"
          >
            Password
          </label>
          <Link
            href={`${portalBase}/forgot-password`}
            className="text-xs font-semibold text-[#f7841e] hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className="w-full rounded-none border border-[#d2cec4] bg-white px-4 py-3 pr-11 text-sm text-[#102019] placeholder:text-[#4e5e56]/75 focus:border-[#f7841e] focus:outline-none focus:ring-2 focus:ring-[#f7841e]/15"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#4e5e56]/75 hover:text-[#102019] cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <TurnstileWidget theme="light" onToken={setTurnstileToken} />

      <button
        type="submit"
        disabled={submitting}
        className="w-full flex items-center justify-center gap-2 rounded-[4px] bg-[#f7841e] hover:bg-[#de7110] px-5 py-3 text-sm font-semibold text-white transition-colors disabled:opacity-60 cursor-pointer shadow-sm"
      >
        <Lock className="h-4 w-4" />
        <span>{submitting ? "Signing In..." : "Sign In"}</span>
      </button>
    </form>
  );
}

export default function AdminLoginClient({
  portalBase,
}: {
  portalBase: string;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#f7f6f2] bg-[radial-gradient(ellipse_at_top,_rgba(247,132,30,0.08),_transparent_55%)]">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <div className="mx-auto inline-flex items-center justify-center rounded-[6px] bg-[#102019] px-5 py-3 shadow-md border border-[#113224]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/nepal-frontier-trek-logo-light.png"
              alt="Nepal Frontier Trek"
              className="h-9 w-auto object-contain"
            />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#f7841e]">
            Nepal Frontier Trek · Operations
          </p>
          <h1 className="font-heading font-bold text-3xl text-[#102019] tracking-tight">
            Administrator Sign In
          </h1>
          <p className="text-sm text-[#4e5e56]">
            Hardware-grade session isolation with mandatory Two-Factor Authentication.
          </p>
        </div>

        <div className="rounded-2xl border border-[#e2dfd7] bg-white p-6 sm:p-8 shadow-lg">
          <Suspense
            fallback={
              <div className="py-12 text-center text-sm font-medium text-[#f7841e]">
                Loading secure portal...
              </div>
            }
          >
            <AdminLoginForm portalBase={portalBase} />
          </Suspense>
        </div>

        <div className="flex items-center justify-between px-2 text-xs text-[#4e5e56]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <ShieldCheck className="h-4 w-4 text-[#f7841e]" />
            Isolated Admin Boundary
          </span>
          <Link
            href="/"
            className="font-semibold text-[#f7841e] hover:underline transition-colors"
          >
            ← Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
