import "server-only";
import fs from "node:fs";
import path from "node:path";
import prisma from "@/lib/prisma";
import {
  matchTravelGuideForDayTitle,
  type TravelGuideSummaryDTO,
} from "@/lib/travel-guides";
import { fetchAndCacheInternetImages } from "@/lib/trip-import/internetImageFetcher";
import type { ParsedTrip } from "@/lib/trip-import/parseTaggedTrip";

interface MediaCandidate {
  url: string;
  keywords: string[];
  priority?: number;
}

const STATIC_MEDIA_CATALOG: MediaCandidate[] = [
  { url: "/images/trips/everest.jpg", keywords: ["everest", "ebc", "khumbu", "kala patthar", "gorak shep", "dingboche", "lobuche", "tengboche", "lukla"] },
  { url: "/images/trips/hero-ama-dablam.jpg", keywords: ["ama dablam", "pangboche", "khumbu", "chhukung", "island peak", "imja"] },
  { url: "/images/trips/peak.jpg", keywords: ["peak", "climbing", "summit", "mera", "lobuche", "island peak", "high camp", "base camp", "mountaineering", "expedition"] },
  { url: "/images/trips/gokyo.jpg", keywords: ["gokyo", "renjo", "cho la", "three passes", "lakes"] },
  { url: "/images/trips/annapurna.jpg", keywords: ["annapurna", "abc", "thorong", "poon hill", "mardi", "machapuchare", "pokhara", "jomsom"] },
  { url: "/images/trips/langtang.jpg", keywords: ["langtang", "kyanjin", "tamang", "gatlang", "syabrubesi", "rasuwa", "briddim", "tatopani"] },
  { url: "/images/trips/gosainkunda.jpg", keywords: ["gosainkunda", "helambu", "laurebina", "lake"] },
  { url: "/images/trips/manaslu.jpg", keywords: ["manaslu", "larkya", "tsum", "sama gaon", "dharapani"] },
  { url: "/images/trips/mustang.jpg", keywords: ["mustang", "lo manthang", "kagbeni", "jomsom", "upper mustang"] },
  { url: "/images/trips/kanchenjunga.jpg", keywords: ["kanchenjunga", "makalu", "barun", "taplejung", "eastern nepal"] },
  { url: "/images/trips/helicopter.jpg", keywords: ["helicopter", "heli", "aerial", "scenic flight"] },
  { url: "/images/trips/kathmandu.jpg", keywords: ["kathmandu", "pashupatinath", "boudhanath", "swayambhunath", "durbar", "thamel", "patan", "bhaktapur"] },
  { url: "/images/trips/foothills.jpg", keywords: ["foothills", "rhododendron", "forest", "paiya", "kothe", "village", "cultural"] },
  { url: "/images/trips/safari.jpg", keywords: ["chitwan", "bardia", "safari", "jungle", "wildlife"] },
  { url: "/images/trips/tibet.jpg", keywords: ["tibet", "lhasa", "kailash", "everest north"] },
  { url: "/images/trips/bhutan.jpg", keywords: ["bhutan", "paro", "thimphu", "tiger nest"] },
  { url: "/images/bridge-wiki-namche.jpg", keywords: ["namche", "phakding", "dudh koshi", "suspension bridge"] },
  { url: "/images/bridge-jhinu.jpg", keywords: ["jhinu", "chhomrong", "modi khola", "hot springs"] },
  { url: "/images/bridge-wiki-chame.jpg", keywords: ["chame", "manang", "marsyangdi"] },
];

function scoreMediaCandidate(haystack: string, candidate: MediaCandidate): number {
  let score = 0;
  for (const kw of candidate.keywords) {
    if (haystack.includes(kw)) score += kw.length > 6 ? 3 : 2;
  }
  return score + (score > 0 ? candidate.priority ?? 0 : 0);
}

async function buildMediaPool(): Promise<MediaCandidate[]> {
  const candidates: MediaCandidate[] = [...STATIC_MEDIA_CATALOG];
  const seen = new Set(candidates.map((c) => c.url));

  // 1. Scan local public/images/trips directory
  try {
    const publicDir = path.join(process.cwd(), "public", "images", "trips");
    if (fs.existsSync(publicDir)) {
      for (const file of fs.readdirSync(publicDir)) {
        if (!/\.(jpg|jpeg|png|webp)$/i.test(file)) continue;
        const url = `/images/trips/${file}`;
        if (seen.has(url)) continue;
        seen.add(url);
        const stem = file.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").toLowerCase();
        candidates.push({
          url,
          keywords: stem.split(/\s+/).filter((w) => w.length >= 3),
        });
      }
    }
  } catch {}

  // 2. Include admin-uploaded trip images from PostgreSQL
  try {
    const existingTrips = await prisma.trip.findMany({
      where: { image: { startsWith: "/api/uploads/" } },
      select: { name: true, region: true, area: true, image: true, gallery: true },
      take: 80,
    });
    for (const row of existingTrips) {
      const kws = `${row.name} ${row.region ?? ""} ${row.area}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 4 && !["trek", "nepal", "days", "tour", "climbing"].includes(w));

      if (kws.length === 0) continue;
      for (const imgUrl of [row.image, ...(row.gallery ?? [])]) {
        if (!imgUrl || !imgUrl.startsWith("/api/uploads/") || seen.has(imgUrl)) continue;
        seen.add(imgUrl);
        candidates.push({ url: imgUrl, keywords: kws, priority: 1 });
      }
    }
  } catch {}

  return candidates;
}

/** Picks the best matching image path for guides or journal dispatches. */
export async function pickBestImageForText(
  haystack: string,
  fallback = "/images/trips/everest.jpg",
  options?: { folder?: "trips" | "blog"; labelSlug?: string }
): Promise<string> {
  const pool = await buildMediaPool();
  const lower = haystack.toLowerCase();
  const ranked = pool
    .map((m) => ({ url: m.url, score: scoreMediaCandidate(lower, m) }))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score);

  if (ranked[0] && ranked[0].score >= 4) {
    return ranked[0].url;
  }

  const fetched = await fetchAndCacheInternetImages({
    query: haystack,
    folder: options?.folder ?? "blog",
    labelSlug: options?.labelSlug ?? haystack,
    limit: 1,
  });
  if (fetched[0]) return fetched[0];

  return ranked[0]?.url || fallback;
}

/**
 * Auto-attaches matching local + admin-uploaded Media Library photos and published
 * Travel Guides to the imported trip and its itinerary stages (avoiding back-to-back
 * duplicate day photos).
 */
export async function autoLinkMediaAndGuides(
  trip: ParsedTrip,
  options?: { autoLinkMedia?: boolean; autoLinkGuides?: boolean }
): Promise<{
  trip: ParsedTrip;
  linkedGuidesCount: number;
  linkedImagesCount: number;
}> {
  const linkMedia = options?.autoLinkMedia !== false;
  const linkGuides = options?.autoLinkGuides !== false;

  const [guides, mediaPool] = await Promise.all([
    linkGuides
      ? prisma.travelGuide.findMany({
          where: { isPublished: true },
          select: {
            slug: true,
            title: true,
            location: true,
            focusKeyword: true,
          },
          orderBy: { updatedAt: "desc" },
        })
      : Promise.resolve<TravelGuideSummaryDTO[]>([]),
    linkMedia ? buildMediaPool() : Promise.resolve<MediaCandidate[]>([]),
  ]);

  let heroImage = trip.heroImage;
  let gallery = trip.gallery ?? [];
  let linkedGuidesCount = 0;
  let linkedImagesCount = 0;

  if (linkMedia) {
    const tripHaystack = `${trip.name} ${trip.regionName} ${trip.area} ${trip.categoryNames.join(" ")} ${trip.overview}`.toLowerCase();
    const rankedMedia = mediaPool
      .map((m) => ({ url: m.url, score: scoreMediaCandidate(tripHaystack, m) }))
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score);

    const topScore = rankedMedia[0]?.score ?? 0;
    const internetUrls =
      topScore < 4 || rankedMedia.length < 3
        ? await fetchAndCacheInternetImages({
            query: `${trip.name} ${trip.regionName || trip.area}`.trim(),
            folder: "trips",
            labelSlug: trip.slug || trip.name,
            limit: 3,
          })
        : [];

    // Prefer strong local client photos first; use fetched local WebPs when no strong local match or to enrich gallery
    const mergedUrls =
      topScore >= 4
        ? Array.from(new Set([...rankedMedia.map((m) => m.url), ...internetUrls]))
        : Array.from(new Set([...internetUrls, ...rankedMedia.map((m) => m.url)]));

    heroImage = mergedUrls[0] || "/images/trips/everest.jpg";
    gallery = mergedUrls.slice(1, 5);
    linkedImagesCount = mergedUrls.length > 0 ? 1 + gallery.length : 0;

    // Add fetched WebP images into the pool so itinerary days can also use them
    const tripKeywords = `${trip.name} ${trip.regionName} ${trip.area}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 4);
    for (const fetchedUrl of internetUrls) {
      if (!mediaPool.some((m) => m.url === fetchedUrl)) {
        mediaPool.push({ url: fetchedUrl, keywords: tripKeywords, priority: 1 });
      }
    }
  }

  let lastDayImg = "";
  const enrichedItinerary = trip.itinerary.map((day) => {
    const matchedGuide = linkGuides
      ? matchTravelGuideForDayTitle(`${day.title} ${day.note}`, guides)
      : null;

    let dayImg: string | undefined;
    if (linkMedia) {
      const dayText = `${day.title} ${day.accommodation} ${day.note}`.toLowerCase();
      const rankedDay = mediaPool
        .map((m) => ({ url: m.url, score: scoreMediaCandidate(dayText, m) }))
        .filter((m) => m.score >= 2)
        .sort((a, b) => b.score - a.score);

      const picked =
        rankedDay.find((m) => m.url !== lastDayImg) ?? rankedDay[0];
      if (picked && picked.url !== lastDayImg) {
        dayImg = picked.url;
        lastDayImg = picked.url;
        linkedImagesCount += 1;
      }
    }

    if (matchedGuide) linkedGuidesCount += 1;

    return {
      ...day,
      ...(dayImg ? { image: dayImg } : {}),
      ...(matchedGuide
        ? {
            guideLabel: matchedGuide.title,
            guideUrl: `/guides/${matchedGuide.slug}`,
          }
        : {}),
    };
  });

  return {
    trip: {
      ...trip,
      ...(heroImage ? { heroImage } : {}),
      ...(gallery.length > 0 ? { gallery } : {}),
      itinerary: enrichedItinerary,
    },
    linkedGuidesCount,
    linkedImagesCount,
  };
}
