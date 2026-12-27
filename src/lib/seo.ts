import type { Metadata } from "next";
import { nprToUsd } from "@/lib/booking";
import { getPageSeo, getSiteSettings } from "@/lib/data";
import type {
  JournalPostDTO,
  SiteSettingDTO,
  TrekRouteDTO,
  TripDTO,
} from "@/lib/types";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (
    raw &&
    !(process.env.NODE_ENV === "production" && /localhost|127\.0\.0\.1/i.test(raw))
  ) {
    return raw.replace(/\/+$/, "");
  }
  return "https://nepalfrontiertreks.com";
}

export function absoluteUrl(path: string): string {
  if (!path) return getSiteUrl();
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${getSiteUrl()}${clean}`;
}

/**
 * WhatsApp and several social scrapers reject WebP in og:image; serve uploaded
 * .webp assets via ?format=jpeg so link previews always render their Active Cover.
 */
export function toOgShareImageUrl(path: string): string {
  const full = absoluteUrl(path);
  if (/\/api\/uploads\/.+\.webp$/i.test(full)) {
    return `${full}?format=jpeg`;
  }
  return full;
}

export interface PageSeoFallback {
  title?: string;
  description?: string;
  keywords?: string[];
  ogImage?: string;
}

function formatNextTitle(title: string, siteName: string): Metadata["title"] {
  if (
    /nepal\s+frontier/i.test(title) ||
    title.toLowerCase().includes(siteName.toLowerCase())
  ) {
    return { absolute: title };
  }
  return title;
}

export async function buildPageMetadata(
  routePath: string,
  fallback?: PageSeoFallback
): Promise<Metadata> {
  const [seo, settings] = await Promise.all([
    getPageSeo(routePath),
    getSiteSettings(),
  ]);

  const title =
    seo?.metaTitle ||
    fallback?.title ||
    settings.defaultMetaTitle ||
    settings.siteName;
  const description =
    seo?.metaDescription ||
    fallback?.description ||
    settings.defaultMetaDescription;
  const keywords =
    seo?.metaKeywords?.length
      ? seo.metaKeywords
      : fallback?.keywords || [
          "Himalayan trekking",
          "Nepal expeditions",
          "Nepal Frontier Trek",
        ];
  const ogImage = toOgShareImageUrl(
    seo?.ogImage || fallback?.ogImage || settings.defaultOgImage
  );
  const canonical = seo?.canonicalUrl || absoluteUrl(routePath);

  return {
    title: formatNextTitle(title, settings.siteName),
    description,
    keywords,
    alternates: {
      canonical,
    },
    robots: seo?.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: settings.siteName,
      title: seo?.ogTitle || title,
      description: seo?.ogDescription || description,
      url: canonical,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
          type: ogImage.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seo?.ogTitle || title,
      description: seo?.ogDescription || description,
      images: [ogImage],
    },
    other: {
      thumbnail: ogImage,
    },
  };
}

export function buildTripMetadata(
  trip: TripDTO,
  settings: SiteSettingDTO
): Metadata {
  const title =
    trip.metaTitle ||
    `${trip.name} (${trip.days} ${trip.days === 1 ? "Day" : "Days"}) | ${settings.siteName}`;
  const description =
    trip.metaDescription ||
    `${trip.tagline} Max altitude ${trip.maxAltitude.toLocaleString("en-US")}m. ${trip.overview}`.slice(
      0,
      160
    );
  const canonical =
    trip.canonicalUrl || absoluteUrl(`/destinations/${trip.slug}`);
  const ogImage = toOgShareImageUrl(
    trip.image || trip.ogImage || settings.defaultOgImage
  );

  return {
    title: formatNextTitle(title, settings.siteName),
    description,
    keywords: trip.metaKeywords?.length
      ? trip.metaKeywords
      : [
          trip.name,
          trip.area,
          `${trip.country} trekking`,
          settings.siteName,
        ],
    alternates: { canonical },
    openGraph: {
      type: "website",
      siteName: settings.siteName,
      title,
      description,
      url: canonical,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: trip.name,
          type: ogImage.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    other: {
      thumbnail: ogImage,
    },
  };
}

export function buildTrekRouteMetadata(
  trek: TrekRouteDTO,
  settings: SiteSettingDTO
): Metadata {
  const title =
    trek.metaTitle ||
    `${trek.name} (${trek.duration} Days) | Route Survey — ${settings.siteName}`;
  const description = trek.metaDescription || trek.description;
  const canonical = absoluteUrl(`/route/${trek.slug}`);
  const ogImage = absoluteUrl(trek.image || settings.defaultOgImage);

  return {
    title: formatNextTitle(title, settings.siteName),
    description,
    keywords: [
      trek.name,
      trek.range,
      trek.region,
      trek.highestPointName,
      "Nepal trekking route",
    ],
    alternates: { canonical },
    openGraph: {
      type: "website",
      siteName: settings.siteName,
      title,
      description,
      url: canonical,
      images: [{ url: ogImage, width: 1200, height: 630, alt: trek.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    other: {
      thumbnail: ogImage,
    },
  };
}

export function buildJournalMetadata(
  post: JournalPostDTO,
  settings: SiteSettingDTO
): Metadata {
  const title =
    post.metaTitle || `${post.title} | Alpine Field Journal — ${settings.siteName}`;
  const description = post.metaDescription || post.excerpt;
  const canonical = post.canonicalUrl || absoluteUrl(`/journal/${post.slug}`);
  const ogImage = toOgShareImageUrl(
    post.ogImage || post.image || settings.defaultOgImage
  );

  return {
    title: formatNextTitle(title, settings.siteName),
    description,
    keywords: post.metaKeywords?.length
      ? post.metaKeywords
      : [post.focusKeyword || "", post.title, post.category, ...post.tags].filter(
          Boolean
        ),
    alternates: { canonical },
    openGraph: {
      type: "article",
      siteName: settings.siteName,
      title,
      description,
      url: canonical,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.authorName],
      images: [{ url: ogImage, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    other: {
      thumbnail: ogImage,
    },
  };
}

export function buildOrganizationJsonLd(settings: SiteSettingDTO) {
  const sameAs = [
    settings.instagramUrl,
    settings.facebookUrl,
    settings.tiktokUrl,
    settings.youtubeUrl,
    settings.tripadvisorUrl,
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": ["TravelAgency", "LocalBusiness"],
    name: settings.siteName,
    alternateName: [
      "Nepal Frontier",
      "Nepal Frontier Treks",
      "Nepal Frontier Trekking",
    ],
    description: settings.defaultMetaDescription,
    url: getSiteUrl(),
    logo: absoluteUrl("/images/nepal-frontier-trek-logo.png"),
    image: absoluteUrl(settings.defaultOgImage),
    identifier: settings.registrationNo,
    telephone: settings.contactPhone,
    email: settings.contactEmail,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.officeAddress,
      addressLocality: "Kathmandu",
      addressRegion: "Bagmati",
      postalCode: "44600",
      addressCountry: "NP",
    },
    knowsAbout: [
      "Himalayan Trekking",
      "Everest Base Camp Trek",
      "Annapurna Base Camp & Circuit",
      "Manaslu Circuit Restricted Area Trek",
      "High-Altitude Mountaineering & Peak Climbing",
      "Nepal, Tibet, and Bhutan Cultural Expeditions",
    ],
    memberOf: [
      {
        "@type": "Organization",
        name: "TAAN (Trekking Agencies' Association of Nepal)",
      },
      {
        "@type": "Organization",
        name: "NMA (Nepal Mountaineering Association)",
      },
      {
        "@type": "Organization",
        name: "NTB (Nepal Tourism Board)",
      },
    ],
    priceRange: "$$$",
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildWebSiteJsonLd(settings: SiteSettingDTO) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: settings.siteName,
    alternateName: [
      "Nepal Frontier",
      "Nepal Frontier Treks",
      "Nepal Frontier Trekking",
    ],
    url: getSiteUrl(),
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${getSiteUrl()}/destinations?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

function formatSchemaDayLabel(day: string): string {
  const trimmed = day.trim();
  if (/^(day|stage)\b/i.test(trimmed)) return trimmed;
  return `Day ${trimmed}`;
}

export function buildTouristTripJsonLd(
  trip: TripDTO,
  settings: SiteSettingDTO
) {
  const reviewCount = trip.reviews.length;
  const avgRating =
    reviewCount > 0
      ? Number(
          (
            trip.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
          ).toFixed(1)
        )
      : null;

  const images = Array.from(
    new Set(
      [
        trip.image,
        ...(trip.gallery ?? []),
        ...(trip.mapImage ? [trip.mapImage] : []),
      ].filter(Boolean)
    )
  ).map((img) => absoluteUrl(img));

  const tripUrl = absoluteUrl(`/destinations/${trip.slug}`);
  const bookUrl = absoluteUrl(`/destinations/${trip.slug}#book`);

  const lowestUsdPrice =
    trip.priceTiers && trip.priceTiers.length > 0
      ? Math.min(
          ...trip.priceTiers.map((tier) =>
            nprToUsd(tier.price, tier.priceUsd, settings.usdExchangeRate)
          )
        )
      : nprToUsd(trip.price, trip.priceUsd, settings.usdExchangeRate);

  const offers = {
    "@type": "Offer",
    price: lowestUsdPrice,
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    url: bookUrl,
  };

  return {
    "@context": "https://schema.org",
    "@type": ["TouristTrip", "Product"],
    name: trip.name,
    description: trip.overview,
    duration: `P${Math.max(1, trip.days)}D`,
    url: tripUrl,
    image: images,
    touristType: trip.categories,
    ...(trip.metaKeywords?.length
      ? { keywords: trip.metaKeywords.join(", ") }
      : {}),
    brand: {
      "@type": "Organization",
      name: settings.siteName,
    },
    provider: {
      "@type": "TravelAgency",
      name: settings.siteName,
      url: getSiteUrl(),
    },
    itinerary: {
      "@type": "ItemList",
      numberOfItems: trip.itinerary.length,
      itemListElement: trip.itinerary.map((day, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: `${formatSchemaDayLabel(day.day)}: ${day.title} (${day.altitude}m)`,
        ...(day.note ? { description: day.note } : {}),
      })),
    },
    ...(trip.priceOnRequest ? {} : { offers }),
    ...(avgRating !== null
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: avgRating,
            reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
          review: trip.reviews.slice(0, 10).map((r) => ({
            "@type": "Review",
            author: {
              "@type": "Person",
              name: r.authorName,
            },
            reviewRating: {
              "@type": "Rating",
              ratingValue: r.rating,
              bestRating: 5,
              worstRating: 1,
            },
            reviewBody: r.comment,
            ...(r.title ? { name: r.title } : {}),
            ...(r.tripDate ? { datePublished: r.tripDate } : {}),
          })),
        }
      : {}),
  };
}

export function buildCollectionItemListJsonLd({
  name,
  description,
  path,
  trips,
}: {
  name: string;
  description: string;
  path: string;
  trips: TripDTO[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url: absoluteUrl(path),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: trips.length,
      itemListElement: trips.map((t, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: absoluteUrl(`/destinations/${t.slug}`),
        name: t.name,
      })),
    },
  };
}

export function buildFaqJsonLd(
  faqs: Array<{ question: string; answer: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };
}

function stripTagsToPlain(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Auto-extracts Q&A pairs from question headings ending in `?` (HTML or Markdown)
 * for Answer Engine Optimization (FAQPage schema).
 */
export function extractFaqsFromContent(
  content: string
): Array<{ question: string; answer: string }> {
  if (!content || !content.trim()) return [];
  const faqs: Array<{ question: string; answer: string }> = [];
  const seen = new Set<string>();

  if (/<(h[2-4])\b/i.test(content)) {
    const htmlHeadingRegex = /<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>\s*(<p[^>]*>[\s\S]*?<\/p>)/gi;
    let m: RegExpExecArray | null;
    while ((m = htmlHeadingRegex.exec(content)) !== null) {
      const q = stripTagsToPlain(m[1] || "");
      const a = stripTagsToPlain(m[2] || "");
      if (q.endsWith("?") && q.length >= 12 && a.length >= 20 && !seen.has(q.toLowerCase())) {
        seen.add(q.toLowerCase());
        faqs.push({ question: q, answer: a });
      }
      if (faqs.length >= 8) break;
    }
    if (faqs.length > 0) return faqs;
  }

  const blocks = content.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  for (let i = 0; i < blocks.length - 1; i++) {
    const cur = blocks[i];
    if (/^#{2,4}\s+.+\?$/.test(cur)) {
      const q = cur.replace(/^#{2,4}\s+/, "").trim();
      const next = blocks[i + 1];
      if (!/^#{1,4}\s+/.test(next)) {
        const a = next.replace(/^[-*]\s+/gm, "").replace(/\*\*/g, "").trim();
        if (q.length >= 12 && a.length >= 20 && !seen.has(q.toLowerCase())) {
          seen.add(q.toLowerCase());
          faqs.push({ question: q, answer: a });
        }
      }
      if (faqs.length >= 8) break;
    }
  }

  return faqs;
}

export function buildArticleJsonLd(
  post: JournalPostDTO,
  settings: SiteSettingDTO
) {
  const resolvedImage = post.image || post.ogImage || settings.defaultOgImage;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: absoluteUrl(resolvedImage),
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: absoluteUrl(`/journal/${post.slug}`),
    author: {
      "@type": "Person",
      name: post.authorName,
      jobTitle: post.authorRole,
    },
    publisher: {
      "@type": "Organization",
      name: settings.siteName,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/images/nepal-frontier-trek-logo.png"),
      },
    },
  };
}
