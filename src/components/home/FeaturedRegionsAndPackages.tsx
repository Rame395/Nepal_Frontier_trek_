"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gauge,
  MapPin,
  Mountain,
} from "lucide-react";
import { formatTripTariffLabel } from "@/lib/booking";
import type { DestinationRegionDTO, TripDTO } from "@/lib/types";

const MONTH_ABBR = [
  "",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatSeasonRange(months: number[]): string {
  const unique = Array.from(
    new Set(months.filter((m) => m >= 1 && m <= 12))
  ).sort((a, b) => a - b);
  if (unique.length === 0) return "Mar–May, Sep–Nov";

  const ranges: string[] = [];
  let start = unique[0];
  let end = unique[0];
  for (let i = 1; i < unique.length; i++) {
    if (unique[i] === end + 1) {
      end = unique[i];
    } else {
      ranges.push(
        start === end
          ? MONTH_ABBR[start]
          : `${MONTH_ABBR[start]}–${MONTH_ABBR[end]}`
      );
      start = unique[i];
      end = unique[i];
    }
  }
  ranges.push(
    start === end ? MONTH_ABBR[start] : `${MONTH_ABBR[start]}–${MONTH_ABBR[end]}`
  );
  return ranges.slice(0, 2).join(", ");
}

const REGION_PRIORITY = ["everest", "annapurna", "manaslu", "langtang", "mustang"];

function RouteSlideCard({ trip }: { trip: TripDTO }) {
  const priceLabel = formatTripTariffLabel(trip, { prefix: "From " });
  const summary = (trip.tagline || trip.overview || "").trim();

  return (
    <article
      className="group shrink-0 w-[85vw] sm:w-[calc(50%-12px)] lg:w-[calc((100%-56px)/3)] snap-start rounded-[16px] border border-[#e3ddd3] bg-white overflow-hidden flex flex-col shadow-[0_2px_10px_rgba(15,46,33,0.04)] hover:shadow-[0_14px_32px_rgba(15,46,33,0.10)] hover:border-[#102019]/25 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5"
    >
      <Link
        href={`/destinations/${trip.slug}`}
        className="relative aspect-[16/10] w-full bg-[#ece7de] overflow-hidden block"
      >
        <Image
          src={trip.image}
          alt={trip.name}
          fill
          unoptimized={trip.image.startsWith("/api/uploads/")}
          sizes="(max-width: 768px) 85vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#091e15]/45 via-[#091e15]/10 to-transparent"
        />
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-[8px] bg-[#091e15]/80 backdrop-blur-xs border border-white/15 px-2.5 py-1 text-xs font-medium text-white">
          <MapPin className="w-3.5 h-3.5 text-white/80 shrink-0" strokeWidth={1.75} />
          <span>{trip.area}</span>
        </span>
        {trip.badge ? (
          <span className="absolute top-3 right-3 rounded-[8px] bg-[#f7841e]/95 px-2.5 py-1 text-[11px] font-semibold text-white">
            {trip.badge}
          </span>
        ) : null}
      </Link>

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
        <div>
          <Link
            href={`/destinations/${trip.slug}`}
            className="block font-heading text-[20px] font-semibold leading-snug text-[#0f2e21] group-hover:text-[#f7841e] transition-colors"
          >
            {trip.name}
          </Link>

          {summary ? (
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#57534e] line-clamp-2 min-h-[2.65rem]">
              {summary}
            </p>
          ) : null}

          <div className="mt-4 rounded-[10px] border border-[#e7e1d7] bg-[#e7e1d7] overflow-hidden grid grid-cols-2 gap-px">
            <div className="bg-[#faf8f4] px-3 py-2.5 min-w-0">
              <div className="flex items-center gap-1.5 text-[#6b665f]">
                <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
                <span className="text-[11px] font-medium leading-none">
                  Duration
                </span>
              </div>
              <span className="mt-1.5 block text-[12px] sm:text-[12.5px] font-semibold text-[#102019] leading-snug tabular-nums">
                {trip.days} {trip.days === 1 ? "day" : "days"}
              </span>
            </div>

            <div className="bg-[#faf8f4] px-3 py-2.5 min-w-0">
              <div className="flex items-center gap-1.5 text-[#6b665f]">
                <Mountain className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
                <span className="text-[11px] font-medium leading-none">
                  Max altitude
                </span>
              </div>
              <span className="mt-1.5 block text-[12px] sm:text-[12.5px] font-semibold text-[#102019] leading-snug tabular-nums">
                {trip.maxAltitude > 0
                  ? `${trip.maxAltitude.toLocaleString("en-US")} m`
                  : "Valley route"}
              </span>
            </div>

            <div className="bg-[#faf8f4] px-3 py-2.5 min-w-0">
              <div className="flex items-center gap-1.5 text-[#6b665f]">
                <Gauge className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
                <span className="text-[11px] font-medium leading-none">
                  Difficulty
                </span>
              </div>
              <span className="mt-1.5 block text-[12px] sm:text-[12.5px] font-semibold text-[#102019] leading-snug tabular-nums">
                {trip.difficulty}
              </span>
            </div>

            <div className="bg-[#faf8f4] px-3 py-2.5 min-w-0">
              <div className="flex items-center gap-1.5 text-[#6b665f]">
                <Calendar className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
                <span className="text-[11px] font-medium leading-none">
                  Best season
                </span>
              </div>
              <span className="mt-1.5 block text-[12px] sm:text-[12.5px] font-semibold text-[#102019] leading-snug tabular-nums">
                {formatSeasonRange(trip.seasonMonths)}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#efeae0] flex items-end justify-between gap-3">
          <div className="tabular-nums">
            <span className="text-[11.5px] text-[#6b665f] block leading-none mb-1.5">
              Starting from
            </span>
            <div className="flex items-baseline gap-1">
              <span className="font-heading text-[20px] sm:text-[22px] font-semibold text-[#0f2e21] leading-none">
                {priceLabel}
              </span>
              <span className="text-xs text-[#6b665f]">/ person</span>
            </div>
          </div>

          <Link
            href={`/destinations/${trip.slug}`}
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#f7841e]/30 bg-[#fdf4ec] px-3 sm:px-3.5 py-2 text-[13px] font-semibold text-[#f7841e] group-hover:bg-[#f7841e] group-hover:text-white group-hover:border-[#f7841e] transition-colors shrink-0"
          >
            <span>View itinerary</span>
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              strokeWidth={2}
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function FeaturedRegionsAndPackages({
  trips,
  regions,
}: {
  trips: TripDTO[];
  regions: DestinationRegionDTO[];
}) {
  const [selectedRegion, setSelectedRegion] = useState<string>("all");

  const regionTabs = useMemo(() => {
    const counts = new Map<string, number>();
    for (const trip of trips) {
      if (trip.region) {
        counts.set(trip.region, (counts.get(trip.region) ?? 0) + 1);
      }
    }

    const active = regions.filter((r) => (counts.get(r.slug) ?? 0) > 0);
    active.sort((a, b) => {
      const ia = REGION_PRIORITY.indexOf(a.slug);
      const ib = REGION_PRIORITY.indexOf(b.slug);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.sortOrder - b.sortOrder;
    });

    return active.slice(0, 6).map((r) => ({
      slug: r.slug,
      name: r.name,
      count: counts.get(r.slug) ?? 0,
    }));
  }, [regions, trips]);

  const displayedTrips = useMemo(() => {
    const pool =
      selectedRegion === "all"
        ? trips
        : trips.filter((t) => t.region === selectedRegion);

    const sorted = [...pool].sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      const rankA = a.featuredOrder > 0 ? a.featuredOrder : 999;
      const rankB = b.featuredOrder > 0 ? b.featuredOrder : 999;
      if (rankA !== rankB) return rankA - rankB;
      return a.name.localeCompare(b.name);
    });
    return sorted;
  }, [selectedRegion, trips]);

  const sliderRef = useRef<HTMLDivElement | null>(null);
  const isPausedRef = useRef(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = sliderRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;
    el.scrollTo({ left: 0, behavior: "auto" });
    updateScrollButtons();
  }, [selectedRegion, displayedTrips.length, updateScrollButtons]);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [updateScrollButtons]);

  const scrollSlider = useCallback((direction: -1 | 1, stepByCard = false) => {
    const el = sliderRef.current;
    if (!el) return;

    const firstCard = el.firstElementChild as HTMLElement | null;
    const gap = window.innerWidth >= 1024 ? 28 : 24;
    const cardStep = firstCard ? firstCard.offsetWidth + gap : 360;
    const step = stepByCard ? cardStep : Math.max(cardStep, Math.round(el.clientWidth * 0.85));

    if (direction === 1 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) {
      el.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    if (direction === -1 && el.scrollLeft <= 8) {
      el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
      return;
    }

    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (displayedTrips.length <= 1) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const id = window.setInterval(() => {
      if (isPausedRef.current) return;
      const el = sliderRef.current;
      if (!el || el.scrollWidth <= el.clientWidth + 8) return;
      scrollSlider(1, true);
    }, 4500);

    return () => window.clearInterval(id);
  }, [displayedTrips.length, selectedRegion, scrollSlider]);

  if (trips.length === 0) return null;

  const activeTab = regionTabs.find((t) => t.slug === selectedRegion) ?? null;

  return (
    <section
      id="featured-treks"
      aria-label="Featured trekking regions and routes"
      className="w-full bg-[#f8f6f2] py-16 lg:py-24 border-b border-[#e3ddd3]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Two-Color Section Header */}
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center justify-center gap-1.5 mb-4" aria-hidden="true">
            <span className="h-[3px] w-8 rounded-full bg-[#102019]" />
            <span className="h-[3px] w-8 rounded-full bg-[#f7841e]" />
          </div>

          <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight leading-[1.14]">
            <span className="text-[#102019]">Featured trekking </span>
            <span className="text-[#f7841e]">regions &amp; routes</span>
          </h2>

          <p className="mt-3.5 text-[15px] sm:text-base text-[#57534e] leading-relaxed max-w-xl mx-auto">
            Explore our highest-demand itineraries across Everest, Annapurna,
            Manaslu, and Langtang with clear elevation, best seasons, and direct
            USD pricing.
          </p>
        </div>

        {/* Centered Segmented Region Filter Bar */}
        <div className="mt-8 flex justify-start sm:justify-center">
          <div
            role="tablist"
            aria-label="Filter routes by region"
            className="inline-flex items-center gap-1 p-1.5 rounded-[14px] bg-white border border-[#e3ddd3] shadow-[0_1px_4px_rgba(15,46,33,0.04)] max-w-full overflow-x-auto no-scrollbar"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedRegion === "all"}
              onClick={() => setSelectedRegion("all")}
              className={`shrink-0 inline-flex items-center gap-2 rounded-[10px] px-4 py-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7841e] focus-visible:ring-offset-1 ${
                selectedRegion === "all"
                  ? "bg-[#f7841e] text-white shadow-xs"
                  : "text-[#57534e] hover:text-[#f7841e] hover:bg-[#fdf4ec]"
              }`}
            >
              <span>All regions</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                  selectedRegion === "all"
                    ? "bg-white/20 font-semibold text-white"
                    : "bg-[#f3efe8] font-medium text-[#6b665f]"
                }`}
              >
                {trips.length}
              </span>
            </button>

            {regionTabs.map((tab) => {
              const active = selectedRegion === tab.slug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedRegion(tab.slug)}
                  className={`shrink-0 inline-flex items-center gap-2 rounded-[10px] px-4 py-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7841e] focus-visible:ring-offset-1 ${
                    active
                      ? "bg-[#f7841e] text-white shadow-xs"
                      : "text-[#57534e] hover:text-[#f7841e] hover:bg-[#fdf4ec]"
                  }`}
                >
                  <span>{tab.name}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                      active
                        ? "bg-white/20 font-semibold text-white"
                        : "bg-[#f3efe8] font-medium text-[#6b665f]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Route Cards Slider (Preserving Page Container Margins & 3-Column Card Geometry) */}
        <div
          className="relative mt-10 group/slider"
          onMouseEnter={() => {
            isPausedRef.current = true;
          }}
          onMouseLeave={() => {
            isPausedRef.current = false;
          }}
          onFocusCapture={() => {
            isPausedRef.current = true;
          }}
          onBlurCapture={() => {
            isPausedRef.current = false;
          }}
        >
          {(canScrollLeft || canScrollRight) && (
            <>
              <button
                type="button"
                onClick={() => scrollSlider(-1)}
                aria-label="Scroll previous trekking routes"
                className="hidden md:flex items-center justify-center absolute -left-4 lg:-left-5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full border border-[#e3ddd3] bg-white/95 text-[#102019] shadow-md backdrop-blur-xs transition-all duration-200 hover:bg-[#f7841e] hover:text-white hover:border-[#f7841e] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7841e]"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={2.2} />
              </button>

              <button
                type="button"
                onClick={() => scrollSlider(1)}
                aria-label="Scroll next trekking routes"
                className="hidden md:flex items-center justify-center absolute -right-4 lg:-right-5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full border border-[#e3ddd3] bg-white/95 text-[#102019] shadow-md backdrop-blur-xs transition-all duration-200 hover:bg-[#f7841e] hover:text-white hover:border-[#f7841e] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7841e]"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={2.2} />
              </button>
            </>
          )}

          <div
            ref={sliderRef}
            onScroll={updateScrollButtons}
            className="-mx-1 px-1 pt-1 pb-4 flex items-stretch gap-6 lg:gap-7 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
          >
            {displayedTrips.map((trip) => (
              <RouteSlideCard key={trip.id} trip={trip} />
            ))}
          </div>
        </div>

        {/* Centered Bottom CTA Row */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href={
              selectedRegion === "all"
                ? "/destinations"
                : `/destinations/region/${encodeURIComponent(selectedRegion)}`
            }
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#f7841e] hover:bg-[#de7110] text-white px-6 py-3 text-sm font-semibold transition-colors shadow-[0_2px_10px_rgba(247,132,30,0.20)]"
          >
            <span>
              {activeTab
                ? `View all ${activeTab.count} ${activeTab.name} routes`
                : `Explore all ${trips.length} routes`}
            </span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.9} />
          </Link>

          <Link
            href="/contact"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-[10px] border border-[#102019]/25 bg-white hover:bg-[#102019] hover:text-white hover:border-[#102019] text-[#102019] px-5 py-3 text-sm font-semibold transition-colors"
          >
            <span>Plan a custom itinerary</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
