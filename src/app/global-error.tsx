"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  useEffect(() => {
    console.error("[Global Error Boundary]", error);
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
    <html lang="en">
      <head>
        <title>Page Recovery | Nepal Frontier Trek</title>
      </head>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          backgroundColor: "#faf8f4",
          color: "#102019",
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "480px",
            backgroundColor: "#ffffff",
            border: "1px solid #e3ddd3",
            borderRadius: "20px",
            padding: "36px 28px",
            textAlign: "center",
            boxShadow: "0 14px 40px -14px rgba(9, 30, 21, 0.12)",
          }}
        >
          <p
            style={{
              margin: "0 0 8px",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#f7841e",
            }}
          >
            Nepal Frontier Trek
          </p>
          <h1
            style={{
              margin: "0 0 12px",
              fontSize: "26px",
              fontWeight: 700,
              color: "#091e15",
            }}
          >
            This page couldn&apos;t load
          </h1>
          <p
            style={{
              margin: "0 0 24px",
              fontSize: "14px",
              lineHeight: 1.6,
              color: "#57534e",
            }}
          >
            A temporary display error interrupted loading. Reload the page to
            try again, or return to the homepage.
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "12px",
            }}
          >
            <button
              type="button"
              onClick={handleRetry}
              style={{
                backgroundColor: "#f7841e",
                color: "#ffffff",
                border: "none",
                borderRadius: "9999px",
                padding: "10px 22px",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Reload Page
            </button>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{
                backgroundColor: "#faf8f4",
                color: "#102019",
                border: "1px solid #e3ddd3",
                borderRadius: "9999px",
                padding: "10px 20px",
                fontSize: "14px",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Go Home
            </a>
          </div>
          {digest && (
            <p
              style={{
                margin: "18px 0 0",
                fontSize: "11px",
                fontFamily: "monospace",
                color: "#8a837a",
              }}
            >
              Ref: {digest}
            </p>
          )}
        </div>
      </body>
    </html>
  );
}
