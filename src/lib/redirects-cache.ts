import "server-only";
import prisma from "@/lib/prisma";

export interface CachedRedirectRule {
  id: string;
  sourcePath: string;
  destinationPath: string;
  statusCode: number;
}

const REDIRECT_CACHE_TTL_MS = 30_000;

interface RedirectCacheState {
  expiresAt: number;
  byPath: Map<string, CachedRedirectRule>;
  inFlight: Promise<Map<string, CachedRedirectRule>> | null;
}

const globalForRedirects = globalThis as unknown as {
  __nftRedirectsCache?: RedirectCacheState;
};

function getCacheState(): RedirectCacheState {
  if (!globalForRedirects.__nftRedirectsCache) {
    globalForRedirects.__nftRedirectsCache = {
      expiresAt: 0,
      byPath: new Map(),
      inFlight: null,
    };
  }
  return globalForRedirects.__nftRedirectsCache;
}

export function normalizeRedirectPath(rawPath: string): string {
  const trimmed = rawPath.trim();
  if (!trimmed) return "/";
  const withSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withSlash.length > 1 ? withSlash.replace(/\/+$/, "") : "/";
}

export function invalidateRedirectsCache(): void {
  const state = getCacheState();
  state.expiresAt = 0;
}

async function loadActiveRedirects(): Promise<Map<string, CachedRedirectRule>> {
  const state = getCacheState();
  const now = Date.now();
  if (now < state.expiresAt && state.byPath.size >= 0) {
    return state.byPath;
  }
  if (state.inFlight) {
    return state.inFlight;
  }

  state.inFlight = (async () => {
    try {
      const rows = await prisma.urlRedirect.findMany({
        where: { isActive: true },
        select: {
          id: true,
          sourcePath: true,
          destinationPath: true,
          statusCode: true,
        },
      });
      const nextMap = new Map<string, CachedRedirectRule>();
      for (const row of rows) {
        nextMap.set(normalizeRedirectPath(row.sourcePath).toLowerCase(), row);
      }
      state.byPath = nextMap;
      state.expiresAt = Date.now() + REDIRECT_CACHE_TTL_MS;
      return nextMap;
    } catch {
      // Back off briefly if DB is temporarily unreachable
      state.expiresAt = Date.now() + 5_000;
      return state.byPath;
    } finally {
      state.inFlight = null;
    }
  })();

  return state.inFlight;
}

export async function lookupActiveRedirect(
  pathname: string
): Promise<CachedRedirectRule | null> {
  const key = normalizeRedirectPath(pathname).toLowerCase();
  const map = await loadActiveRedirects();
  return map.get(key) ?? null;
}

export function recordRedirectHit(id: string): void {
  prisma.urlRedirect
    .update({
      where: { id },
      data: { hitCount: { increment: 1 } },
    })
    .catch(() => {});
}
