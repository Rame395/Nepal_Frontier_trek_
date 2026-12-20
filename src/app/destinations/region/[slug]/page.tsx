import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TaxonomyLandingView } from "@/components/destinations/TaxonomyLandingView";
import { JsonLd } from "@/components/seo/JsonLd";
import { REGIONS } from "@/data/trips";
import {
  getDestinationTaxonomy,
  getPublishedTripsByFilter,
  getRegionBySlug,
  getSiteSettings,
} from "@/lib/data";
import {
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildCollectionItemListJsonLd,
} from "@/lib/seo";

export async function generateStaticParams() {
  try {
    const taxonomy = await getDestinationTaxonomy();
    if (taxonomy.regions.length === 0) return [{ slug: "__placeholder__" }];
    return taxonomy.regions.map((r) => ({ slug: r.slug }));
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
  const [region, settings] = await Promise.all([
    getRegionBySlug(slug),
    getSiteSettings(),
  ]);
  const fallbackRegion = !region ? REGIONS.find((r) => r.id === slug) : null;

  if (!region && !fallbackRegion) {
    return {
      title: "Region Not Found",
      robots: { index: false, follow: false },
    };
  }

  const regionName = region?.name ?? fallbackRegion!.label;
  const countryName = region?.country?.name ?? "Nepal";
  const title =
    region?.metaTitle?.trim() ||
    `${regionName} Treks & Guided Routes in ${countryName} | ${settings.siteName}`;
  const description =
    region?.metaDescription?.trim() ||
    region?.blurb?.trim() ||
    `Discover acclimatization-first trekking itineraries, altitudes, permits, and Sherpa-guided departures across ${regionName}, ${countryName}.`;
  const canonical = absoluteUrl(`/destinations/region/${region?.slug ?? slug}`);
  const ogImage = absoluteUrl(region?.heroImage || settings.defaultOgImage);
  const focusKw = region?.focusKeyword?.trim();

  return {
    title: { absolute: title },
    description,
    keywords: [
      ...(focusKw ? [focusKw] : []),
      `${regionName} trek`,
      `${regionName} trekking`,
      `${countryName} trekking`,
      settings.siteName,
    ],
    alternates: { canonical },
    openGraph: {
      type: "website",
      siteName: settings.siteName,
      title,
      description,
      url: canonical,
      images: [{ url: ogImage, width: 1200, height: 630, alt: regionName }],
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

async function RegionLandingContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [region, trips, taxonomy] = await Promise.all([
    getRegionBySlug(slug),
    getPublishedTripsByFilter({ region: slug }),
    getDestinationTaxonomy(),
  ]);

  const fallbackRegion = !region ? REGIONS.find((r) => r.id === slug) : null;

  if (!region && !fallbackRegion) {
    notFound();
  }

  const regionName = region?.name ?? fallbackRegion!.label;
  const regionSlug = region?.slug ?? fallbackRegion!.id;
  const countryName = region?.country?.name ?? "Nepal";
  const countrySlug = region?.country?.slug ?? "nepal";

  const siblings = taxonomy.regions
    .filter((r) => r.countrySlug === countrySlug)
    .map((r) => ({
      label: r.name,
      href: `/destinations/region/${r.slug}`,
      active: r.slug === regionSlug,
    }));

  const description =
    region?.blurb?.trim() ||
    `Explore guided treks, high passes, and teahouse itineraries across ${regionName} in ${countryName}, led by seasoned Sherpa professionals.`;

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Destinations", path: "/destinations" },
          {
            name: countryName,
            path: `/destinations/country/${countrySlug}`,
          },
          { name: regionName, path: `/destinations/region/${regionSlug}` },
        ])}
      />
      <JsonLd
        data={buildCollectionItemListJsonLd({
          name: `${regionName} Treks & Routes`,
          description,
          path: `/destinations/region/${regionSlug}`,
          trips,
        })}
      />
      <TaxonomyLandingView
        eyebrow={`${countryName} · Trekking Region`}
        title={regionName}
        description={description}
        heroImage={region?.heroImage || "/images/trips/manaslu.jpg"}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Destinations", href: "/destinations" },
          {
            label: countryName,
            href: `/destinations/country/${countrySlug}`,
          },
          { label: regionName },
        ]}
        trips={trips}
        siblingTitle={`Trekking Regions in ${countryName}`}
        siblings={siblings}
        seoContent={region?.seoContent ?? null}
      />
    </>
  );
}

export default function RegionLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center font-mono text-sm text-[#3f6e15]">
          Loading Regional Routes…
        </div>
      }
    >
      <RegionLandingContent params={params} />
    </Suspense>
  );
}
