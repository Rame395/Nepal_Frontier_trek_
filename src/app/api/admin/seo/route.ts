import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getAdminSiteSettings } from "@/lib/data";
import { requireAdminApi } from "@/lib/auth/guards";
import { revalidateSeoAndSettings } from "@/lib/admin-cache";

const optionalText = (max: number) =>
  z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? null : val),
    z.string().trim().max(max).nullable().optional()
  );

const safePathOrHttpUrl = (val: string) =>
  val.startsWith("https://") ||
  val.startsWith("http://") ||
  (val.startsWith("/") && !val.startsWith("//"));

const optionalSafeUrl = (max: number) =>
  z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? null : val),
    z
      .string()
      .trim()
      .max(max)
      .refine(safePathOrHttpUrl, "URL must start with https://, http://, or /")
      .nullable()
      .optional()
  );

const optionalPattern = (max: number, regex: RegExp, msg: string) =>
  z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? null : val),
    z.string().trim().max(max).regex(regex, msg).nullable().optional()
  );

const settingsPatchSchema = z.object({
  type: z.literal("settings"),
  defaultMetaTitle: z.string().trim().min(5).max(160),
  defaultMetaDescription: z.string().trim().min(10).max(320),
  defaultOgImage: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .refine(safePathOrHttpUrl, "Default OG image must start with https://, http://, or /"),
  googleSiteVerification: optionalText(160),
  bingSiteVerification: optionalText(160),
  gaMeasurementId: optionalPattern(
    60,
    /^(G|AW|DC|UA)-[A-Z0-9-]+$/i,
    "Invalid GA Measurement ID format (e.g. G-XXXXXXXXXX)"
  ),
  gtmContainerId: optionalPattern(
    60,
    /^GTM-[A-Z0-9]+$/i,
    "Invalid GTM Container ID format (e.g. GTM-XXXXXXX)"
  ),
  facebookPixelId: optionalPattern(
    60,
    /^\d{8,24}$/,
    "Facebook Pixel ID must contain 8-24 digits"
  ),
});

const pageSeoPatchSchema = z.object({
  type: z.literal("pageSeo"),
  routePath: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .refine((p) => p.startsWith("/"), "Route path must start with '/'"),
  pageLabel: z.string().trim().min(1).max(120),
  metaTitle: z.string().trim().min(3).max(160),
  metaDescription: z.string().trim().min(10).max(320),
  metaKeywords: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  ogTitle: optionalText(160),
  ogDescription: optionalText(320),
  ogImage: optionalSafeUrl(300),
  canonicalUrl: optionalSafeUrl(300),
  noIndex: z.boolean().default(false),
});

const seoPatchSchema = z.discriminatedUnion("type", [
  settingsPatchSchema,
  pageSeoPatchSchema,
]);

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "seo:write" });
  if (!auth.ok) return auth.response;

  const [settings, pageSeos] = await Promise.all([
    getAdminSiteSettings(),
    prisma.pageSeo.findMany({ orderBy: { routePath: "asc" } }),
  ]);

  return NextResponse.json({ ok: true, settings, pageSeos });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi(request, { permission: "seo:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = seoPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid SEO payload",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;

    if (d.type === "settings") {
      const settings = await prisma.siteSetting.upsert({
        where: { id: "default" },
        update: {
          defaultMetaTitle: d.defaultMetaTitle,
          defaultMetaDescription: d.defaultMetaDescription,
          defaultOgImage: d.defaultOgImage,
          googleSiteVerification: d.googleSiteVerification ?? null,
          bingSiteVerification: d.bingSiteVerification ?? null,
          gaMeasurementId: d.gaMeasurementId ?? null,
          gtmContainerId: d.gtmContainerId ?? null,
          facebookPixelId: d.facebookPixelId ?? null,
        },
        create: {
          id: "default",
          defaultMetaTitle: d.defaultMetaTitle,
          defaultMetaDescription: d.defaultMetaDescription,
          defaultOgImage: d.defaultOgImage,
          googleSiteVerification: d.googleSiteVerification ?? null,
          bingSiteVerification: d.bingSiteVerification ?? null,
          gaMeasurementId: d.gaMeasurementId ?? null,
          gtmContainerId: d.gtmContainerId ?? null,
          facebookPixelId: d.facebookPixelId ?? null,
        },
      });

      revalidateSeoAndSettings();
      return NextResponse.json({ ok: true, settings });
    }

    const pageSeo = await prisma.pageSeo.upsert({
      where: { routePath: d.routePath },
      update: {
        pageLabel: d.pageLabel,
        metaTitle: d.metaTitle,
        metaDescription: d.metaDescription,
        metaKeywords: d.metaKeywords,
        ogTitle: d.ogTitle ?? null,
        ogDescription: d.ogDescription ?? null,
        ogImage: d.ogImage ?? null,
        canonicalUrl: d.canonicalUrl ?? null,
        noIndex: d.noIndex,
      },
      create: {
        routePath: d.routePath,
        pageLabel: d.pageLabel,
        metaTitle: d.metaTitle,
        metaDescription: d.metaDescription,
        metaKeywords: d.metaKeywords,
        ogTitle: d.ogTitle ?? null,
        ogDescription: d.ogDescription ?? null,
        ogImage: d.ogImage ?? null,
        canonicalUrl: d.canonicalUrl ?? null,
        noIndex: d.noIndex,
      },
    });

    revalidateSeoAndSettings([d.routePath]);
    return NextResponse.json({ ok: true, pageSeo });
  } catch (err) {
    console.error("PATCH /api/admin/seo error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to save SEO settings right now" },
      { status: 500 }
    );
  }
}
