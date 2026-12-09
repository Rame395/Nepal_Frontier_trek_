const DEFAULT_ADMIN_PORTAL_SLUG = "admin";

/**
 * Returns the configurable URL segment for the admin sign-in portal.
 * Defaults to "admin"; override via ADMIN_PORTAL_SLUG in .env if desired.
 */
export function getAdminPortalSlug(): string {
  const raw = (process.env.ADMIN_PORTAL_SLUG || "")
    .trim()
    .replace(/^\/+|\/+$/g, "");
  if (/^[a-zA-Z0-9_-]{3,64}$/.test(raw)) {
    return raw;
  }
  return DEFAULT_ADMIN_PORTAL_SLUG;
}

export function getAdminPortalBasePath(): string {
  return `/${getAdminPortalSlug()}`;
}
