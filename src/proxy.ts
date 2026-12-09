import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getAdminPortalBasePath } from "@/lib/auth/admin-portal";
import { lookupActiveRedirect, recordRedirectHit } from "@/lib/redirects-cache";

const ADMIN_PUBLIC_AUTH_PATHS = new Set([
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password",
  "/admin/mfa-setup",
  "/admin/mfa-verify",
]);

const STATIC_EXT_REGEX =
  /\.(?:png|jpe?g|webp|avif|gif|svg|ico|css|js|map|woff2?|ttf|eot|mp4|webm|mp3|ogg|pdf|xml|txt)$/i;

function generateRandomHex(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hasAdminCookie(request: NextRequest): boolean {
  return (
    request.cookies.has("__Host-bha_admin_session") ||
    request.cookies.has("bha_admin_session")
  );
}

function hasCustomerCookie(request: NextRequest): boolean {
  return (
    request.cookies.has("__Host-bha_customer_session") ||
    request.cookies.has("bha_customer_session")
  );
}

function isHttpsProductionRequest(request: NextRequest): boolean {
  if (process.env.NODE_ENV !== "production") return false;
  const proto =
    request.headers.get("x-forwarded-proto") ||
    request.nextUrl.protocol.replace(":", "");
  return (
    proto === "https" &&
    (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://")
  );
}

function applyCsrfCookieIfMissing(
  request: NextRequest,
  response: NextResponse
): void {
  if (request.method !== "GET" || request.nextUrl.pathname.startsWith("/api/")) {
    return;
  }
  if (request.cookies.get("bha_csrf")?.value) {
    return;
  }
  response.cookies.set("bha_csrf", generateRandomHex(32), {
    httpOnly: false,
    secure: isHttpsProductionRequest(request),
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const portalBase = getAdminPortalBasePath();

  // Optional custom admin portal prefix if ADMIN_PORTAL_SLUG is overridden
  if (portalBase !== "/admin") {
    if (pathname === portalBase || pathname === `${portalBase}/login`) {
      const res = NextResponse.rewrite(new URL(`/admin/login${search}`, request.url));
      applyCsrfCookieIfMissing(request, res);
      return res;
    }
    if (pathname === `${portalBase}/forgot-password`) {
      const res = NextResponse.rewrite(
        new URL(`/admin/forgot-password${search}`, request.url)
      );
      applyCsrfCookieIfMissing(request, res);
      return res;
    }
    if (pathname === `${portalBase}/reset-password`) {
      const res = NextResponse.rewrite(
        new URL(`/admin/reset-password${search}`, request.url)
      );
      applyCsrfCookieIfMissing(request, res);
      return res;
    }
  }

  // Redirect unauthenticated /admin requests cleanly to /admin/login
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!ADMIN_PUBLIC_AUTH_PATHS.has(pathname) && !hasAdminCookie(request)) {
      const loginUrl = new URL("/admin/login", request.url);
      if (pathname !== "/admin") {
        loginUrl.searchParams.set("next", `${pathname}${search}`);
      }
      const redirectResponse = NextResponse.redirect(loginUrl);
      applyCsrfCookieIfMissing(request, redirectResponse);
      return redirectResponse;
    }
  }

  if (pathname.startsWith("/account")) {
    if (!hasCustomerCookie(request)) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      const redirectResponse = NextResponse.redirect(loginUrl);
      applyCsrfCookieIfMissing(request, redirectResponse);
      return redirectResponse;
    }
  }

  // Dynamic 301/302 Redirect Manager lookup (30s in-memory cache; skip API & static paths)
  if (
    (request.method === "GET" || request.method === "HEAD") &&
    !pathname.startsWith("/api/") &&
    !pathname.startsWith("/_next/") &&
    !pathname.startsWith("/admin") &&
    !pathname.startsWith(portalBase) &&
    !pathname.startsWith("/images/") &&
    !pathname.startsWith("/videos/") &&
    !pathname.startsWith("/audio/") &&
    !STATIC_EXT_REGEX.test(pathname)
  ) {
    const rule = await lookupActiveRedirect(pathname);
    if (rule) {
      recordRedirectHit(rule.id);
      const targetUrl = rule.destinationPath.startsWith("http")
        ? rule.destinationPath
        : new URL(`${rule.destinationPath}${search}`, request.url);
      return NextResponse.redirect(targetUrl, rule.statusCode === 302 ? 302 : 301);
    }
  }

  const response = NextResponse.next();
  applyCsrfCookieIfMissing(request, response);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images/|videos/|audio/).*)",
  ],
};
