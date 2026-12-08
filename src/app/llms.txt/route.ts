import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { nprToUsd } from "@/lib/booking";
import {
  getDestinationTaxonomy,
  getPublishedJournalPosts,
  getPublishedTrekRoutes,
  getPublishedTrips,
  getSiteSettings,
} from "@/lib/data";
import { absoluteUrl, getSiteUrl } from "@/lib/seo";

export async function GET() {
  const base = getSiteUrl();
  const [settings, taxonomy, trips, routes, posts, guides] = await Promise.all([
    getSiteSettings(),
    getDestinationTaxonomy(),
    getPublishedTrips(),
    getPublishedTrekRoutes(),
    getPublishedJournalPosts(),
    prisma.travelGuide.findMany({
      where: { isPublished: true },
      orderBy: { updatedAt: "desc" },
      select: { slug: true, title: true, location: true, subtitle: true },
      take: 30,
    }),
  ]);

  const lines: string[] = [
    `# ${settings.siteName}`,
    "",
    `> ${settings.tagline}. ${settings.defaultMetaDescription}`,
    "",
    `- Website: ${base}`,
    `- Location: ${settings.officeAddress}`,
    `- Registration: ${settings.registrationNo}`,
    `- Contact Email: ${settings.contactEmail}`,
    `- Contact Phone: ${settings.contactPhone}`,
    `- Full Knowledge Feed: ${base}/llms-full.txt`,
    "",
    "## Destinations",
    ...taxonomy.countries.map(
      (c) =>
        `- [${c.name}](${absoluteUrl(`/destinations/country/${c.slug}`)}): ${c.blurb || `Guided trekking and tours in ${c.name}`}`
    ),
    ...taxonomy.regions.map(
      (r) =>
        `- [${r.name}](${absoluteUrl(`/destinations/region/${r.slug}`)}): ${r.blurb || `${r.name} Himalayan routes`}`
    ),
    "",
    "## Trekking & Expedition Packages",
    ...trips.slice(0, 40).map((t) => {
      const usd = nprToUsd(t.price, t.priceUsd);
      return `- [${t.name}](${absoluteUrl(`/destinations/${t.slug}`)}) — ${t.days} days, max ${t.maxAltitude.toLocaleString("en-US")}m, ${t.difficulty}, from USD $${usd.toLocaleString("en-US")}`;
    }),
    "",
    "## Detailed Survey Routes",
    ...routes.slice(0, 20).map(
      (r) =>
        `- [${r.name}](${absoluteUrl(`/route/${r.slug}`)}) — ${r.duration} days, ${r.region}, high point ${r.highestPointName} (${r.highestPoint}m)`
    ),
    "",
    "## Trail Guides",
    ...guides.map(
      (g) =>
        `- [${g.title}](${absoluteUrl(`/guides/${g.slug}`)}) (${g.location})${g.subtitle ? ` — ${g.subtitle}` : ""}`
    ),
    "",
    "## Field Journal",
    ...posts.slice(0, 20).map(
      (p) =>
        `- [${p.title}](${absoluteUrl(`/journal/${p.slug}`)}) — ${p.excerpt}`
    ),
    "",
    "## Policies & Contact",
    `- [Risk-Free Booking Policy](${base}/booking-policy)`,
    `- [Payment Procedure](${base}/payment-procedure)`,
    `- [Legal & Safety Documents](${base}/legal-documents)`,
    `- [Contact Kathmandu Operations](${base}/contact)`,
    "",
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
