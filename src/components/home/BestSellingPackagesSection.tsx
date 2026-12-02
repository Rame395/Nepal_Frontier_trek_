"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Mountain,
} from "lucide-react";
import { formatPriceUsd } from "@/lib/booking";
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
      return (a.featuredOrder ?? 999) - (b.featuredOrder ?? 999);
    });
    return sorted.slice(0, 8);
  }, [trips]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const syncScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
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
    el.scrollBy({
      left: direction * Math.max(280, Math.round(el.clientWidth * 0.85)),
      behavior: "smooth",
    });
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

        {/* Carousel Controls Toolbar */}
        <div className="mt-9 flex items-center justify-between gap-4">
          <p className="text-[13px] font-medium text-[#6b665f] tabular-nums">
            Top {bestSellers.length} Himalayan packages
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCards(-1)}
              disabled={!canScrollLeft}
              aria-label="Previous packages"
              className="w-10 h-10 rounded-[10px] border border-[#ddd6ca] bg-white text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={() => scrollByCards(1)}
              disabled={!canScrollRight}
              aria-label="Next packages"
              className="w-10 h-10 rounded-[10px] border border-[#ddd6ca] bg-white text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* 4-Up Tall Full-Bleed Poster Carousel */}
        <div
          ref={scrollRef}
          className="mt-5 flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-2"
        >
          {bestSellers.map((trip) => {
            const priceLabel = formatPriceUsd(trip.price, trip.priceUsd);
            return (
              <Link
                key={trip.id}
                href={`/destinations/${trip.slug}`}
                className="group relative shrink-0 snap-start w-[82vw] sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-60px)/4)] h-[370px] sm:h-[440px] rounded-[16px] overflow-hidden bg-[#102019] border border-[#102019]/10 shadow-[0_6px_22px_rgba(16,32,25,0.08)] hover:shadow-[0_18px_38px_rgba(16,32,25,0.18)] transition-[box-shadow,transform] duration-300 hover:-translate-y-1"
              >
                <Image
                  src={trip.image}
                  alt={trip.name}
                  fill
                  sizes="(max-width: 640px) 82vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />

                {/* Top & Bottom Editorial Scrims */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#091510]/45 via-transparent to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#08130e]/92 via-[#08130e]/45 to-transparent"
                />

                {/* Top Bar */}
                <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                  <span className="rounded-[8px] bg-[#091510]/65 backdrop-blur-xs border border-white/15 px-2.5 py-1 text-xs font-semibold text-white tabular-nums">
                    From {priceLabel}
                  </span>

                  <span className="w-9 h-9 rounded-[10px] bg-white/15 backdrop-blur-xs border border-white/20 text-white group-hover:bg-[#f7841e] group-hover:border-[#f7841e] flex items-center justify-center transition-colors">
                    <ArrowUpRight
                      className="w-4 h-4 transition-transform duration-300 group-hover:rotate-45"
                      strokeWidth={2}
                    />
                  </span>
                </div>

                {/* Bottom Content */}
                <div className="absolute inset-x-0 bottom-0 p-5 flex flex-col justify-end">
                  <span className="text-[11.5px] font-medium text-white/75 mb-1.5">
                    {trip.area}
                  </span>

                  <h3 className="font-heading text-[21px] font-semibold leading-[1.22] text-white group-hover:text-[#ffd6b3] transition-colors line-clamp-2">
                    {trip.name}
                  </h3>

                  <div className="mt-3.5 pt-3 border-t border-white/15 flex items-center justify-between gap-3 text-[12.5px] font-medium text-white/90 tabular-nums">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Mountain
                        className="w-3.5 h-3.5 text-[#f08a1d] shrink-0"
                        strokeWidth={1.75}
                      />
                      <span>
                        {trip.maxAltitude > 0
                          ? `${trip.maxAltitude.toLocaleString("en-US")} m`
                          : trip.difficulty}
                      </span>
                    </span>

                    <span className="inline-flex items-center gap-1.5 shrink-0">
                      <Clock
                        className="w-3.5 h-3.5 text-[#f08a1d] shrink-0"
                        strokeWidth={1.75}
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
    </section>
  );
}
