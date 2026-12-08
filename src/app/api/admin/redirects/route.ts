import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";
import {
  invalidateRedirectsCache,
  normalizeRedirectPath,
} from "@/lib/redirects-cache";

const redirectCreateSchema = z.object({
  sourcePath: z
    .string()
    .trim()
    .min(1, "Source path is required")
    .max(300)
    .refine(
      (p) => !p.startsWith("/admin") && !p.startsWith("/api"),
      "Cannot create redirects from /admin or /api paths"
    ),
  destinationPath: z
    .string()
    .trim()
    .min(1, "Destination path or URL is required")
    .max(500)
    .refine(
      (d) =>
        (d.startsWith("/") && !d.startsWith("//")) ||
        d.startsWith("https://") ||
        d.startsWith("http://"),
      "Destination must start with /, https://, or http://"
    ),
  statusCode: z.coerce
    .number()
    .int()
    .refine((c) => c === 301 || c === 302, "Status code must be 301 or 302")
    .default(301),
  isActive: z.boolean().optional().default(true),
  note: z.string().trim().max(240).optional().nullable(),
});

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "seo:write" });
  if (!auth.ok) return auth.response;

  const redirects = await prisma.urlRedirect.findMany({
    orderBy: [{ createdAt: "desc" }],
  });

  return NextResponse.json({ ok: true, redirects });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request, { permission: "seo:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = redirectCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid redirect rule",
        },
        { status: 400 }
      );
    }

    const sourcePath = normalizeRedirectPath(parsed.data.sourcePath);
    const destinationPath = parsed.data.destinationPath.startsWith("/")
      ? normalizeRedirectPath(parsed.data.destinationPath)
      : parsed.data.destinationPath;

    if (sourcePath.toLowerCase() === destinationPath.toLowerCase()) {
      return NextResponse.json(
        { ok: false, error: "Source and destination cannot be identical." },
        { status: 400 }
      );
    }

    const created = await prisma.urlRedirect.create({
      data: {
        sourcePath,
        destinationPath,
        statusCode: parsed.data.statusCode,
        isActive: parsed.data.isActive,
        note: parsed.data.note || null,
      },
    });

    invalidateRedirectsCache();
    return NextResponse.json({ ok: true, redirect: created }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("Unique constraint")) {
      return NextResponse.json(
        { ok: false, error: "A redirect rule for that source path already exists." },
        { status: 409 }
      );
    }
    console.error("POST /api/admin/redirects error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to create redirect rule right now." },
      { status: 500 }
    );
  }
}
