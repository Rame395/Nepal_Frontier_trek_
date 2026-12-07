"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, MailCheck, ShieldAlert } from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import TurnstileWidget from "@/components/auth/TurnstileWidget";

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await authFetch("/api/admin/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({
          email,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.error || "Unable to process request.");
        return;
      }
      setSentMessage(
        json.message ||
          "If an active administrator account matches that email, reset instructions have been sent."
      );
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#f7f6f2] bg-[radial-gradient(ellipse_at_top,_rgba(247,132,30,0.08),_transparent_55%)]">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#102019] text-[#f7841e] shadow-md">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#f7841e]">
            Admin Recovery
          </p>
          <h1 className="font-heading font-bold text-3xl text-[#102019]">
            Reset Admin Password
          </h1>
          <p className="text-sm text-[#4e5e56]">
            Single-use recovery links expire in 30 minutes and sign out all active sessions.
          </p>
        </div>

        <div className="rounded-2xl border border-[#e2dfd7] bg-white p-6 sm:p-8 shadow-lg">
          {sentMessage ? (
            <div className="space-y-4 text-center py-4">
              <MailCheck className="h-10 w-10 text-emerald-600 mx-auto" />
              <p className="text-sm text-[#102019] font-medium">{sentMessage}</p>
              <p className="text-xs text-[#4e5e56]">
                (In local development without SMTP, inspect your server console logs for the reset URL.)
              </p>
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#f7841e] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                Return to Admin Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="forgot-admin-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#102019]"
                >
                  Administrator Email
                </label>
                <input
                  id="forgot-admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@nepalfrontiertrek.com"
                  className="w-full rounded-none border border-[#d2cec4] bg-white px-4 py-3 text-sm text-[#102019] placeholder:text-[#4e5e56]/75 focus:border-[#f7841e] focus:outline-none focus:ring-2 focus:ring-[#f7841e]/15"
                />
              </div>

              <TurnstileWidget theme="light" onToken={setTurnstileToken} />

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#f7841e] hover:bg-[#de7110] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60 cursor-pointer shadow-sm"
              >
                {submitting ? "Sending..." : "Send Recovery Link"}
              </button>

              <div className="text-center">
                <Link
                  href="/admin/login"
                  className="text-xs font-semibold text-[#f7841e] hover:underline"
                >
                  ← Back to Admin Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
