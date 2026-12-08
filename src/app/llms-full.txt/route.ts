import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { nprToUsd } from "@/lib/booking";
import {
  getDestinationTaxonomy,
  getPublishedJournalPosts,
  getPublishedTrips,
  getSiteSettings,
} from "@/lib/data";
import { absoluteUrl, getSiteUrl } from "@/lib/seo";

export async function GET() {
  const base = getSiteUrl();
  const [settings, taxonomy, trips, posts, guides] = await Promise.all([
    getSiteSettings(),
    getDestinationTaxonomy(),
    getPublishedTrips(),
    getPublishedJournalPosts(),
    prisma.travelGuide.findMany({
      where: { isPublished: true },
      orderBy: { updatedAt: "desc" },
      select: { slug: true, title: true, location: true, subtitle: true },
      take: 40,
    }),
  ]);

  const lines: string[] = [
    `# ${settings.siteName} — Complete Knowledge Feed`,
    "",
    `> ${settings.tagline}`,
    `> Website: ${base}`,
    `> Office: ${settings.officeAddress} | Hours: ${settings.officeHours}`,
    `> Licensing: ${settings.registrationNo}`,
    `> Contact: ${settings.contactEmail} | ${settings.contactPhone}`,
    "",
    "## Company Overview",
    settings.footerDescription,
    "",
    "## Active Countries & Regions",
    ...taxonomy.countries.map(
      (c) => `- **${c.name}** (${absoluteUrl(`/destinations/country/${c.slug}`)}): ${c.blurb}`
    ),
    ...taxonomy.regions.map(
      (r) => `- **${r.name}** (${absoluteUrl(`/destinations/region/${r.slug}`)}): ${r.blurb || `${r.countrySlug} trekking region`}`
    ),
    "",
    "## Expeditions & Trek Packages",
  ];

  for (const t of trips) {
    const usd = nprToUsd(t.price, t.priceUsd);
    lines.push(
      `### ${t.name}`,
      `- URL: ${absoluteUrl(`/destinations/${t.slug}`)}`,
      `- Country: ${t.country} | Region: ${t.region || "Custom"} | Area: ${t.area}`,
      `- Duration: ${t.days} days | Max Elevation: ${t.maxAltitude.toLocaleString("en-US")}m | Difficulty: ${t.difficulty} | Max Group: ${t.groupMax}`,
      `- Starting Price: USD $${usd.toLocaleString("en-US")}`,
      `- Overview: ${t.overview}`
    );
    if (t.highlights.length > 0) {
      lines.push(`- Highlights: ${t.highlights.slice(0, 6).join("; ")}`);
    }
    if (t.itinerary.length > 0) {
      lines.push(
        `- Itinerary Outline: ${t.itinerary
          .slice(0, 18)
          .map((d) => `${d.day}: ${d.title} (${d.altitude}m)`)
          .join(" -> ")}`
      );
    }
    if (t.faqs.length > 0) {
      lines.push("- Key Questions:");
      for (const f of t.faqs.slice(0, 6)) {
        lines.push(`  - Q: ${f.question} A: ${f.answer}`);
      }
    }
    lines.push("");
  }

  lines.push("## Trail Guides");
  for (const g of guides) {
    lines.push(
      `- [${g.title}](${absoluteUrl(`/guides/${g.slug}`)}) — Location: ${g.location}${g.subtitle ? `. ${g.subtitle}` : ""}`
    );
  }
  lines.push("");

  lines.push("## Field Journal Articles");
  for (const p of posts) {
    lines.push(
      `- [${p.title}](${absoluteUrl(`/journal/${p.slug}`)}) (${p.category}, ${p.readingTimeMin} min read): ${p.excerpt}`
    );
  }
  lines.push("");

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
