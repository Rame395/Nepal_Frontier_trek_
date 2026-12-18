import Link from "next/link";
import { SafeImage } from "@/components/ui/SafeImage";
import { ArrowRight, Clock, Compass, MapPin, Mountain } from "lucide-react";
import { TripCard } from "@/components/destinations/TripCard";
import { RegionSeoContentSection } from "@/components/destinations/RegionSeoContentSection";
import type { TripDTO } from "@/lib/types";

export interface TaxonomySiblingLink {
  label: string;
  href: string;
  active?: boolean;
}

export interface TaxonomyBreadcrumb {
  label: string;
  href?: string;
}

export function TaxonomyLandingView({
  eyebrow,
  title,
  description,
  heroImage,
  breadcrumbs,
  trips,
  siblingTitle,
  siblings,
  seoContent,
}: {
  eyebrow: string;
  title: string;
  description: string;
  heroImage: string;
  breadcrumbs: TaxonomyBreadcrumb[];
  trips: TripDTO[];
  siblingTitle: string;
  siblings: TaxonomySiblingLink[];
  seoContent?: string | null;
}) {
  const maxAlt =
    trips.length > 0 ? Math.max(...trips.map((t) => t.maxAltitude)) : 0;
  const minDays =
    trips.length > 0 ? Math.min(...trips.map((t) => t.days)) : 0;
  const maxDays =
    trips.length > 0 ? Math.max(...trips.map((t) => t.days)) : 0;

  return (
    <div className="min-h-screen bg-[#fcfbf9] text-[#102019]">
      {/* Sticky Atmospheric Dark-Pine Hero */}
      <section className="sticky top-0 z-0 flex min-h-[340px] sm:min-h-[380px] items-end overflow-hidden bg-[#091e15] pt-28 pb-10 sm:pb-12 text-white">
        <SafeImage
          src={heroImage || "/images/trips/everest.jpg"}
          alt={title}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#091e15]/90 via-[#091e15]/55 to-[#091e15]/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#091e15]/70 via-[#091e15]/25 to-transparent"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <nav
            aria-label="Breadcrumb"
            className="text-xs font-semibold uppercase tracking-[0.2em] flex flex-wrap items-center gap-2 text-white/75"
          >
            {breadcrumbs.map((bc, idx) => (
              <span
                key={`${bc.label}-${idx}`}
                className="inline-flex items-center gap-2"
              >
                {idx > 0 && <span className="text-white/35">/</span>}
                {bc.href ? (
                  <Link
                    href={bc.href}
                    className="hover:text-[#f7841e] transition-colors"
                  >
                    {bc.label}
                  </Link>
                ) : (
                  <span className="text-[#f7841e] font-semibold">
                    {bc.label}
                  </span>
                )}
              </span>
            ))}
          </nav>

          <div className="max-w-3xl space-y-3">
            <p className="inline-flex items-center gap-2 rounded-[6px] border border-white/15 bg-white/10 backdrop-blur-sm px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f7841e]">
              <MapPin className="h-3.5 w-3.5" />
              <span>{eyebrow}</span>
            </p>

            <h1 className="font-heading font-bold text-4xl sm:text-5xl lg:text-[54px] text-white uppercase tracking-tight leading-[1.04]">
              {title}
            </h1>

            <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl">
              {description}
            </p>
          </div>

          <dl className="flex flex-wrap gap-2.5 pt-1">
            <div className="inline-flex items-center gap-2 rounded-[8px] border border-white/15 bg-white/10 backdrop-blur-sm px-3.5 py-2 text-xs sm:text-sm">
              <Compass className="h-4 w-4 text-[#f7841e]" />
              <dt className="text-white/70">Routes:</dt>
              <dd className="font-semibold text-white tabular-nums">
                {trips.length} Guided{" "}
                {trips.length === 1 ? "Itinerary" : "Itineraries"}
              </dd>
            </div>

            {trips.length > 0 && (
              <>
                <div className="inline-flex items-center gap-2 rounded-[8px] border border-white/15 bg-white/10 backdrop-blur-sm px-3.5 py-2 text-xs sm:text-sm">
                  <Mountain className="h-4 w-4 text-[#f7841e]" />
                  <dt className="text-white/70">Apex:</dt>
                  <dd className="font-semibold text-white tabular-nums">
                    {maxAlt.toLocaleString("en-US")} m
                  </dd>
                </div>

                <div className="inline-flex items-center gap-2 rounded-[8px] border border-white/15 bg-white/10 backdrop-blur-sm px-3.5 py-2 text-xs sm:text-sm">
                  <Clock className="h-4 w-4 text-[#f7841e]" />
                  <dt className="text-white/70">Duration:</dt>
                  <dd className="font-semibold text-white tabular-nums">
                    {minDays === maxDays
                      ? `${minDays} days`
                      : `${minDays}–${maxDays} days`}
                  </dd>
                </div>
              </>
            )}
          </dl>
        </div>
      </section>

      {/* Curtain-Reveal Warm Surface */}
      <div className="relative z-20 bg-[#fcfbf9] shadow-[0_-8px_30px_rgba(9,30,21,0.18)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10">
          {/* Sibling Navigation Strip */}
          {siblings.length > 0 && (
            <div className="rounded-[12px] border border-[#e7e3dc] bg-white p-5 shadow-[0_2px_10px_rgba(16,32,25,0.03)] space-y-3">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f7841e]">
                {siblingTitle}
              </p>
              <div className="flex flex-wrap gap-2">
                {siblings.map((sib) => (
                  <Link
                    key={sib.href}
                    href={sib.href}
                    className={`rounded-[8px] px-3.5 py-1.5 text-xs sm:text-[13px] font-medium transition-colors ${
                      sib.active
                        ? "bg-[#102019] text-white font-semibold shadow-xs"
                        : "border border-[#e7e3dc] bg-[#faf8f4] text-[#57534e] hover:border-[#f7841e] hover:text-[#f7841e]"
                    }`}
                  >
                    {sib.label}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Trips Grid */}
          {trips.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {trips.map((trip, i) => (
                <TripCard key={trip.slug} trip={trip} index={i} />
              ))}
            </div>
          ) : (
            <div className="rounded-[14px] border border-[#e7e3dc] bg-white p-10 text-center space-y-4">
              <h2 className="font-heading font-bold text-2xl uppercase tracking-tight text-[#102019]">
                Bespoke {title} Departures Available
              </h2>
              <p className="text-sm text-[#57534e] max-w-xl mx-auto leading-relaxed">
                Our Thamel operations desk organizes private and small-group
                departures across this corridor year-round. Explore all open
                routes or request a custom itinerary.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href="/destinations"
                  className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-[#e7e3dc] bg-[#faf8f4] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e] transition-colors"
                >
                  <span>Browse All Destinations</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2]" />
                </Link>
                <Link
                  href="/contact"
                  className="rounded-[10px] bg-[#f7841e] hover:bg-[#de7110] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors"
                >
                  Request Custom Route
                </Link>
              </div>
            </div>
          )}
        </div>

        <RegionSeoContentSection regionName={title} seoContent={seoContent} />
      </div>
    </div>
  );
}
