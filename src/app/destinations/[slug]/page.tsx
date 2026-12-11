import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TripDetailView } from "@/components/destinations/TripDetailView";
import { JsonLd } from "@/components/seo/JsonLd";
import prisma from "@/lib/prisma";
import {
  getAllTripSlugs,
  getComparableTrips,
  getDestinationTaxonomy,
  getRelatedTrips,
  getSiteSettings,
  getTripBySlug,
} from "@/lib/data";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildTouristTripJsonLd,
  buildTripMetadata,
} from "@/lib/seo";

export async function generateStaticParams() {
  try {
    const slugs = await getAllTripSlugs();
    if (slugs.length === 0) return [{ slug: "__placeholder__" }];
    return slugs.map((slug) => ({ slug }));
  } catch {
    return [{ slug: "__placeholder__" }];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [trip, settings] = await Promise.all([
    getTripBySlug(slug),
    getSiteSettings(),
  ]);

  if (!trip) {
    return {
      title: "Route Not Found",
      description:
        "That Himalayan journey could not be located in our expedition ledger.",
      robots: { index: false, follow: false },
    };
  }

  return buildTripMetadata(trip, settings);
}

async function DestinationDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [trip, settings] = await Promise.all([
    getTripBySlug(slug),
    getSiteSettings(),
  ]);

  if (!trip) {
    notFound();
  }

  const [related, comparableTrips, travelGuides, taxonomy] = await Promise.all([
    getRelatedTrips(trip.slug, trip.region, trip.categories, 3),
    getComparableTrips(),
    prisma.travelGuide.findMany({
      where: { isPublished: true },
      select: {
        slug: true,
        title: true,
        location: true,
        focusKeyword: true,
      },
      orderBy: { updatedAt: "desc" },
    }),
    getDestinationTaxonomy(),
  ]);

  const regionLabel = trip.region
    ? taxonomy.regions.find((r) => r.slug === trip.region)?.name ??
      trip.region
        .split("-")
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ")
    : null;

  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Destinations", path: "/destinations" },
    ...(trip.region && regionLabel
      ? [{ name: regionLabel, path: `/destinations/region/${trip.region}` }]
      : []),
    { name: trip.name, path: `/destinations/${trip.slug}` },
  ];

  return (
    <>
      <JsonLd data={buildTouristTripJsonLd(trip, settings)} />
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbItems)} />
      {trip.faqs.length > 0 && <JsonLd data={buildFaqJsonLd(trip.faqs)} />}
      <TripDetailView
        trip={trip}
        related={related}
        comparableTrips={comparableTrips}
        whatsappNumber={settings.whatsappNumber}
        contactEmail={settings.contactEmail}
        usdExchangeRate={settings.usdExchangeRate}
        travelGuides={travelGuides}
      />
    </>
  );
}

export default function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#faf8f4] flex items-center justify-center font-mono text-sm text-[#f7841e]">
          Loading Expedition Dossier…
        </div>
      }
    >
      <DestinationDetailContent params={params} />
    </Suspense>
  );
}
