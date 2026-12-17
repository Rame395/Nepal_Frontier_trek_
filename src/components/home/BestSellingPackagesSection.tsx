"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Mountain,
} from "lucide-react";
import { formatTripTariffLabel } from "@/lib/booking";
import type { TripDTO } from "@/lib/types";

export default function BestSellingPackagesSection({
  trips,
}: {
  trips: TripDTO[];
}) {
  const bestSellers = useMemo(() => {
    const sorted = [...trips].sort((a, b) => {
      if (Boolean(a.isTopTrek) !== Boolean(b.isTopTrek)) {
        return a.isTopTrek ? -1 : 1;
      }
      if (a.isFeatured !== b.isFeatured) {
        return a.isFeatured ? -1 : 1;
      }
      const rankA = a.featuredOrder > 0 ? a.featuredOrder : 999;
      const rankB = b.featuredOrder > 0 ? b.featuredOrder : 999;
      if (rankA !== rankB) return rankA - rankB;
      return a.name.localeCompare(b.name);
    });
    return sorted.slice(0, 8);
  }, [trips]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);

  const syncScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < maxScroll - 4);
    setScrollProgress(maxScroll > 0 ? el.scrollLeft / maxScroll : 0);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    syncScrollState();
    el.addEventListener("scroll", syncScrollState, { passive: true });
    window.addEventListener("resize", syncScrollState);
    return () => {
      el.removeEventListener("scroll", syncScrollState);
      window.removeEventListener("resize", syncScrollState);
    };
  }, [syncScrollState, bestSellers.length]);

  const scrollByCards = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const cardStep = firstCard ? firstCard.offsetWidth + 20 : 320;
    const step =
      window.innerWidth >= 768
        ? Math.max(cardStep, Math.round(el.clientWidth * 0.78))
        : cardStep;

    if (direction === 1 && !canScrollRight) {
      el.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    if (direction === -1 && !canScrollLeft) {
      el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
      return;
    }

    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  if (bestSellers.length === 0) return null;

  return (
    <section
      id="best-selling-packages"
      aria-label="Our best-selling packages"
      className="w-full bg-[#faf8f4] py-16 sm:py-20 lg:py-24 border-b border-[#e3ddd3]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto">
          <div
            className="inline-flex items-center justify-center gap-1.5 mb-4"
            aria-hidden="true"
          >
            <span className="h-[3px] w-8 rounded-full bg-[#102019]" />
            <span className="h-[3px] w-8 rounded-full bg-[#f7841e]" />
          </div>

          <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight leading-[1.12]">
            <span className="text-[#102019]">Our best-selling </span>
            <span className="text-[#f7841e]">packages</span>
          </h2>

          <p className="mt-3.5 text-[15px] sm:text-base text-[#57534e] leading-relaxed max-w-xl mx-auto">
            Our most-booked Himalayan treks and peak itineraries, chosen by
            returning trekkers for balanced acclimatisation and direct Kathmandu
            pricing.
          </p>
        </div>

        {/* Responsive Carousel with Integrated Side Handles */}
        <div className="relative mt-10 sm:mt-12">
          {(canScrollLeft || canScrollRight) && (
            <>
              <button
                type="button"
                onClick={() => scrollByCards(-1)}
                aria-label="Previous best-selling packages"
                className="hidden md:flex items-center justify-center absolute -left-4 lg:-left-5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full border border-[#e3ddd3] bg-white/95 text-[#102019] shadow-md backdrop-blur-xs transition-all duration-200 hover:bg-[#f7841e] hover:text-white hover:border-[#f7841e] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7841e]"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={2.2} />
              </button>

              <button
                type="button"
                onClick={() => scrollByCards(1)}
                aria-label="Next best-selling packages"
                className="hidden md:flex items-center justify-center absolute -right-4 lg:-right-5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full border border-[#e3ddd3] bg-white/95 text-[#102019] shadow-md backdrop-blur-xs transition-all duration-200 hover:bg-[#f7841e] hover:text-white hover:border-[#f7841e] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7841e]"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={2.2} />
              </button>
            </>
          )}

          <div
            ref={scrollRef}
            className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pt-2 -mt-2 pb-3 -mx-1 px-1"
          >
            {bestSellers.map((trip, index) => {
              const priceLabel = formatTripTariffLabel(trip, { prefix: "From " });
              const rankLabel = `#${String(index + 1).padStart(2, "0")}`;

              return (
                <Link
                  key={trip.id}
                  href={`/destinations/${trip.slug}`}
                  className="group relative shrink-0 snap-start w-[82vw] max-w-[340px] sm:max-w-none sm:w-[calc((100%-20px)/2)] md:w-[calc((100%-40px)/3)] xl:w-[calc((100%-60px)/4)] h-[380px] sm:h-[420px] xl:h-[440px] rounded-[16px] overflow-hidden bg-[#102019] border border-[#102019]/12 hover:border-[#f7841e]/60 shadow-[0_6px_22px_rgba(16,32,25,0.08)] hover:shadow-[0_18px_38px_rgba(16,32,25,0.18)] transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1"
                >
                  <Image
                    src={trip.image}
                    alt={trip.name}
                    fill
                    unoptimized={trip.image.startsWith("/api/uploads/")}
                    sizes="(max-width: 640px) 82vw, (max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
                    className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  />

                  {/* Top & Bottom Contrast Scrims */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#07120d]/55 via-transparent to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-60 bg-gradient-to-t from-[#07120d]/95 via-[#07120d]/55 to-transparent"
                  />

                  {/* Top Bar: Rank + Price Pill & Action Arrow */}
                  <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#07120d]/72 backdrop-blur-xs border border-white/15 px-2.5 py-1 text-xs font-semibold text-white tabular-nums">
                      <span className="text-[#f7841e] font-bold">
                        {rankLabel}
                      </span>
                      <span className="text-white/35" aria-hidden="true">
                        ·
                      </span>
                      <span>From {priceLabel}</span>
                    </div>

                    <span className="w-9 h-9 rounded-[10px] bg-white/15 backdrop-blur-xs border border-white/20 text-white group-hover:bg-[#f7841e] group-hover:border-[#f7841e] flex items-center justify-center transition-colors shrink-0">
                      <ArrowUpRight
                        className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        strokeWidth={2}
                      />
                    </span>
                  </div>

                  {/* Bottom Metadata Overlay */}
                  <div className="absolute inset-x-0 bottom-0 p-5 flex flex-col justify-end">
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-white/80 mb-1.5 truncate">
                      <MapPin
                        className="w-3.5 h-3.5 text-[#f7841e] shrink-0"
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                      <span className="truncate">{trip.area}</span>
                    </span>

                    <h3 className="font-heading text-[20px] sm:text-[21px] font-semibold leading-[1.2] text-white group-hover:text-white transition-colors line-clamp-2">
                      {trip.name}
                    </h3>

                    <div className="mt-3.5 pt-3 border-t border-white/15 flex items-center justify-between gap-2 text-[12px] sm:text-[12.5px] font-medium text-white/90 tabular-nums">
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <Mountain
                          className="w-3.5 h-3.5 text-[#f7841e] shrink-0"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                        <span>
                          {trip.maxAltitude > 0
                            ? `${trip.maxAltitude.toLocaleString("en-US")} m`
                            : trip.difficulty}
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 shrink-0">
                        <Clock
                          className="w-3.5 h-3.5 text-[#f7841e] shrink-0"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                        <span>
                          {trip.days} {trip.days === 1 ? "Day" : "Days"}
                        </span>
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Bottom Progress Bar, Mobile Navigation & Catalog Link */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
            <div className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className="h-1.5 w-28 sm:w-36 rounded-full bg-[#e3ddd3] overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-[#f7841e] transition-all duration-300"
                  style={{
                    width: `${Math.max(25, Math.round((0.25 + scrollProgress * 0.75) * 100))}%`,
                  }}
                />
              </div>
              <span className="text-xs font-medium text-[#6b665f] tabular-nums">
                Top {bestSellers.length} packages
              </span>
            </div>

            {/* Mobile Carousel Buttons */}
            {(canScrollLeft || canScrollRight) && (
              <div className="flex md:hidden items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollByCards(-1)}
                  aria-label="Previous best-selling packages"
                  className="w-9 h-9 rounded-full border border-[#dcd4c6] bg-white text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByCards(1)}
                  aria-label="Next best-selling packages"
                  className="w-9 h-9 rounded-full border border-[#dcd4c6] bg-white text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>
            )}
          </div>

          <Link
            href="/destinations"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#102019] hover:text-[#f7841e] transition-colors"
          >
            <span>Browse all {trips.length} treks</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </Link>
        </div>
      </div>
    </section>
  );
}
