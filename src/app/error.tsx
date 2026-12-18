"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, Compass, Home, RefreshCw } from "lucide-react";

export default function RouteError({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  useEffect(() => {
    console.error("[Route Error Boundary]", error);
  }, [error]);

  const digest =
    error instanceof Error &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string"
      ? (error as { digest: string }).digest
      : null;

  const handleRetry = () => {
    if (typeof retry === "function") {
      retry();
    } else if (typeof reset === "function") {
      reset();
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="min-h-[70vh] bg-[#faf8f4] text-[#102019] flex items-center justify-center px-4 py-24">
      <div className="w-full max-w-lg rounded-[20px] border border-[#e3ddd3] bg-white p-7 sm:p-9 shadow-[0_14px_40px_-14px_rgba(9,30,21,0.12)] text-center space-y-5">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#f7841e]/12 text-[#f7841e]">
          <AlertTriangle className="h-6 w-6" />
        </div>

        <div className="space-y-2">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7841e]">
            Temporary Hiccup
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#091e15]">
            This page hit a snag
          </h1>
          <p className="text-sm leading-relaxed text-[#57534e]">
            We couldn&apos;t finish loading this expedition page just now.
            Please try again, or continue exploring our Himalayan routes.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-2 rounded-full bg-[#f7841e] hover:bg-[#e0700e] px-5 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 rounded-full border border-[#e3ddd3] bg-[#faf8f4] hover:border-[#091e15]/35 px-4 py-2.5 text-sm font-semibold text-[#102019] transition-colors"
          >
            <Compass className="h-4 w-4 text-[#f7841e]" />
            Browse Destinations
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-transparent hover:bg-stone-100 px-4 py-2.5 text-sm font-medium text-[#57534e] transition-colors"
          >
            <Home className="h-4 w-4" />
            Home
          </Link>
        </div>

        {digest && (
          <p className="pt-2 font-mono text-[11px] text-[#8a837a]">
            Ref: {digest}
          </p>
        )}
      </div>
    </div>
  );
}
