import { cacheLife, cacheTag } from "next/cache";
import prisma from "@/lib/prisma";
import { HERO_SLIDES } from "@/data/hero-slides";
import { sanitizeRichHtml } from "@/lib/html-sanitize";
import { normalizeReviewSource } from "@/lib/review-utils";
import {
  parseCustomSections,
  parsePriceTiers,
  parseServiceGroups,
} from "@/lib/weather-locations";
import type {
  ArchiveEntryDTO,
  ComparableTripDTO,
  DestinationTaxonomyDTO,
  ExpeditionObjectiveDTO,
  HeroSlideDTO,
  JournalPostDTO,
  LegalDocumentDTO,
  NavSearchDocsDTO,
  NavTripDTO,
  PageSeoDTO,
  PartnerTrackDTO,
  PartnerWithUsConfigDTO,
  SiteSettingDTO,
  TeamMemberDTO,
  TrekRouteDTO,
  TripDTO,
  TripReviewDTO,
} from "@/lib/types";

function parseHeroSlides(raw: unknown): HeroSlideDTO[] {
  if (!Array.isArray(raw)) return HERO_SLIDES;
  const parsed: HeroSlideDTO[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const r = item as Record<string, unknown>;
    const image = typeof r.image === "string" ? r.image.trim() : "";
    const title = typeof r.title === "string" ? r.title.trim() : "";
    if (!image || !title) continue;
    parsed.push({
      id:
        typeof r.id === "string" && r.id.trim()
          ? r.id.trim()
          : `slide-${parsed.length + 1}`,
      image,
      mobileImage:
        typeof r.mobileImage === "string" && r.mobileImage.trim()
          ? r.mobileImage.trim()
          : undefined,
      alt:
        typeof r.alt === "string" && r.alt.trim() ? r.alt.trim() : title,
      category:
        typeof r.category === "string" && r.category.trim()
          ? r.category.trim()
          : "Himalayan Trek",
      availability:
        typeof r.availability === "string" && r.availability.trim()
          ? r.availability.trim()
          : "Departures Open",
      title,
      shortLabel:
        typeof r.shortLabel === "string" && r.shortLabel.trim()
          ? r.shortLabel.trim()
          : undefined,
      elevation:
        typeof r.elevation === "string" && r.elevation.trim()
          ? r.elevation.trim()
          : "",
      duration:
        typeof r.duration === "string" && r.duration.trim()
          ? r.duration.trim()
          : undefined,
      difficulty:
        typeof r.difficulty === "string" && r.difficulty.trim()
          ? r.difficulty.trim()
          : undefined,
      priceFrom:
        typeof r.priceFrom === "string" && r.priceFrom.trim()
          ? r.priceFrom.trim()
          : undefined,
      href:
        typeof r.href === "string" && r.href.trim()
          ? r.href.trim()
          : "/destinations",
      mapX: typeof r.mapX === "number" ? r.mapX : undefined,
      mapY: typeof r.mapY === "number" ? r.mapY : undefined,
      skyTone: r.skyTone === "dark" ? "dark" : "light",
      objectPosition:
        typeof r.objectPosition === "string" && r.objectPosition.trim()
          ? r.objectPosition.trim()
          : undefined,
      mobileObjectPosition:
        typeof r.mobileObjectPosition === "string" && r.mobileObjectPosition.trim()
          ? r.mobileObjectPosition.trim()
          : undefined,
    });
  }
  return parsed.length > 0 ? parsed : HERO_SLIDES;
}

export const DEFAULT_PARTNER_WITH_US: PartnerWithUsConfigDTO = {
  eyebrow: "B2B & Agency Partnerships · Kathmandu, Nepal",
  title: "Partner With Us",
  subtitle:
    "Trusted Himalayan ground operations for international travel agencies, group leaders, adventure clubs, and outdoor creators.",
  heroImage: "/images/partner-with-us-hero.jpg",
  tracks: [
    {
      badge: "B2B Ground Handling",
      title: "International Travel Agencies & Tour Operators",
      desc: "Reliable on-the-ground execution across Nepal, Tibet, and Bhutan with transparent net B2B rates, licensed Sherpa & Tamang guides, and seamless airport-to-trailhead logistics.",
    },
    {
      badge: "Custom Departures",
      title: "Group Leaders, Clubs & Universities",
      desc: "Dedicated expedition leaders, custom pacing, daily pulse-oximeter safety checks, and flexible teahouse or camping arrangements tailored for private groups.",
    },
    {
      badge: "Media & Creators",
      title: "Outdoor Brands, Filmmakers & Creators",
      desc: "Full permit processing, local fixers, high-altitude porters, helicopter charters, and location support for documentaries, brand shoots, and editorial expeditions.",
    },
    {
      badge: "Affiliate & Referral",
      title: "Independent Advisors & Trekking Ambassadors",
      desc: "Simple referral coordination with dedicated Kathmandu desk support, fast itinerary quotes, and transparent partner commissions on confirmed bookings.",
    },
  ],
  whatWeHandle: [
    "TIMS, National Park, Conservation Area & Restricted Area Permits",
    "Domestic mountain flights (Lukla, Jomsom, Pokhara) & private 4WD transfers",
    "Vetted mountain teahouses, boutique Kathmandu hotels & dining logistics",
    "IPPG-aligned porter welfare (20 kg load limit, insured & properly equipped)",
    "Emergency helicopter evacuation coordination & high-altitude medical kits",
    "Fast 24-hour B2B itinerary customization and group pricing quotes",
  ],
  ctaTitle: "Start a Partnership Conversation",
  ctaDescription:
    "Share your upcoming group dates, target regions, or agency requirements. Our Kathmandu operations team replies with net rates and logistics within 24 hours.",
};

function parsePartnerWithUs(raw: unknown): PartnerWithUsConfigDTO {
  if (!raw || typeof raw !== "object") return DEFAULT_PARTNER_WITH_US;
  const r = raw as Record<string, unknown>;
  const tracks: PartnerTrackDTO[] = Array.isArray(r.tracks)
    ? r.tracks
        .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === "object"))
        .map((t) => ({
          badge: typeof t.badge === "string" ? t.badge.trim() : "",
          title: typeof t.title === "string" ? t.title.trim() : "",
          desc: typeof t.desc === "string" ? t.desc.trim() : "",
        }))
        .filter((t) => t.title)
    : [];

  const whatWeHandle = Array.isArray(r.whatWeHandle)
    ? r.whatWeHandle
        .filter((s): s is string => typeof s === "string" && s.trim().length > 0)
        .map((s) => s.trim())
    : [];

  return {
    eyebrow:
      typeof r.eyebrow === "string" && r.eyebrow.trim()
        ? r.eyebrow.trim()
        : DEFAULT_PARTNER_WITH_US.eyebrow,
    title:
      typeof r.title === "string" && r.title.trim()
        ? r.title.trim()
        : DEFAULT_PARTNER_WITH_US.title,
    subtitle:
      typeof r.subtitle === "string" && r.subtitle.trim()
        ? r.subtitle.trim()
        : DEFAULT_PARTNER_WITH_US.subtitle,
    heroImage:
      typeof r.heroImage === "string" && r.heroImage.trim()
        ? r.heroImage.trim()
        : DEFAULT_PARTNER_WITH_US.heroImage,
    tracks: tracks.length > 0 ? tracks : DEFAULT_PARTNER_WITH_US.tracks,
    whatWeHandle:
      whatWeHandle.length > 0
        ? whatWeHandle
        : DEFAULT_PARTNER_WITH_US.whatWeHandle,
    ctaTitle:
      typeof r.ctaTitle === "string" && r.ctaTitle.trim()
        ? r.ctaTitle.trim()
        : DEFAULT_PARTNER_WITH_US.ctaTitle,
    ctaDescription:
      typeof r.ctaDescription === "string" && r.ctaDescription.trim()
        ? r.ctaDescription.trim()
        : DEFAULT_PARTNER_WITH_US.ctaDescription,
  };
}

const DEFAULT_SITE_SETTINGS: SiteSettingDTO = {
  id: "default",
  siteName: "Nepal Frontier Trek",
  tagline: "Himalayan Field Journal & Premium Expeditions",
  contactEmail: "info@nepalfrontiertreks.com",
  contactPhone: "+977-1-4700000",
  whatsappNumber: "+977 984-9762294",
  officeAddress: "Thamel, Kathmandu 44600, Nepal",
  officeHours: "Sun–Fri · 9 AM – 6 PM NPT",
  footerDescription:
    "Kathmandu-based trekking and mountaineering outfitter leading small groups across Nepal, Tibet, and Bhutan with local Sherpa leadership.",
  registrationNo: "Govt. Regd. 411385/83/84 · TAAN · NMA · NTB",
  australiaWhatsapp: "+61 426 378 149",
  japanWhatsapp: "+81 80 4107 0813",
  defaultCurrency: "USD",
  usdExchangeRate: 135.0,
  announcementBanner: null,
  announcementActive: false,
  instagramUrl: null,
  facebookUrl: null,
  tiktokUrl: null,
  youtubeUrl: null,
  tripadvisorUrl: null,
  gaMeasurementId: null,
  gtmContainerId: null,
  googleSiteVerification: null,
  bingSiteVerification: null,
  facebookPixelId: null,
  defaultMetaTitle:
    "Nepal Trekking & Himalayan Expeditions | Everest, Annapurna & Manaslu — Nepal Frontier Trek",
  defaultMetaDescription:
    "Licensed Kathmandu Sherpa guides leading Everest Base Camp, Annapurna Circuit, Manaslu, Langtang, Tibet & Bhutan treks. Transparent pricing, acclimatization-first itineraries, and 24/7 mountain safety.",
  defaultOgImage: "/images/og-share.jpg",
  heroSlides: HERO_SLIDES,
  partnerWithUs: DEFAULT_PARTNER_WITH_US,
};

type PrismaTripFull = NonNullable<
  Awaited<ReturnType<typeof queryTripFullBySlug>>
>;

async function queryTripFullBySlug(slug: string) {
  return prisma.trip.findFirst({
    where: { slug, isPublished: true },
    include: {
      itinerary: { orderBy: { dayOrder: "asc" } },
      departures: {
        where: { status: { not: "CANCELLED" } },
        orderBy: { startDate: "asc" },
      },
      faqs: { orderBy: { sortOrder: "asc" } },
      reviews: {
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });
}

function serializeTrip(t: PrismaTripFull): TripDTO {
  return {
    id: t.id,
    slug: t.slug,
    name: t.name,
    country: t.country,
    categories: t.categories,
    region: t.region,
    area: t.area,
    image: t.image?.trim() || "/images/trips/everest.jpg",
    gallery: (t.gallery ?? [])
      .map((g) => g?.trim())
      .filter((g): g is string => Boolean(g)),
    mapImage: t.mapImage?.trim() || null,
    videoUrl: t.videoUrl,
    days: t.days,
    maxAltitude: t.maxAltitude,
    difficulty: t.difficulty,
    price: t.price,
    priceUsd: t.priceUsd,
    priceOnRequest: Boolean(t.priceOnRequest),
    groupMax: t.groupMax,
    seasonMonths: t.seasonMonths,
    start: t.startPoint,
    end: t.endPoint,
    tagline: t.tagline,
    overview: t.overview,
    itineraryIntro: t.itineraryIntro,
    highlights: t.highlights,
    includes: t.includes,
    excludes: t.excludes,
    gearList: t.gearList,
    accommodationSummary: t.accommodationSummary,
    mealsSummary: t.mealsSummary,
    transportSummary: t.transportSummary,
    weatherLocation: t.weatherLocation,
    weatherLat: t.weatherLat,
    weatherLon: t.weatherLon,
    customSections: parseCustomSections(t.customSections),
    includeGroups: parseServiceGroups(t.includeGroups),
    excludeGroups: parseServiceGroups(t.excludeGroups),
    priceTiers: parsePriceTiers(t.priceTiers),
    badge: t.badge,
    isPublished: t.isPublished,
    isFeatured: t.isFeatured,
    isTopTrek: Boolean(t.isTopTrek),
    featuredOrder: t.featuredOrder,
    metaTitle: t.metaTitle,
    metaDescription: t.metaDescription,
    metaKeywords: t.metaKeywords,
    focusKeyword: t.focusKeyword,
    ogImage: t.ogImage,
    canonicalUrl: t.canonicalUrl,
    updatedAt: t.updatedAt.toISOString(),
    itinerary: t.itinerary.map((d) => ({
      id: d.id,
      dayOrder: d.dayOrder,
      day: d.dayLabel,
      title: d.title,
      altitude: d.altitude,
      note: d.note,
      meals: d.meals,
      accommodation: d.accommodation,
      distanceKm: d.distanceKm,
      durationHrs: d.durationHrs,
      transport: d.transport,
      image: d.image,
      guideLabel: d.guideLabel,
      guideUrl: d.guideUrl,
    })),
    departures: t.departures.map((dep) => ({
      id: dep.id,
      startDate: dep.startDate.toISOString(),
      endDate: dep.endDate ? dep.endDate.toISOString() : null,
      priceOverride: dep.priceOverride,
      seatsTotal: dep.seatsTotal,
      seatsBooked: dep.seatsBooked,
      status: dep.status,
      notes: dep.notes,
    })),
    faqs: t.faqs.map((f) => ({
      id: f.id,
      question: f.question,
      answer: f.answer,
      sortOrder: f.sortOrder,
    })),
    reviews: t.reviews.map((r) => ({
      id: r.id,
      tripId: r.tripId ?? null,
      tripName: r.tripName ?? t.name,
      tripSlug: t.slug,
      authorName: r.authorName,
      authorCountry: r.authorCountry,
      avatarUrl: r.avatarUrl ?? null,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      source: normalizeReviewSource(r.source),
      tripDate: r.tripDate ? r.tripDate.toISOString() : null,
      verified: r.verified ?? true,
      isPublished: r.isPublished ?? true,
      showOnHome: r.showOnHome ?? true,
    })),
  };
}

export async function getAdminSiteSettings(): Promise<SiteSettingDTO> {
  let row: Awaited<ReturnType<typeof prisma.siteSetting.findUnique>> | null = null;
  try {
    row = await prisma.siteSetting.findUnique({
      where: { id: "default" },
    });
  } catch (err) {
    // Fallback if SiteSetting.partnerWithUs hasn't been pushed to DB yet (P2022)
    const code = (err as { code?: string })?.code;
    if (code !== "P2022") throw err;
    const legacy = await prisma.siteSetting.findUnique({
      where: { id: "default" },
      select: {
        id: true,
        siteName: true,
        tagline: true,
        contactEmail: true,
        contactPhone: true,
        whatsappNumber: true,
        officeAddress: true,
        officeHours: true,
        footerDescription: true,
        registrationNo: true,
        australiaWhatsapp: true,
        japanWhatsapp: true,
        defaultCurrency: true,
        usdExchangeRate: true,
        announcementBanner: true,
        announcementActive: true,
        instagramUrl: true,
        facebookUrl: true,
        tiktokUrl: true,
        youtubeUrl: true,
        tripadvisorUrl: true,
        gaMeasurementId: true,
        gtmContainerId: true,
        googleSiteVerification: true,
        bingSiteVerification: true,
        facebookPixelId: true,
        defaultMetaTitle: true,
        defaultMetaDescription: true,
        defaultOgImage: true,
        heroSlides: true,
        updatedAt: true,
      },
    });
    row = legacy ? { ...legacy, partnerWithUs: null, botConfig: null } : null;
  }

  if (!row) return DEFAULT_SITE_SETTINGS;

  return {
    id: row.id,
    siteName: row.siteName,
    tagline: row.tagline,
    contactEmail:
      row.contactEmail &&
      row.contactEmail !== "info@nepalfrontiertrek.com" &&
      !/brothersholidays/i.test(row.contactEmail)
        ? row.contactEmail
        : DEFAULT_SITE_SETTINGS.contactEmail,
    contactPhone: row.contactPhone,
    whatsappNumber:
      row.whatsappNumber &&
      row.whatsappNumber.replace(/[^\d]/g, "") !== "9779800000000"
        ? row.whatsappNumber
        : DEFAULT_SITE_SETTINGS.whatsappNumber,
    officeAddress: row.officeAddress ?? DEFAULT_SITE_SETTINGS.officeAddress,
    officeHours: row.officeHours ?? DEFAULT_SITE_SETTINGS.officeHours,
    footerDescription:
      row.footerDescription ?? DEFAULT_SITE_SETTINGS.footerDescription,
    registrationNo:
      row.registrationNo && !row.registrationNo.includes("58177")
        ? row.registrationNo
        : DEFAULT_SITE_SETTINGS.registrationNo,
    australiaWhatsapp:
      row.australiaWhatsapp ?? DEFAULT_SITE_SETTINGS.australiaWhatsapp,
    japanWhatsapp: row.japanWhatsapp ?? DEFAULT_SITE_SETTINGS.japanWhatsapp,
    defaultCurrency: row.defaultCurrency ?? DEFAULT_SITE_SETTINGS.defaultCurrency,
    usdExchangeRate: row.usdExchangeRate ?? DEFAULT_SITE_SETTINGS.usdExchangeRate,
    announcementBanner: row.announcementBanner ?? null,
    announcementActive: Boolean(row.announcementActive),
    instagramUrl: row.instagramUrl ?? null,
    facebookUrl: row.facebookUrl ?? null,
    tiktokUrl: row.tiktokUrl ?? null,
    youtubeUrl: row.youtubeUrl ?? null,
    tripadvisorUrl: row.tripadvisorUrl ?? null,
    gaMeasurementId: row.gaMeasurementId,
    gtmContainerId: row.gtmContainerId,
    googleSiteVerification: row.googleSiteVerification,
    bingSiteVerification: row.bingSiteVerification,
    facebookPixelId: row.facebookPixelId,
    defaultMetaTitle: row.defaultMetaTitle,
    defaultMetaDescription: row.defaultMetaDescription,
    defaultOgImage:
      row.defaultOgImage &&
      row.defaultOgImage !== "/images/trips/hero-ama-dablam.jpg"
        ? row.defaultOgImage
        : DEFAULT_SITE_SETTINGS.defaultOgImage,
    heroSlides: parseHeroSlides(row.heroSlides),
    partnerWithUs: parsePartnerWithUs(row.partnerWithUs),
  };
}

export async function getSiteSettings(): Promise<SiteSettingDTO> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");

  return getAdminSiteSettings();
}

export async function getPageSeo(routePath: string): Promise<PageSeoDTO | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("seo", `seo-${routePath}`);

  const row = await prisma.pageSeo.findUnique({
    where: { routePath },
  });

  if (!row) return null;

  return {
    routePath: row.routePath,
    pageLabel: row.pageLabel,
    metaTitle: row.metaTitle,
    metaDescription: row.metaDescription,
    metaKeywords: row.metaKeywords,
    ogTitle: row.ogTitle,
    ogDescription: row.ogDescription,
    ogImage:
      row.ogImage &&
      row.ogImage !== "/images/trips/hero-ama-dablam.jpg" &&
      row.ogImage !== "/images/cta-himalaya-bg.jpg"
        ? row.ogImage
        : DEFAULT_SITE_SETTINGS.defaultOgImage,
    canonicalUrl: row.canonicalUrl,
    noIndex: row.noIndex,
    structuredDataJson: row.structuredDataJson,
  };
}

export async function getDestinationTaxonomy(): Promise<DestinationTaxonomyDTO> {
  "use cache";
  cacheLife("hours");
  cacheTag("taxonomy", "trips");

  const [countries, categories, regions] = await Promise.all([
    prisma.destinationCountry.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        blurb: true,
        heroImage: true,
        sortOrder: true,
        isActive: true,
      },
    }),
    prisma.tripCategory.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        blurb: true,
        heroImage: true,
        groupByRegion: true,
        sortOrder: true,
        isActive: true,
      },
    }),
    prisma.destinationRegion.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        countryId: true,
        countrySlug: true,
        blurb: true,
        heroImage: true,
        seoContent: true,
        metaTitle: true,
        metaDescription: true,
        focusKeyword: true,
        sortOrder: true,
        isActive: true,
      },
    }),
  ]);

  return {
    countries,
    categories,
    regions: regions.map((r) => ({
      ...r,
      seoContent: r.seoContent ? sanitizeRichHtml(r.seoContent) : "",
    })),
  };
}

export async function getPublishedTrips(): Promise<TripDTO[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("trips", "taxonomy");

  const rows = await prisma.trip.findMany({
    where: { isPublished: true },
    orderBy: [{ isFeatured: "desc" }, { featuredOrder: "asc" }, { name: "asc" }],
    include: {
      itinerary: { orderBy: { dayOrder: "asc" } },
      departures: {
        where: { status: { not: "CANCELLED" } },
        orderBy: { startDate: "asc" },
      },
      faqs: { orderBy: { sortOrder: "asc" } },
      reviews: {
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return rows.map(serializeTrip);
}

export async function getCountryBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("taxonomy", `country-${slug}`);

  return prisma.destinationCountry.findFirst({
    where: { slug, isActive: true },
  });
}

export async function getRegionBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("taxonomy", `region-${slug}`);

  const row = await prisma.destinationRegion.findFirst({
    where: { slug, isActive: true },
    include: {
      country: {
        select: { slug: true, name: true },
      },
    },
  });
  if (!row) return null;
  return {
    ...row,
    seoContent: row.seoContent ? sanitizeRichHtml(row.seoContent) : "",
  };
}

export async function getCategoryBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("taxonomy", `category-${slug}`);

  return prisma.tripCategory.findFirst({
    where: { slug, isActive: true },
  });
}

export async function getPublishedTripsByFilter(filter: {
  country?: string;
  region?: string;
  category?: string;
}): Promise<TripDTO[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("trips", "taxonomy");

  const rows = await prisma.trip.findMany({
    where: {
      isPublished: true,
      ...(filter.country ? { country: filter.country } : {}),
      ...(filter.region ? { region: filter.region } : {}),
      ...(filter.category ? { categories: { has: filter.category } } : {}),
    },
    orderBy: [{ isFeatured: "desc" }, { featuredOrder: "asc" }, { name: "asc" }],
    include: {
      itinerary: { orderBy: { dayOrder: "asc" } },
      departures: {
        where: { status: { not: "CANCELLED" } },
        orderBy: { startDate: "asc" },
      },
      faqs: { orderBy: { sortOrder: "asc" } },
      reviews: {
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return rows.map(serializeTrip);
}

export async function getNavTrips(): Promise<NavTripDTO[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("trips", "taxonomy");

  const rows = await prisma.trip.findMany({
    where: { isPublished: true },
    orderBy: [{ isFeatured: "desc" }, { featuredOrder: "asc" }, { name: "asc" }],
    select: {
      slug: true,
      name: true,
      country: true,
      categories: true,
      region: true,
      area: true,
      image: true,
      days: true,
      maxAltitude: true,
      difficulty: true,
      price: true,
      priceUsd: true,
      priceOnRequest: true,
    },
  });

  return rows.map((t) => ({
    ...t,
    image: t.image?.trim() || "/images/trips/everest.jpg",
  }));
}

export async function getFeaturedTrips(): Promise<TripDTO[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("trips");

  const rows = await prisma.trip.findMany({
    where: { isPublished: true, isFeatured: true },
    orderBy: [{ featuredOrder: "asc" }, { name: "asc" }],
    include: {
      itinerary: { orderBy: { dayOrder: "asc" } },
      departures: {
        where: { status: { not: "CANCELLED" } },
        orderBy: { startDate: "asc" },
      },
      faqs: { orderBy: { sortOrder: "asc" } },
      reviews: {
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return rows.map(serializeTrip);
}

export async function getAllTripSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("trips");

  const rows = await prisma.trip.findMany({
    where: { isPublished: true },
    select: { slug: true },
    orderBy: { slug: "asc" },
  });

  return rows.map((r) => r.slug);
}

export async function getTripBySlug(slug: string): Promise<TripDTO | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("trips", `trip-${slug}`);

  const row = await queryTripFullBySlug(slug);
  if (!row) return null;
  return serializeTrip(row);
}

export async function getRelatedTrips(
  slug: string,
  region: string | null | undefined,
  categories: string[],
  limit = 3
): Promise<TripDTO[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("trips");

  const includeRelations = {
    itinerary: { orderBy: { dayOrder: "asc" as const } },
    departures: {
      where: { status: { not: "CANCELLED" as const } },
      orderBy: { startDate: "asc" as const },
    },
    faqs: { orderBy: { sortOrder: "asc" as const } },
    reviews: {
      where: { isPublished: true },
      orderBy: { createdAt: "desc" as const },
    },
  };

  const regionRows = region
    ? await prisma.trip.findMany({
        where: {
          isPublished: true,
          slug: { not: slug },
          region,
        },
        take: limit,
        orderBy: [{ isFeatured: "desc" }, { featuredOrder: "asc" }],
        include: includeRelations,
      })
    : [];

  if (regionRows.length >= limit || categories.length === 0) {
    return regionRows.map(serializeTrip);
  }

  const excludedSlugs = [slug, ...regionRows.map((r) => r.slug)];
  const remaining = limit - regionRows.length;

  const categoryRows = await prisma.trip.findMany({
    where: {
      isPublished: true,
      slug: { notIn: excludedSlugs },
      categories: { hasSome: categories },
    },
    take: remaining,
    orderBy: [{ isFeatured: "desc" }, { featuredOrder: "asc" }],
    include: includeRelations,
  });

  return [...regionRows, ...categoryRows].map(serializeTrip);
}

export async function getPublishedTrekRoutes(): Promise<TrekRouteDTO[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("treks");

  const rows = await prisma.trekRoute.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { highestPoint: "desc" }],
  });

  return rows.map((r) => ({
    id: r.code,
    code: r.code,
    slug: r.slug,
    name: r.name,
    range: r.range,
    region: r.region,
    district: r.district,
    difficulty: r.difficulty,
    duration: r.duration,
    startPoint: r.startPoint,
    highestPoint: r.highestPoint,
    highestPointName: r.highestPointName,
    priceFrom: r.priceFrom,
    season: r.season,
    seasonLabel: r.seasonLabel,
    statusBadge: r.statusBadge,
    statusColor: r.statusColor,
    description: r.description,
    image: r.image,
    elevationPoints: {
      start: r.elevationStart,
      mid: r.elevationMid,
      peak: r.elevationPeak,
      svgPath: r.svgPath,
      peakCoords: { x: r.peakX, y: r.peakY },
    },
    linkedTripSlug: r.linkedTripSlug,
    metaTitle: r.metaTitle,
    metaDescription: r.metaDescription,
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function getTrekRouteBySlug(
  slug: string
): Promise<TrekRouteDTO | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("treks", `trek-${slug}`);

  const r = await prisma.trekRoute.findFirst({
    where: { slug, isPublished: true },
  });

  if (!r) return null;

  return {
    id: r.code,
    code: r.code,
    slug: r.slug,
    name: r.name,
    range: r.range,
    region: r.region,
    district: r.district,
    difficulty: r.difficulty,
    duration: r.duration,
    startPoint: r.startPoint,
    highestPoint: r.highestPoint,
    highestPointName: r.highestPointName,
    priceFrom: r.priceFrom,
    season: r.season,
    seasonLabel: r.seasonLabel,
    statusBadge: r.statusBadge,
    statusColor: r.statusColor,
    description: r.description,
    image: r.image,
    elevationPoints: {
      start: r.elevationStart,
      mid: r.elevationMid,
      peak: r.elevationPeak,
      svgPath: r.svgPath,
      peakCoords: { x: r.peakX, y: r.peakY },
    },
    linkedTripSlug: r.linkedTripSlug,
    metaTitle: r.metaTitle,
    metaDescription: r.metaDescription,
    updatedAt: r.updatedAt.toISOString(),
  };
}

export async function getExpeditionObjectives(): Promise<
  ExpeditionObjectiveDTO[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag("expeditions");

  const rows = await prisma.expeditionObjective.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { elevation: "desc" }],
  });

  return rows.map((o) => ({
    id: o.slug,
    slug: o.slug,
    name: o.name,
    region: o.region,
    permit: o.permit,
    band: o.band,
    bandType: o.bandType,
    elevation: o.elevation,
    elevationFt: o.elevationFt,
    season: o.season,
    seasonSub: o.seasonSub,
    route: o.route,
    specs: o.specs,
    guideRatio: o.guideRatio,
    guideSpecs: o.guideSpecs,
    image: o.image,
    icon: o.icon,
  }));
}

export async function getPublishedTravelGuideSummaries() {
  "use cache";
  cacheLife("hours");
  cacheTag("guides");

  return prisma.travelGuide.findMany({
    where: { isPublished: true },
    select: {
      slug: true,
      title: true,
      location: true,
      focusKeyword: true,
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getNavSearchDocs(): Promise<NavSearchDocsDTO> {
  "use cache";
  cacheLife("hours");
  cacheTag("journal", "guides");

  const [guides, journal] = await Promise.all([
    prisma.travelGuide.findMany({
      where: { isPublished: true },
      select: {
        slug: true,
        title: true,
        subtitle: true,
        location: true,
        focusKeyword: true,
      },
      orderBy: { updatedAt: "desc" },
      take: 40,
    }),
    prisma.journalPost.findMany({
      where: { isPublished: true },
      select: {
        slug: true,
        title: true,
        category: true,
        readingTimeMin: true,
      },
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
      take: 40,
    }),
  ]);

  return { guides, journal };
}

export async function getPublishedJournalPosts(): Promise<JournalPostDTO[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("journal");

  const rows = await prisma.journalPost.findMany({
    where: { isPublished: true },
    orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
  });

  return rows.map((p) => ({
    id: p.id,
    slug: p.slug,
    dispatchNo: p.dispatchNo,
    title: p.title,
    subtitle: p.subtitle,
    excerpt: p.excerpt,
    description: p.excerpt,
    content: p.content,
    image: p.image,
    authorName: p.authorName,
    authorRole: p.authorRole,
    category: p.category,
    tags: p.tags,
    badge: p.badge,
    badgeType: p.badgeType,
    rating: p.rating,
    ratingCount: p.ratingCount,
    duration: p.duration,
    metricLabel: p.metricLabel,
    metricValue: p.metricValue,
    tariff: p.tariff,
    logisticsBadge: p.logisticsBadge,
    telemetryWarning: p.telemetryWarning,
    telemetryIcon: p.telemetryIcon,
    telemetryColor: p.telemetryColor,
    mirrored: p.mirrored,
    readingTimeMin: p.readingTimeMin,
    isFeatured: p.isFeatured,
    publishedAt: p.publishedAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    focusKeyword: p.focusKeyword,
    metaTitle: p.metaTitle,
    metaDescription: p.metaDescription,
    metaKeywords: p.metaKeywords,
    ogImage: p.ogImage,
    canonicalUrl: p.canonicalUrl,
  }));
}

export async function getJournalPostBySlug(
  slug: string
): Promise<JournalPostDTO | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("journal", `journal-${slug}`);

  const p = await prisma.journalPost.findFirst({
    where: { slug, isPublished: true },
  });

  if (!p) return null;

  return {
    id: p.id,
    slug: p.slug,
    dispatchNo: p.dispatchNo,
    title: p.title,
    subtitle: p.subtitle,
    excerpt: p.excerpt,
    description: p.excerpt,
    content: p.content,
    image: p.image,
    authorName: p.authorName,
    authorRole: p.authorRole,
    category: p.category,
    tags: p.tags,
    badge: p.badge,
    badgeType: p.badgeType,
    rating: p.rating,
    ratingCount: p.ratingCount,
    duration: p.duration,
    metricLabel: p.metricLabel,
    metricValue: p.metricValue,
    tariff: p.tariff,
    logisticsBadge: p.logisticsBadge,
    telemetryWarning: p.telemetryWarning,
    telemetryIcon: p.telemetryIcon,
    telemetryColor: p.telemetryColor,
    mirrored: p.mirrored,
    readingTimeMin: p.readingTimeMin,
    isFeatured: p.isFeatured,
    publishedAt: p.publishedAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    focusKeyword: p.focusKeyword,
    metaTitle: p.metaTitle,
    metaDescription: p.metaDescription,
    metaKeywords: p.metaKeywords,
    ogImage: p.ogImage,
    canonicalUrl: p.canonicalUrl,
  };
}

export async function getArchiveEntries(): Promise<ArchiveEntryDTO[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("archive");

  const rows = await prisma.archiveEntry.findMany({
    where: { isPublished: true },
    orderBy: { year: "asc" },
  });

  return rows.map((e) => ({
    id: e.slug,
    slug: e.slug,
    year: e.year,
    decade: e.decade,
    name: e.name,
    region: e.region,
    subRegion: e.subRegion,
    passDetail: e.passDetail,
    status: e.status,
    altitude: e.altitude,
    altitudeFt: e.altitudeFt,
    icon: e.icon,
    summary: e.summary,
  }));
}

export async function getHomeReviews(limit = 12): Promise<TripReviewDTO[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("reviews", "trips");

  const rows = await prisma.tripReview.findMany({
    where: { isPublished: true, showOnHome: true },
    include: {
      trip: {
        select: { id: true, name: true, slug: true },
      },
    },
    orderBy: [{ tripDate: "desc" }, { createdAt: "desc" }],
    take: limit,
  });

  return rows.map((r) => ({
    id: r.id,
    tripId: r.tripId ?? null,
    tripName: r.trip?.name ?? r.tripName ?? null,
    tripSlug: r.trip?.slug ?? null,
    authorName: r.authorName,
    authorCountry: r.authorCountry,
    avatarUrl: r.avatarUrl ?? null,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    source: normalizeReviewSource(r.source),
    tripDate: r.tripDate ? r.tripDate.toISOString() : null,
    verified: r.verified ?? true,
    isPublished: r.isPublished ?? true,
    showOnHome: r.showOnHome ?? true,
  }));
}

export async function getComparableTrips(): Promise<ComparableTripDTO[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("trips");

  const rows = await prisma.trip.findMany({
    where: { isPublished: true },
    orderBy: [{ isFeatured: "desc" }, { featuredOrder: "asc" }, { name: "asc" }],
    select: {
      slug: true,
      name: true,
      area: true,
      region: true,
      country: true,
      image: true,
      days: true,
      maxAltitude: true,
      difficulty: true,
      price: true,
      priceUsd: true,
      priceOnRequest: true,
      groupMax: true,
      seasonMonths: true,
      startPoint: true,
      endPoint: true,
      accommodationSummary: true,
      mealsSummary: true,
      highlights: true,
      badge: true,
    },
  });

  return rows.map((t) => ({
    slug: t.slug,
    name: t.name,
    area: t.area,
    region: t.region,
    country: t.country,
    image: t.image?.trim() || "/images/trips/everest.jpg",
    days: t.days,
    maxAltitude: t.maxAltitude,
    difficulty: t.difficulty,
    price: t.price,
    priceUsd: t.priceUsd,
    priceOnRequest: Boolean(t.priceOnRequest),
    groupMax: t.groupMax,
    seasonMonths: t.seasonMonths,
    start: t.startPoint,
    end: t.endPoint,
    accommodationSummary: t.accommodationSummary,
    mealsSummary: t.mealsSummary,
    highlights: t.highlights.slice(0, 4),
    badge: t.badge,
  }));
}

export async function getPublishedLegalDocuments(): Promise<LegalDocumentDTO[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("legal-documents");

  const rows = await prisma.legalDocument.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return rows.map((d) => ({
    id: d.id,
    title: d.title,
    imageUrl: d.imageUrl,
    authority: d.authority,
    regNumber: d.regNumber,
    description: d.description,
    sortOrder: d.sortOrder,
    isPublished: d.isPublished,
    createdAt: d.createdAt.toISOString(),
    updatedAt: d.updatedAt.toISOString(),
  }));
}

export async function getPublishedTeamMembers(): Promise<TeamMemberDTO[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("team-members");

  const rows = await prisma.teamMember.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return rows.map((m) => ({
    id: m.id,
    name: m.name,
    role: m.role,
    experience: m.experience,
    quote: m.quote,
    imageUrl: m.imageUrl,
    sortOrder: m.sortOrder,
    isPublished: m.isPublished,
    createdAt: m.createdAt.toISOString(),
    updatedAt: m.updatedAt.toISOString(),
  }));
}
