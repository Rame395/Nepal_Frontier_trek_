import "server-only";
import { NextResponse } from "next/server";
import { checkRateLimit } from "./rate-limit";
import { getClientIp } from "./request";

export async function enforceIpRateLimit(
  request: Request,
  scope: string,
  maxAttempts: number,
  windowMs: number,
  message = "Too many requests. Please wait a few minutes and try again."
): Promise<NextResponse | null> {
  const ipAddress = getClientIp(request);
  const rl = await checkRateLimit(
    `${scope}_ip:${ipAddress}`,
    maxAttempts,
    windowMs,
    windowMs,
    { failClosed: true }
  );
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: message },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSec) },
      }
    );
  }
  return null;
}

export async function enforceEmailRateLimit(
  email: string,
  scope: string,
  maxAttempts: number,
  windowMs: number,
  message = "Too many requests for this email. Please wait a few minutes and try again."
): Promise<NextResponse | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  const rl = await checkRateLimit(
    `${scope}_email:${normalized}`,
    maxAttempts,
    windowMs,
    windowMs,
    { failClosed: true }
  );
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: message },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSec) },
      }
    );
  }
  return null;
}

export function isHoneypotTriggered(body: unknown): boolean {
  if (!body || typeof body !== "object") return false;
  const record = body as Record<string, unknown>;
  for (const field of ["website", "companyWebsite", "hp"]) {
    const val = record[field];
    if (typeof val === "string" && val.trim().length > 0) {
      return true;
    }
  }
  return false;
}

export function honeypotFakeSuccess(extra?: Record<string, unknown>) {
  return NextResponse.json(
    {
      ok: true,
      reference: "NFT-ACK",
      ...extra,
    },
    { status: 200 }
  );
}
