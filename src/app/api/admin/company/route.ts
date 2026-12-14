import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getAdminSiteSettings } from "@/lib/data";
import { requireAdminApi } from "@/lib/auth/guards";
import { revalidateSeoAndSettings } from "@/lib/admin-cache";

const optionalText = () =>
  z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? null : val),
    z.string().trim().nullable().optional()
  );

const safePathOrHttpUrl = (val: string) =>
  val.startsWith("https://") ||
  val.startsWith("http://") ||
  (val.startsWith("/") && !val.startsWith("//"));

const optionalUrl = () =>
  z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? null : val),
    z
      .string()
      .trim()
      .refine(safePathOrHttpUrl, "URL must start with https://, http://, or /")
      .nullable()
      .optional()
  );

const heroSlideSchema = z.object({
  id: z.string().trim().min(1),
  image: z
    .string()
    .trim()
    .min(1, "Slide image is required")
    .refine(safePathOrHttpUrl, "Image URL must start with https://, http://, or /"),
  mobileImage: optionalUrl(),
  alt: z.string().trim().min(2),
  category: z.string().trim().min(1),
  availability: z.string().trim().min(1),
  title: z.string().trim().min(2, "Slide title is required"),
  shortLabel: optionalText(),
  elevation: z.string().trim().default(""),
  duration: optionalText(),
  difficulty: optionalText(),
  priceFrom: optionalText(),
  href: z
    .string()
    .trim()
    .min(1)
    .refine(safePathOrHttpUrl, "Link href must start with /, https://, or http://"),
  mapX: z.number().min(0).max(1000).optional(),
  mapY: z.number().min(0).max(592).optional(),
  skyTone: z.enum(["light", "dark"]).optional().default("light"),
  objectPosition: optionalText(),
  mobileObjectPosition: optionalText(),
});

const companyPatchSchema = z.object({
  siteName: z.string().trim().min(2, "Company name is required"),
  tagline: z.string().trim().min(2, "Tagline is required"),
  footerDescription: z.string().trim().min(5),
  registrationNo: z.string().trim().min(2),
  contactEmail: z
    .string()
    .trim()
    .email("Valid contact email is required"),
  contactPhone: z.string().trim().min(4),
  whatsappNumber: z.string().trim().min(4),
  officeAddress: z.string().trim().min(3),
  officeHours: z.string().trim().min(2),
  australiaWhatsapp: optionalText(),
  japanWhatsapp: optionalText(),
  facebookUrl: optionalUrl(),
  instagramUrl: optionalUrl(),
  tiktokUrl: optionalUrl(),
  youtubeUrl: optionalUrl(),
  tripadvisorUrl: optionalUrl(),
  announcementBanner: optionalText(),
  announcementActive: z.boolean(),
  heroSlides: z.array(heroSlideSchema).min(1).max(8).optional(),
  partnerWithUs: z
    .object({
      eyebrow: z.string().trim().min(2),
      title: z.string().trim().min(2),
      subtitle: z.string().trim().min(5),
      heroImage: z
        .string()
        .trim()
        .min(1)
        .refine(safePathOrHttpUrl, "Image URL must start with https://, http://, or /"),
      tracks: z
        .array(
          z.object({
            badge: z.string().trim().min(1),
            title: z.string().trim().min(2),
            desc: z.string().trim().min(5),
          })
        )
        .min(1)
        .max(12),
      whatWeHandle: z.array(z.string().trim().min(2)).min(1).max(20),
      ctaTitle: z.string().trim().min(2),
      ctaDescription: z.string().trim().min(5),
    })
    .optional(),
});

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "settings:write" });
  if (!auth.ok) return auth.response;

  const settings = await getAdminSiteSettings();
  return NextResponse.json({ ok: true, settings });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi(request, { permission: "settings:write" });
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
        ...(d.partnerWithUs !== undefined
          ? { partnerWithUs: d.partnerWithUs }
          : {}),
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
        ...(d.partnerWithUs !== undefined
          ? { partnerWithUs: d.partnerWithUs }
          : {}),
      },
    });

    revalidateSeoAndSettings([
      "/",
      "/contact",
      "/about",
      "/destinations",
      "/journal",
      "/partner-with-us",
    ]);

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
