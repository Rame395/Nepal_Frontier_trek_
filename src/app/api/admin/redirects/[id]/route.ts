import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";
import {
  invalidateRedirectsCache,
  normalizeRedirectPath,
} from "@/lib/redirects-cache";

const redirectPatchSchema = z.object({
  sourcePath: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .refine(
      (p) => !p.startsWith("/admin") && !p.startsWith("/api"),
      "Cannot redirect /admin or /api paths"
    )
    .optional(),
  destinationPath: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine(
      (d) =>
        (d.startsWith("/") && !d.startsWith("//")) ||
        d.startsWith("https://") ||
        d.startsWith("http://"),
      "Destination must start with /, https://, or http://"
    )
    .optional(),
  statusCode: z.coerce
    .number()
    .int()
    .refine((c) => c === 301 || c === 302, "Status code must be 301 or 302")
    .optional(),
  isActive: z.boolean().optional(),
  note: z.string().trim().max(240).optional().nullable(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { permission: "seo:write" });
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ ok: false, error: "Invalid ID" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = redirectPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid redirect update",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.urlRedirect.update({
      where: { id },
      data: {
        ...(d.sourcePath !== undefined
          ? { sourcePath: normalizeRedirectPath(d.sourcePath) }
          : {}),
        ...(d.destinationPath !== undefined
          ? {
              destinationPath: d.destinationPath.startsWith("/")
                ? normalizeRedirectPath(d.destinationPath)
                : d.destinationPath,
            }
          : {}),
        ...(d.statusCode !== undefined ? { statusCode: d.statusCode } : {}),
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
        ...(d.note !== undefined ? { note: d.note || null } : {}),
      },
    });

    invalidateRedirectsCache();
    return NextResponse.json({ ok: true, redirect: updated });
  } catch (err) {
    console.error("PATCH /api/admin/redirects/[id] error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to update redirect rule." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { permission: "seo:write" });
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ ok: false, error: "Invalid ID" }, { status: 400 });
  }

  try {
    await prisma.urlRedirect.delete({ where: { id } });
    invalidateRedirectsCache();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/redirects/[id] error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to delete redirect rule." },
      { status: 500 }
    );
  }
}
