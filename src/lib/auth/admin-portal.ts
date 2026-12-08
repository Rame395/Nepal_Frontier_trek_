const DEFAULT_ADMIN_PORTAL_SLUG = "nft-command-7k9x2m";

/**
 * Returns the configurable, non-predictable URL segment for the admin sign-in portal.
 * Override via ADMIN_PORTAL_SLUG in .env (8-64 alphanumeric, dash, or underscore chars).
 */
export function getAdminPortalSlug(): string {
  const raw = (process.env.ADMIN_PORTAL_SLUG || "")
    .trim()
    .replace(/^\/+|\/+$/g, "");
  if (/^[a-zA-Z0-9_-]{8,64}$/.test(raw) && raw.toLowerCase() !== "admin") {
    return raw;
  }
  return DEFAULT_ADMIN_PORTAL_SLUG;
}

export function getAdminPortalBasePath(): string {
  return `/${getAdminPortalSlug()}`;
}
