"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  Compass,
  ArrowUpRight,
  X,
  RotateCcw,
  MapPin,
  SlidersHorizontal,
  Mountain,
  ShieldCheck,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { TripCard } from "@/components/destinations/TripCard";
import { RegionSeoContentSection } from "@/components/destinations/RegionSeoContentSection";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { getStartingUsd } from "@/lib/booking";
import { useSavedTripSlugs } from "@/lib/trip-client-store";
import {
  PEAK_BRACKETS,
  isPeakBracketId,
  matchesPeakBracket,
  type PeakBracketId,
} from "@/lib/peak-brackets";
import type { DestinationTaxonomyDTO, TripDTO } from "@/lib/types";

type SortMode = "featured" | "price-asc" | "duration-asc";

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

function FilterChip({
  active,
  onClick,
  children,
  count,
  variant = "type",
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  count?: number;
  variant?: "type" | "region";
}) {
  const baseClass =
    "group inline-flex items-center gap-1.5 whitespace-nowrap rounded-[8px] px-3 py-1.5 text-xs font-sans font-medium transition-all duration-150 cursor-pointer";

  const stateClass =
    variant === "region"
      ? active
        ? "bg-[#fdf4ec] text-[#102019] border border-[#f7841e]/50 font-semibold"
        : "bg-white text-[#57534e] border border-[#e7e3dc] hover:border-[#d6cdbe] hover:text-[#102019]"
      : active
      ? "bg-[#102019] text-white border border-[#102019] shadow-xs"
      : "bg-[#f4f0e8] text-[#57534e] border border-transparent hover:bg-white hover:border-[#d6cdbe] hover:text-[#102019]";

  const countClass =
    variant === "region"
      ? active
        ? "text-[#f7841e] font-semibold tabular-nums text-[11px]"
        : "text-[#9ca3af] group-hover:text-[#57534e] tabular-nums text-[11px]"
      : active
      ? "text-[#f7841e] font-semibold tabular-nums text-[11px]"
      : "text-[#9ca3af] group-hover:text-[#57534e] tabular-nums text-[11px]";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${baseClass} ${stateClass}`}
    >
      {variant === "region" && active && (
        <span className="h-1.5 w-1.5 rounded-full bg-[#f7841e] shrink-0" />
      )}
      <span>{children}</span>
      {typeof count === "number" && <span className={countClass}>{count}</span>}
    </button>
  );
}

export function DestinationsCatalogClient({
  trips,
  taxonomy,
}: {
  trips: TripDTO[];
  taxonomy: DestinationTaxonomyDTO;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const rawPeakBand = searchParams.get("peakBand");
  const peakBand = isPeakBracketId(rawPeakBand) ? rawPeakBand : undefined;
  const [q, setQ] = useState(() => searchParams.get("q") || "");
  const [sortBy, setSortBy] = useState<SortMode>("featured");
  const [showAtlasIndex, setShowAtlasIndex] = useState(false);

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroBgRef = useRef<HTMLDivElement | null>(null);
  const heroContentRef = useRef<HTMLDivElement | null>(null);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  useEffect(() => {
    const heroSection = heroSectionRef.current;
    const heroBg = heroBgRef.current;
    const heroContent = heroContentRef.current;
    if (!heroSection || !heroBg) return;

    if (reducedMotion) {
      heroBg.style.transform = "";
      if (heroContent) {
        heroContent.style.transform = "";
        heroContent.style.opacity = "";
      }
      return;
    }

    let rafId = 0;

    const updateParallax = () => {
      const heroHeight = heroSection.offsetHeight || 1;
      const scrollY = Math.max(0, window.scrollY);
      if (scrollY > heroHeight + 120) return;

      const p = Math.min(1, scrollY / heroHeight);
      heroBg.style.transform = `translate3d(0, ${(scrollY * 0.24).toFixed(2)}px, 0) scale(${(1.03 + p * 0.08).toFixed(4)})`;

      if (heroContent) {
        heroContent.style.transform = `translate3d(0, ${(-scrollY * 0.14).toFixed(2)}px, 0)`;
        heroContent.style.opacity = Math.max(0, 1 - p * 0.95).toFixed(3);
      }
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateParallax();
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateParallax();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const { countries, categories, regions } = taxonomy;

  const rawCountry = searchParams.get("country");
  const rawCategory = searchParams.get("category");
  const rawRegion = searchParams.get("region");
  const savedOnly = searchParams.get("saved") === "1";
  const savedSlugs = useSavedTripSlugs();

  const country =
    rawCountry && countries.some((c) => c.slug === rawCountry)
      ? rawCountry
      : undefined;
  const category =
    rawCategory && categories.some((c) => c.slug === rawCategory)
      ? rawCategory
      : undefined;
  const region =
    rawRegion && regions.some((r) => r.slug === rawRegion)
      ? rawRegion
      : undefined;

  const activeCategoryObj = category
    ? categories.find((c) => c.slug === category)
    : undefined;
  const visibleRegions = country
    ? regions.filter((r) => r.countrySlug === country)
    : regions;

  const setFilter = (patch: {
    country?: string | undefined;
    category?: string | undefined;
    region?: string | undefined;
    peakBand?: PeakBracketId | undefined;
    saved?: boolean | undefined;
  }) => {
    const next = new URLSearchParams(searchParams.toString());
    const merged = {
      country: "country" in patch ? patch.country : country,
      category: "category" in patch ? patch.category : category,
      region: "region" in patch ? patch.region : region,
      peakBand:
        "peakBand" in patch
          ? patch.peakBand
          : "category" in patch && patch.category !== "peak-climbing"
          ? undefined
          : peakBand,
      saved: "saved" in patch ? patch.saved : savedOnly,
    };
    if (merged.country) next.set("country", merged.country);
    else next.delete("country");
    if (merged.category) next.set("category", merged.category);
    else next.delete("category");
    if (merged.region) next.set("region", merged.region);
    else next.delete("region");
    if (merged.peakBand) next.set("peakBand", merged.peakBand);
    else next.delete("peakBand");
    if (merged.saved) next.set("saved", "1");
    else next.delete("saved");

    const qs = next.toString();
    router.replace(qs ? `/destinations?${qs}` : "/destinations", {
      scroll: false,
    });
  };

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    const filtered = trips.filter(
      (t) =>
        (!savedOnly || savedSlugs.includes(t.slug)) &&
        (!country || t.country === country) &&
        (!category || t.categories.includes(category)) &&
        (!region || t.region === region) &&
        (!peakBand || matchesPeakBracket(t, peakBand)) &&
        (!query ||
          `${t.name} ${t.area} ${t.tagline}`.toLowerCase().includes(query))
    );

    if (sortBy === "price-asc") {
      return [...filtered].sort((a, b) => {
        if (a.priceOnRequest && !b.priceOnRequest) return 1;
        if (!a.priceOnRequest && b.priceOnRequest) return -1;
        return getStartingUsd(a) - getStartingUsd(b);
      });
    }
    if (sortBy === "duration-asc") {
      return [...filtered].sort((a, b) => a.days - b.days);
    }
    return filtered;
  }, [trips, savedOnly, savedSlugs, country, category, region, peakBand, q, sortBy]);

  const peakBracketCounts = useMemo(() => {
    const map = new Map<PeakBracketId, number>();
    for (const bracket of PEAK_BRACKETS) {
      map.set(
        bracket.id,
        trips.filter(
          (t) =>
            (!country || t.country === country) &&
            matchesPeakBracket(t, bracket.id)
        ).length
      );
    }
    return map;
  }, [trips, country]);

  const countryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of trips) {
      if (t.country) {
        map.set(t.country, (map.get(t.country) ?? 0) + 1);
      }
    }
    return map;
  }, [trips]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of trips) {
      if (!country || t.country === country) {
        for (const cat of t.categories) {
          map.set(cat, (map.get(cat) ?? 0) + 1);
        }
      }
    }
    return map;
  }, [trips, country]);

  const regionCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of trips) {
      if (
        (!country || t.country === country) &&
        (!category || t.categories.includes(category))
      ) {
        if (t.region) {
          map.set(t.region, (map.get(t.region) ?? 0) + 1);
        }
      }
    }
    return map;
  }, [trips, country, category]);

  const countryFilteredCount = useMemo(() => {
    return trips.filter((t) => !country || t.country === country).length;
  }, [trips, country]);

  const categoryFilteredCount = useMemo(() => {
    return trips.filter(
      (t) =>
        (!country || t.country === country) &&
        (!category || t.categories.includes(category))
    ).length;
  }, [trips, country, category]);

  const activeRegionObj = region
    ? regions.find((r) => r.slug === region)
    : undefined;
  const activeCountryObj = country
    ? countries.find((c) => c.slug === country)
    : undefined;

  const heroImg =
    activeRegionObj?.heroImage ||
    activeCategoryObj?.heroImage ||
    activeCountryObj?.heroImage ||
    "/images/trips/everest.jpg";

  const activePeakBracketObj = peakBand
    ? PEAK_BRACKETS.find((b) => b.id === peakBand)
    : undefined;

  const title =
    activePeakBracketObj?.label ||
    activeRegionObj?.name ||
    activeCategoryObj?.name ||
    activeCountryObj?.name ||
    "All Destinations & Trips";

  const blurb =
    activePeakBracketObj?.description ||
    activeRegionObj?.blurb?.trim() ||
    activeCategoryObj?.blurb?.trim() ||
    activeCountryObj?.blurb?.trim() ||
    "Handcrafted Himalayan treks, cultural journeys, and high-altitude expeditions led by seasoned Nepali mountain guides.";

  const activeCountryName =
    activeCountryObj?.name ?? country ?? "All Countries";

  const maxAlt = useMemo(() => {
    let max = 0;
    for (const t of results) {
      if (t.maxAltitude > max) max = t.maxAltitude;
    }
    return max;
  }, [results]);

  const hasActiveFilters = Boolean(
    savedOnly || country || category || region || peakBand || q.trim()
  );

  return (
    <div className="min-h-screen bg-[#fcfbf9] text-[#102019]">
      {/* Sticky Atmospheric Dark-Pine Hero */}
      <section
        ref={heroSectionRef}
        className="sticky top-0 z-0 flex min-h-[360px] sm:min-h-[410px] lg:min-h-[440px] items-end overflow-hidden bg-[#091e15] pt-28 pb-10 sm:pb-12"
      >
        <div
          ref={heroBgRef}
          aria-hidden="true"
          className="absolute inset-0 will-change-transform"
        >
          <SafeImage
            key={heroImg}
            src={heroImg}
            alt={title}
            fill
            priority
            sizes="100vw"
            className={`object-cover ${
              reducedMotion ? "" : "animate-ken-burns"
            }`}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#091e15]/90 via-[#091e15]/55 to-[#091e15]/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#091e15]/70 via-[#091e15]/25 to-transparent"
        />

        <div
          ref={heroContentRef}
          className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 will-change-transform"
        >
          <nav
            aria-label="Breadcrumb"
            className="text-xs uppercase tracking-[0.2em] font-semibold flex flex-wrap items-center gap-2 text-white/75"
          >
            <Link href="/" className="hover:text-[#f7841e] transition-colors">
              Home
            </Link>
            <span className="text-white/40">/</span>
            <Link
              href="/destinations"
              className={
                activeCountryObj || activeRegionObj || activeCategoryObj
                  ? "hover:text-[#f7841e] transition-colors"
                  : "text-[#f7841e]"
              }
            >
              Destinations
            </Link>
            {activeCountryObj && (
              <>
                <span className="text-white/40">/</span>
                <span
                  className={
                    activeRegionObj ? "text-white/80" : "text-[#f7841e]"
                  }
                >
                  {activeCountryObj.name}
                </span>
              </>
            )}
            {activeRegionObj && (
              <>
                <span className="text-white/40">/</span>
                <span className="text-[#f7841e]">{activeRegionObj.name}</span>
              </>
            )}
          </nav>

          <div className="mt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3.5 max-w-3xl">
              <h1 className="font-heading font-bold text-4xl sm:text-5xl lg:text-[56px] text-white uppercase tracking-tight leading-[1.04]">
                {title}
              </h1>

              <p className="font-sans text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl">
                {blurb}
              </p>

              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-[8px] border border-white/15 bg-white/10 backdrop-blur-md px-3.5 py-1.5 text-xs font-medium text-white tabular-nums">
                  <Compass className="h-3.5 w-3.5 text-[#f7841e]" />
                  <span>
                    <strong className="font-semibold">{results.length}</strong>{" "}
                    Curated {results.length === 1 ? "Journey" : "Journeys"}
                  </span>
                </span>

                {maxAlt > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-[8px] border border-white/15 bg-white/10 backdrop-blur-md px-3.5 py-1.5 text-xs font-medium text-white tabular-nums">
                    <Mountain className="h-3.5 w-3.5 text-[#f7841e]" />
                    <span>Up to {maxAlt.toLocaleString("en-US")} m</span>
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5 rounded-[8px] border border-white/15 bg-white/10 backdrop-blur-md px-3.5 py-1.5 text-xs font-medium text-white/95">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#f7841e]" />
                  <span>Direct Kathmandu Pricing</span>
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowAtlasIndex((v) => !v)}
              className="group self-start lg:self-end inline-flex items-center gap-2 rounded-[8px] border border-white/25 bg-white/10 px-4 sm:px-5 py-2.5 font-heading font-semibold text-xs uppercase tracking-wider text-white backdrop-blur-md hover:bg-[#f7841e] hover:border-[#f7841e] transition-all cursor-pointer shadow-md shrink-0"
            >
              <Compass className="h-4 w-4 text-[#f7841e] group-hover:text-white" />
              <span>
                {showAtlasIndex
                  ? "Hide Regional Directory"
                  : "Regional Directory"}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Curtain-Reveal Main Content Surface */}
      <div className="relative z-20 bg-[#fcfbf9] shadow-[0_-8px_30px_rgba(9,30,21,0.18)]">
        {/* Collapsible Regional Directory */}
        {showAtlasIndex && visibleRegions.length > 0 && (
          <section className="border-b border-[#e7e3dc] bg-[#faf8f4] py-8">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#e7e3dc] pb-3.5">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#f7841e] font-semibold">
                    Complete Regional Index
                  </p>
                  <h2 className="font-heading font-bold text-2xl uppercase tracking-tight text-[#102019]">
                    Routes across {activeCountryName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFilter({
                      region: undefined,
                    })
                  }
                  className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] border border-[#e7e3dc] bg-white px-3.5 py-2 text-xs font-semibold text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e] transition-colors cursor-pointer"
                >
                  <span>View all regions</span>
                  <ArrowUpRight className="h-3.5 w-3.5 stroke-[2]" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {visibleRegions.map((reg) => (
                  <div
                    key={reg.slug}
                    className="rounded-[12px] border border-[#e7e3dc] bg-white p-4 shadow-[0_2px_8px_rgba(16,32,25,0.03)]"
                  >
                    <p className="font-heading text-xs uppercase tracking-[0.14em] text-[#102019] font-bold mb-3 pb-2 border-b border-[#e7e3dc]">
                      {reg.name}
                    </p>
                    <ul className="space-y-1.5">
                      {trips
                        .filter(
                          (t) =>
                            t.region === reg.slug &&
                            (!category || t.categories.includes(category))
                        )
                        .map((t) => (
                          <li key={t.slug}>
                            <Link
                              href={`/destinations/${t.slug}`}
                              className="flex items-center justify-between text-xs text-[#57534e] hover:text-[#f7841e] font-medium transition-colors py-0.5"
                            >
                              <span className="truncate pr-2">{t.name}</span>
                              <span className="font-mono text-[11px] font-semibold text-[#9ca3af] shrink-0 tabular-nums">
                                {t.days}d
                              </span>
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Always-Visible Sticky Filter & Search Bar */}
        <section className="sticky top-[72px] lg:top-[78px] z-30 border-b border-[#e7e3dc] bg-white/98 backdrop-blur-sm shadow-[0_2px_10px_rgba(16,32,25,0.04)]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* ROW 1: Architectural Country Tabs & Search Box */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-[#e7e3dc] pt-3 pb-0">
              <div className="flex items-center gap-6 overflow-x-auto no-scrollbar -mb-px">
                <button
                  type="button"
                  onClick={() =>
                    setFilter({ country: undefined, region: undefined })
                  }
                  className={`relative inline-flex items-baseline gap-1.5 whitespace-nowrap pb-3 pt-1 font-heading text-[13px] font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                    !country
                      ? "text-[#102019]"
                      : "text-[#57534e] hover:text-[#102019]"
                  }`}
                >
                  <span>All Countries</span>
                  <span
                    className={`font-sans text-[11px] tabular-nums ${
                      !country
                        ? "font-semibold text-[#f7841e]"
                        : "font-medium text-[#9ca3af]"
                    }`}
                  >
                    {trips.length}
                  </span>
                  {!country && (
                    <span className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-[#f7841e]" />
                  )}
                </button>

                {countries.map((c) => {
                  const keepsRegion =
                    region &&
                    regions.some(
                      (r) => r.slug === region && r.countrySlug === c.slug
                    );
                  const isActive = country === c.slug;
                  const count = countryCounts.get(c.slug) ?? 0;

                  return (
                    <button
                      key={c.slug}
                      type="button"
                      onClick={() =>
                        setFilter({
                          country: c.slug,
                          region: keepsRegion ? region : undefined,
                        })
                      }
                      className={`relative inline-flex items-baseline gap-1.5 whitespace-nowrap pb-3 pt-1 font-heading text-[13px] font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                        isActive
                          ? "text-[#102019]"
                          : "text-[#57534e] hover:text-[#102019]"
                      }`}
                    >
                      <span>{c.name}</span>
                      <span
                        className={`font-sans text-[11px] tabular-nums ${
                          isActive
                            ? "font-semibold text-[#f7841e]"
                            : "font-medium text-[#9ca3af]"
                        }`}
                      >
                        {count}
                      </span>
                      {isActive && (
                        <span className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-[#f7841e]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Search Box */}
              <div className="relative pb-3 md:pb-2.5 w-full md:w-80 lg:w-96 shrink-0">
                <div className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#6b665f]" />
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search a trek, peak or region…"
                    className="w-full rounded-[10px] border border-[#e7e3dc] bg-[#faf8f4] hover:bg-white focus:bg-white py-2 pl-9.5 pr-20 text-[13px] font-sans text-[#102019] placeholder:text-[#9ca3af] focus:border-[#f7841e] focus:ring-4 focus:ring-[#f7841e]/10 focus:outline-none transition-all"
                  />
                  {q ? (
                    <button
                      type="button"
                      onClick={() => setQ("")}
                      className="absolute right-2.5 p-1 rounded-[6px] text-[#6b665f] hover:text-[#102019] hover:bg-[#e7e3dc]/60 transition-colors cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="pointer-events-none absolute right-3 text-[11px] font-sans font-medium text-[#6b665f] tabular-nums">
                      {results.length} trips
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* ROW 2 & ROW 3: Types & Regions */}
            <div className="py-3 space-y-2.5">
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline-flex items-center gap-1.5 w-20 shrink-0 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b665f]">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#f7841e]" />
                  <span>Types</span>
                </span>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                  <FilterChip
                    variant="type"
                    active={!category}
                    onClick={() =>
                      setFilter({ category: undefined, region: undefined })
                    }
                    count={countryFilteredCount}
                  >
                    All Types
                  </FilterChip>
                  {categories.map((c) => (
                    <FilterChip
                      key={c.slug}
                      variant="type"
                      active={category === c.slug}
                      onClick={() =>
                        setFilter({
                          category: c.slug,
                          region: c.groupByRegion ? region : undefined,
                        })
                      }
                      count={categoryCounts.get(c.slug) ?? 0}
                    >
                      {c.name}
                    </FilterChip>
                  ))}
                </div>
              </div>

              {visibleRegions.length > 0 &&
                (!category || activeCategoryObj?.groupByRegion) && (
                  <div className="flex items-center gap-3">
                    <span className="hidden sm:inline-flex items-center gap-1.5 w-20 shrink-0 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b665f]">
                      <MapPin className="w-3.5 h-3.5 text-[#6b665f]" />
                      <span>Regions</span>
                    </span>
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                      <FilterChip
                        variant="region"
                        active={!region}
                        onClick={() => setFilter({ region: undefined })}
                        count={categoryFilteredCount}
                      >
                        All Regions
                      </FilterChip>
                      {visibleRegions.map((r) => (
                        <FilterChip
                          key={r.slug}
                          variant="region"
                          active={region === r.slug}
                          onClick={() => setFilter({ region: r.slug })}
                          count={regionCounts.get(r.slug) ?? 0}
                        >
                          {r.name}
                        </FilterChip>
                      ))}
                    </div>
                  </div>
                )}
            </div>

            {/* ROW 4: Active Filters Strip & Reset */}
            {hasActiveFilters && (
              <div className="py-2.5 border-t border-[#e7e3dc] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-sans font-semibold text-[#6b665f] uppercase tracking-[0.12em] text-[10px]">
                    Active:
                  </span>

                  {(savedSlugs.length > 0 || savedOnly) && (
                    <span className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setFilter({ saved: !savedOnly })}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] border text-xs font-medium transition-colors cursor-pointer ${
                          savedOnly
                            ? "bg-[#f7841e] border-[#f7841e] text-white"
                            : "bg-[#faf8f4] border-[#e3ddd3] text-[#102019] hover:border-[#f7841e]"
                        }`}
                      >
                        <span>Saved Only ({savedSlugs.length})</span>
                      </button>
                    </span>
                  )}

                  {country && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-[#fdf4ec] border border-[#f7841e]/35 text-[#102019] font-sans font-medium text-xs">
                      <span>
                        {countries.find((c) => c.slug === country)?.name ??
                          country}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setFilter({ country: undefined, region: undefined })
                        }
                        className="text-[#6b665f] hover:text-[#f7841e] transition-colors cursor-pointer"
                        aria-label="Remove country filter"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  )}

                  {category && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-[#fdf4ec] border border-[#f7841e]/35 text-[#102019] font-sans font-medium text-xs">
                      <span>
                        {categories.find((c) => c.slug === category)?.name ??
                          category}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setFilter({ category: undefined, region: undefined })
                        }
                        className="text-[#6b665f] hover:text-[#f7841e] transition-colors cursor-pointer"
                        aria-label="Remove category filter"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  )}

                  {region && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-[#fdf4ec] border border-[#f7841e]/35 text-[#102019] font-sans font-medium text-xs">
                      <span>
                        {regions.find((r) => r.slug === region)?.name ?? region}
                      </span>
                      <button
                        type="button"
                        onClick={() => setFilter({ region: undefined })}
                        className="text-[#6b665f] hover:text-[#f7841e] transition-colors cursor-pointer"
                        aria-label="Remove region filter"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  )}

                  {peakBand && activePeakBracketObj && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-[#fdf4ec] border border-[#f7841e]/35 text-[#102019] font-sans font-medium text-xs">
                      <span>{activePeakBracketObj.label}</span>
                      <button
                        type="button"
                        onClick={() => setFilter({ peakBand: undefined })}
                        className="text-[#6b665f] hover:text-[#f7841e] transition-colors cursor-pointer"
                        aria-label="Remove peak bracket filter"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  )}

                  {q && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-[#fdf4ec] border border-[#f7841e]/35 text-[#102019] font-sans font-medium text-xs">
                      <span>&ldquo;{q}&rdquo;</span>
                      <button
                        type="button"
                        onClick={() => setQ("")}
                        className="text-[#6b665f] hover:text-[#f7841e] transition-colors cursor-pointer"
                        aria-label="Remove search query"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setQ("");
                    router.replace("/destinations", { scroll: false });
                  }}
                  className="inline-flex items-center gap-1.5 text-[#f7841e] hover:text-[#de7110] font-sans font-semibold text-xs transition-colors cursor-pointer ml-auto"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset all filters</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Peak Climbing Altitude Brackets Bar */}
        {(category === "peak-climbing" || Boolean(peakBand)) && (
          <section className="border-b border-[#e7e3dc] bg-[#faf8f4]">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3.5 flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar">
              <span className="hidden sm:inline-flex items-center gap-1.5 shrink-0 font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-[#f7841e]">
                <Mountain className="w-3.5 h-3.5 text-[#f7841e]" />
                <span>Peak Elevation</span>
              </span>
              <FilterChip
                variant="region"
                active={!peakBand}
                onClick={() => setFilter({ peakBand: undefined })}
                count={categoryCounts.get("peak-climbing") ?? 0}
              >
                All Peaks
              </FilterChip>
              {PEAK_BRACKETS.map((bracket) => (
                <FilterChip
                  key={bracket.id}
                  variant="region"
                  active={peakBand === bracket.id}
                  onClick={() =>
                    setFilter({
                      category: "peak-climbing",
                      peakBand: bracket.id,
                    })
                  }
                  count={peakBracketCounts.get(bracket.id) ?? 0}
                >
                  {bracket.label}
                </FilterChip>
              ))}
            </div>
          </section>
        )}

        {/* Trips Grid */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          {/* Results Summary & Sort Row */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-[13px] font-medium text-[#57534e] tabular-nums">
              Showing{" "}
              <span className="font-semibold text-[#102019]">
                {results.length}
              </span>{" "}
              {results.length === 1 ? "expedition" : "expeditions"}
            </p>

            <label className="inline-flex items-center gap-2 text-xs text-[#57534e]">
              <span className="font-semibold uppercase tracking-[0.1em] text-[11px] text-[#6b665f]">
                Sort
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                className="rounded-[8px] border border-[#e7e3dc] bg-white px-3 py-1.5 text-xs font-semibold text-[#102019] focus:border-[#f7841e] focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="duration-asc">Duration: Short to Long</option>
              </select>
            </label>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((t, i) => (
              <ScrollReveal
                key={t.slug}
                delay={(i % 3) * 95}
                distance={48}
                duration={780}
                className="h-full"
              >
                <TripCard trip={t} index={i} />
              </ScrollReveal>
            ))}
          </div>

          {results.length === 0 && (
            <div className="rounded-[14px] border border-[#e7e3dc] bg-white p-12 text-center max-w-lg mx-auto space-y-4 shadow-[0_2px_10px_rgba(16,32,25,0.03)]">
              <h3 className="font-heading font-bold text-2xl sm:text-3xl uppercase tracking-tight text-[#102019]">
                No routes match those filters
              </h3>
              <p className="font-sans text-sm text-[#57534e] leading-relaxed">
                Try adjusting your search criteria, selecting a different
                region, or resetting your filters to explore all Himalayan
                expeditions.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setSortBy("featured");
                  router.replace("/destinations", { scroll: false });
                }}
                className="mt-2 inline-flex items-center gap-2 rounded-[10px] bg-[#f7841e] px-6 py-3 text-xs font-heading uppercase tracking-wider font-bold text-white hover:bg-[#de7110] transition-colors cursor-pointer shadow-sm"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset all filters</span>
              </button>
            </div>
          )}
        </section>

        {/* Admin-Managed Region SEO Guide (shown when viewing a specific region) */}
        {activeRegionObj && (
          <RegionSeoContentSection
            regionName={activeRegionObj.name}
            seoContent={activeRegionObj.seoContent}
          />
        )}
      </div>
    </div>
  );
}
