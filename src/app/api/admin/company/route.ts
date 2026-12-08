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

const optionalUrl = (max: number) =>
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

const heroSlideSchema = z.object({
  id: z.string().trim().min(1).max(80),
  image: z
    .string()
    .trim()
    .min(1, "Slide image is required")
    .max(300)
    .refine(safePathOrHttpUrl, "Image URL must start with https://, http://, or /"),
  mobileImage: optionalUrl(300),
  alt: z.string().trim().min(2).max(240),
  category: z.string().trim().min(1).max(80),
  availability: z.string().trim().min(1).max(120),
  title: z.string().trim().min(2, "Slide title is required").max(120),
  shortLabel: optionalText(60),
  elevation: z.string().trim().max(40).default(""),
  duration: optionalText(60),
  difficulty: optionalText(60),
  priceFrom: optionalText(60),
  href: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .refine(safePathOrHttpUrl, "Link href must start with /, https://, or http://"),
  mapX: z.number().min(0).max(1000).optional(),
  mapY: z.number().min(0).max(592).optional(),
  skyTone: z.enum(["light", "dark"]).optional().default("light"),
});

const companyPatchSchema = z.object({
  siteName: z.string().trim().min(2, "Company name is required").max(120),
  tagline: z.string().trim().min(2, "Tagline is required").max(200),
  footerDescription: z.string().trim().min(5).max(500),
  registrationNo: z.string().trim().min(2).max(200),
  contactEmail: z
    .string()
    .trim()
    .email("Valid contact email is required")
    .max(120),
  contactPhone: z.string().trim().min(4).max(60),
  whatsappNumber: z.string().trim().min(4).max(60),
  officeAddress: z.string().trim().min(3).max(200),
  officeHours: z.string().trim().min(2).max(120),
  australiaWhatsapp: optionalText(60),
  japanWhatsapp: optionalText(60),
  facebookUrl: optionalUrl(300),
  instagramUrl: optionalUrl(300),
  tiktokUrl: optionalUrl(300),
  youtubeUrl: optionalUrl(300),
  tripadvisorUrl: optionalUrl(300),
  announcementBanner: optionalText(280),
  announcementActive: z.boolean(),
  heroSlides: z.array(heroSlideSchema).min(1).max(8).optional(),
});

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "seo:write" });
  if (!auth.ok) return auth.response;

  const settings = await getAdminSiteSettings();
  return NextResponse.json({ ok: true, settings });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi(request, { permission: "seo:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = companyPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ||
            "Please check the company details and URLs.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const settings = await prisma.siteSetting.upsert({
      where: { id: "default" },
      update: {
        siteName: d.siteName,
        tagline: d.tagline,
        footerDescription: d.footerDescription,
        registrationNo: d.registrationNo,
        contactEmail: d.contactEmail,
        contactPhone: d.contactPhone,
        whatsappNumber: d.whatsappNumber,
        officeAddress: d.officeAddress,
        officeHours: d.officeHours,
        australiaWhatsapp: d.australiaWhatsapp ?? "",
        japanWhatsapp: d.japanWhatsapp ?? "",
        facebookUrl: d.facebookUrl ?? null,
        instagramUrl: d.instagramUrl ?? null,
        tiktokUrl: d.tiktokUrl ?? null,
        youtubeUrl: d.youtubeUrl ?? null,
        tripadvisorUrl: d.tripadvisorUrl ?? null,
        announcementBanner: d.announcementBanner ?? null,
        announcementActive: d.announcementActive,
        ...(d.heroSlides !== undefined ? { heroSlides: d.heroSlides } : {}),
      },
      create: {
        id: "default",
        siteName: d.siteName,
        tagline: d.tagline,
        footerDescription: d.footerDescription,
        registrationNo: d.registrationNo,
        contactEmail: d.contactEmail,
        contactPhone: d.contactPhone,
        whatsappNumber: d.whatsappNumber,
        officeAddress: d.officeAddress,
        officeHours: d.officeHours,
        australiaWhatsapp: d.australiaWhatsapp ?? "",
        japanWhatsapp: d.japanWhatsapp ?? "",
        facebookUrl: d.facebookUrl ?? null,
        instagramUrl: d.instagramUrl ?? null,
        tiktokUrl: d.tiktokUrl ?? null,
        youtubeUrl: d.youtubeUrl ?? null,
        tripadvisorUrl: d.tripadvisorUrl ?? null,
        announcementBanner: d.announcementBanner ?? null,
        announcementActive: d.announcementActive,
        ...(d.heroSlides !== undefined ? { heroSlides: d.heroSlides } : {}),
      },
    });

    revalidateSeoAndSettings(["/", "/contact", "/about", "/destinations", "/journal"]);

    return NextResponse.json({ ok: true, settings });
  } catch (err) {
    console.error("PATCH /api/admin/company failed:", err);
    const detail =
      process.env.NODE_ENV !== "production" && err instanceof Error
        ? err.message.split("\n")[0]?.slice(0, 180)
        : null;
    return NextResponse.json(
      {
        ok: false,
        error: detail
          ? `Could not save company & social settings (${detail}).`
          : "Could not save company & social settings.",
      },
      { status: 500 }
    );
  }
}
