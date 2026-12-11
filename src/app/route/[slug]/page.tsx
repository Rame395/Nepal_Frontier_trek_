import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getPublishedTrekRoutes,
  getSiteSettings,
  getTrekRouteBySlug,
} from "@/lib/data";
import { buildBreadcrumbJsonLd, buildTrekRouteMetadata } from "@/lib/seo";
import RouteDetailsClient from "./RouteDetailsClient";

const LEGACY_ROUTE_TO_TRIP_SLUG: Record<string, string> = {
  "annapurna-sanctuary": "annapurna-base-camp-trek",
  "khumbu-glacier-traverse": "everest-three-high-passes-trek",
  "upper-mustang": "upper-mustang-trek",
  "kanchenjunga-traverse": "kanchenjunga-base-camp-trek",
  "manaslu-circuit": "manaslu-circuit-trek",
  "gokyo-lakes-renjo-la": "gokyo-valley-trek",
  "langtang-valley": "langtang-valley-trek",
};

export async function generateStaticParams() {
  try {
    const treks = await getPublishedTrekRoutes();
    if (treks.length === 0) return [{ slug: "__placeholder__" }];
    return treks.map((trek) => ({
      slug: trek.slug,
    }));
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
  const [trek, settings] = await Promise.all([
    getTrekRouteBySlug(slug),
    getSiteSettings(),
  ]);

  if (!trek) {
    return {
      title: "Route Dossier Not Found",
      robots: { index: false, follow: false },
    };
  }

  return buildTrekRouteMetadata(trek, settings);
}

async function RouteDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const targetTripSlug = LEGACY_ROUTE_TO_TRIP_SLUG[slug];
  if (targetTripSlug) {
    redirect(`/destinations/${targetTripSlug}`);
  }

  const trek = await getTrekRouteBySlug(slug);

  if (!trek) {
    notFound();
  }

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Treks Directory", path: "/treks" },
          { name: trek.name, path: `/route/${trek.slug}` },
        ])}
      />
      <RouteDetailsClient trek={trek} />
    </>
  );
}

export default function RouteDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p className="font-headline-sm text-primary">
            Loading Expedition Dossier...
          </p>
        </div>
      }
    >
      <RouteDetailContent params={params} />
    </Suspense>
  );
}
