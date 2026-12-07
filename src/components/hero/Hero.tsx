"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  Banknote,
  CalendarDays,
  Gauge,
  Mountain,
  ShieldCheck,
} from "lucide-react";
import { HERO_SLIDES, type HeroSlide } from "@/data/hero-slides";
import { NepalHeroMap } from "@/components/hero/NepalHeroMap";

// Keep in sync with --nft-slide-ms fallback in globals.css
const SLIDE_INTERVAL_MS = 6500;

export interface HeroTripOption {
  slug: string;
  name: string;
  days: number;
  seasonMonths: number[];
  altitudes?: number[];
  cardImage?: string;
}

function splitHeroHeadline(title: string): { lead: string; accent: string } {
  const clean = title.trim();
  const baseCampIdx = clean.toLowerCase().indexOf("base camp");
  if (baseCampIdx > 0) {
    return {
      lead: clean.slice(0, baseCampIdx).trim(),
      accent: clean.slice(baseCampIdx).trim(),
    };
  }
  const words = clean.split(/\s+/);
  if (words.length >= 3) {
    return {
      lead: words.slice(0, -2).join(" "),
      accent: words.slice(-2).join(" "),
    };
  }
  if (words.length === 2) return { lead: words[0], accent: words[1] };
  return { lead: clean, accent: "" };
}

function getRouteDescription(slide: HeroSlide): string {
  const hay = `${slide.id} ${slide.title} ${slide.href}`.toLowerCase();
  if (hay.includes("gokyo")) {
    return "Gokyo Ri above six glacial lakes facing Everest and Cho Oyu.";
  }
  if (hay.includes("everest") || hay.includes("khumbu")) {
    return "Sagarmatha trails past Namche Bazaar to Kala Patthar.";
  }
  if (hay.includes("annapurna")) {
    return "Terraced mountain villages to the 360° Annapurna Sanctuary.";
  }
  if (hay.includes("manaslu")) {
    return "Budhi Gandaki gorges across the 5,106 m Larkya La pass.";
  }
  return "Handcrafted Himalayan treks guided from Kathmandu.";
}

function formatElevationMeters(raw: string): string {
  if (!raw) return "";
  return raw.replace(/\s*M\b/g, " m");
}

function getSlideImageFraming(slide: HeroSlide): {
  desktopPos: string;
  mobilePos: string;
  flipX: boolean;
} {
  const hay = `${slide.id} ${slide.title} ${slide.image}`.toLowerCase();
  if (hay.includes("manaslu") || hay.includes("bcdd039a")) {
    return {
      desktopPos: "object-[50%_46%]",
      mobilePos: "object-[26%_52%]",
      flipX: true,
    };
  }
  if (hay.includes("annapurna") || hay.includes("59a8989f")) {
    return {
      desktopPos: "object-[50%_60%]",
      mobilePos: "object-[50%_62%]",
      flipX: false,
    };
  }
  return {
    desktopPos: slide.objectPosition ?? "object-center",
    mobilePos: slide.mobileObjectPosition ?? "object-center",
    flipX: false,
  };
}

function extractSlugFromHref(href: string): string {
  const clean = href.split("?")[0]?.split("#")[0] || "";
  const parts = clean.split("/").filter(Boolean);
  return parts[parts.length - 1] || "everest-base-camp-trek";
}

function RealElevationChart({
  altitudes,
  slideKey,
}: {
  altitudes: number[];
  slideKey: string;
}) {
  const valid = altitudes.filter((a) => Number.isFinite(a) && a > 0);
  if (valid.length < 3) return null;

  const minAlt = Math.min(...valid);
  const maxAlt = Math.max(...valid);
  const span = Math.max(400, maxAlt - minAlt);
  const W = 236;
  const H = 28;
  const padX = 4;
  const padY = 5;

  const pts = valid.map((alt, idx) => {
    const x = padX + (idx / (valid.length - 1)) * (W - padX * 2);
    const y = padY + (1 - (alt - minAlt) / span) * (H - padY * 2);
    return { x, y, alt };
  });

  const peakPt = pts.reduce((best, p) => (p.alt > best.alt ? p : best), pts[0]);
  const lineD = pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const areaD = `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${H} L ${pts[0].x.toFixed(1)} ${H} Z`;

  return (
    <div
      aria-label={`Daily elevation profile from ${valid[0].toLocaleString("en-US")} m to ${maxAlt.toLocaleString("en-US")} m`}
      className="hidden w-[250px] rounded-[10px] border border-white/15 bg-black/35 px-3 py-2 backdrop-blur-md sm:block"
    >
      <div className="mb-1 flex items-center justify-between text-[11px] font-medium tabular-nums">
        <span className="text-white/80">
          {valid[0].toLocaleString("en-US")} m
        </span>
        <span className="font-semibold text-[#f7841e]">
          {maxAlt.toLocaleString("en-US")} m peak
        </span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-6 w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`real-elev-${slideKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f7841e" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#f7841e" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaD} fill={`url(#real-elev-${slideKey})`} />
        <path
          key={slideKey}
          d={lineD}
          pathLength={1}
          fill="none"
          stroke="#f7841e"
          strokeWidth="1.9"
          strokeLinejoin="round"
          strokeLinecap="round"
          className="nft-route-draw"
        />
        <circle cx={pts[0].x} cy={pts[0].y} r="2.2" fill="#ffffff" />
        <circle
          cx={peakPt.x}
          cy={peakPt.y}
          r="3.2"
          fill="#f7841e"
          stroke="#ffffff"
          strokeWidth="1.3"
        />
      </svg>
    </div>
  );
}

const enter = (delay: number) =>
  ({ "--hero-delay": `${delay}ms` }) as CSSProperties;

export function Hero({
  slides = HERO_SLIDES,
  trips = [],
}: {
  slides?: HeroSlide[];
  trips?: HeroTripOption[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const bgRef = useRef<HTMLDivElement>(null);

  const total = slides.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;
  const activeSlide = slides[safeIndex] ?? slides[0];

  const matchedSlideTrip = useMemo(() => {
    if (trips.length === 0) return undefined;
    const slideSlug = extractSlugFromHref(activeSlide?.href ?? "");
    return (
      trips.find((t) => t.slug === slideSlug) ??
      trips.find((t) =>
        t.name.toLowerCase().includes((activeSlide?.title ?? "").toLowerCase())
      )
    );
  }, [activeSlide, trips]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  // Continuous autoplay timer unaffected by cursor position
  useEffect(() => {
    if (total <= 1) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(goNext, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [total, safeIndex, goNext]);

  // Tell navbar the hero sky is dark
  useEffect(() => {
    document.documentElement.dataset.heroSky = "dark";
    window.dispatchEvent(
      new CustomEvent("nft-hero-sky", { detail: { dark: true } })
    );
    return () => {
      delete document.documentElement.dataset.heroSky;
      window.dispatchEvent(
        new CustomEvent("nft-hero-sky", { detail: { dark: false } })
      );
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || !bgRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    bgRef.current.style.setProperty(
      "--px",
      ((e.clientX - r.left) / r.width - 0.5).toFixed(3)
    );
    bgRef.current.style.setProperty(
      "--py",
      ((e.clientY - r.top) / r.height - 0.5).toFixed(3)
    );
  };

  if (total === 0) return null;

  const { lead: headlineLead, accent: headlineAccent } = splitHeroHeadline(
    activeSlide.title
  );
  const hasMeta =
    activeSlide.duration || activeSlide.difficulty || activeSlide.priceFrom;

  return (
    <section
      aria-label="Featured Himalayan Trekking Routes"
      aria-roledescription="carousel"
      style={{ "--nft-slide-ms": `${SLIDE_INTERVAL_MS}ms` } as CSSProperties}
      onPointerMove={handlePointerMove}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip overflow-y-hidden bg-[#091e15] lg:h-[min(100svh,880px)] lg:min-h-[680px]"
    >
      {/* Background photography + cohesive warm cinema colour grade */}
      <div className="absolute inset-0 z-0">
        <div ref={bgRef} className="nft-parallax absolute inset-0">
          {slides.map((slide, idx) => {
            const isActive = idx === safeIndex;
            const framing = getSlideImageFraming(slide);
            const kenBurns = `object-cover transition-transform duration-[6500ms] ease-out ${
              framing.flipX ? "-scale-x-100" : ""
            } ${
              isActive
                ? framing.flipX
                  ? "scale-y-[1.04] -scale-x-[1.04]"
                  : "scale-[1.04]"
                : framing.flipX
                ? "scale-y-100 -scale-x-100"
                : "scale-100"
            }`;
            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-[1300ms] ease-out ${
                  isActive ? "opacity-100" : "opacity-0"
                }`}
              >
                {slide.mobileImage ? (
                  <>
                    <Image
                      src={slide.mobileImage}
                      alt={slide.alt}
                      fill
                      priority={idx === 0}
                      sizes="100vw"
                      unoptimized={slide.mobileImage.startsWith("/api/uploads/")}
                      className={`sm:hidden ${kenBurns} ${framing.mobilePos}`}
                    />
                    <Image
                      src={slide.image}
                      alt={slide.alt}
                      fill
                      priority={idx === 0}
                      sizes="100vw"
                      unoptimized={slide.image.startsWith("/api/uploads/")}
                      className={`hidden sm:block ${kenBurns} ${framing.desktopPos}`}
                    />
                  </>
                ) : (
                  <Image
                    src={slide.image}
                    alt={slide.alt}
                    fill
                    priority={idx === 0}
                    sizes="100vw"
                    unoptimized={slide.image.startsWith("/api/uploads/")}
                    className={`${kenBurns} ${framing.desktopPos}`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Warm highlight tint + bottom-left directional shadow scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#f7841e]/15 via-transparent to-[#07150f]/40 mix-blend-soft-light"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#07150f]/92 via-[#091e15]/48 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(5,16,11,0.58)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/45 to-transparent"
        />
        <div
          aria-hidden="true"
          className="nft-film-grain pointer-events-none absolute inset-0 opacity-[0.045]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#07150f]/80 via-[#07150f]/35 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#f8f6f2]/85 to-transparent"
        />
      </div>

      {/* Main Hero Stage */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between gap-6 px-4 pb-8 pt-24 sm:px-6 sm:pb-10 sm:pt-24 lg:px-8 lg:pb-10 lg:pt-24">
        <div className="flex flex-1 flex-col justify-end gap-6 lg:grid lg:grid-cols-12 lg:items-end lg:gap-8">
          {/* Right: Glass Terrain Map aligned on the same baseline as the text block */}
          {total > 1 && (
            <div className="hidden w-[300px] self-end sm:block md:w-[380px] lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:w-full lg:max-w-[480px] lg:self-end lg:justify-self-end">
              <NepalHeroMap
                slides={slides}
                activeIndex={safeIndex}
                onSelect={setActiveIndex}
                cardImageOverride={matchedSlideTrip?.cardImage}
              />
            </div>
          )}

          {/* Bottom-Left: Grouped Rhythm (Title -> Details+Copy -> CTAs -> Proof) */}
          <div
            key={activeSlide.id}
            aria-live="polite"
            className="flex w-full flex-col items-start space-y-5 text-left sm:space-y-6 lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:self-end"
          >
            {/* Group 1: Title Block */}
            <div className="space-y-2.5">
              <div
                style={enter(60)}
                className="nft-hero-enter inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[11px] font-medium tracking-wide text-white/95 backdrop-blur-sm"
              >
                <Mountain
                  className="h-3.5 w-3.5 text-[#f7841e]"
                  aria-hidden="true"
                />
                <span>{activeSlide.category}</span>
                {activeSlide.elevation && (
                  <>
                    <span className="h-3 w-px bg-white/25" aria-hidden="true" />
                    <span className="font-semibold tabular-nums text-[#f7841e]">
                      {formatElevationMeters(activeSlide.elevation)}
                    </span>
                  </>
                )}
              </div>

              <h1 className="font-heading text-[28px] font-bold uppercase leading-[1.02] tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)] sm:text-[36px] md:text-[42px] lg:whitespace-nowrap lg:text-[42px] xl:text-[48px]">
                <span style={enter(130)} className="nft-hero-enter inline-block">
                  {headlineLead}
                </span>
                {headlineAccent && (
                  <>
                    {" "}
                    <span
                      style={enter(200)}
                      className="nft-hero-enter inline-block text-[#f7841e]"
                    >
                      {headlineAccent}
                    </span>
                  </>
                )}
              </h1>
            </div>

            {/* Group 2: Route Metadata + 1-Line Description */}
            <div className="space-y-1.5">
              {hasMeta && (
                <ul
                  style={enter(260)}
                  className="nft-hero-enter flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13.5px] font-medium tracking-wide text-white/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
                >
                  {activeSlide.duration && (
                    <li className="inline-flex items-center gap-1.5">
                      <CalendarDays
                        className="h-3.5 w-3.5 text-[#f7841e]"
                        aria-hidden="true"
                      />
                      {activeSlide.duration}
                    </li>
                  )}
                  {activeSlide.difficulty && (
                    <li className="inline-flex items-center gap-1.5">
                      <Gauge
                        className="h-3.5 w-3.5 text-[#f7841e]"
                        aria-hidden="true"
                      />
                      {activeSlide.difficulty}
                    </li>
                  )}
                  {activeSlide.priceFrom && (
                    <li className="inline-flex items-center gap-1.5 font-semibold text-white">
                      <Banknote
                        className="h-3.5 w-3.5 text-[#f7841e]"
                        aria-hidden="true"
                      />
                      {activeSlide.priceFrom}
                    </li>
                  )}
                </ul>
              )}

              <p
                style={enter(320)}
                className="nft-hero-enter max-w-[540px] text-sm font-normal leading-relaxed text-white/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] sm:text-[15px]"
              >
                {getRouteDescription(activeSlide)}
              </p>
            </div>

            {/* Group 3: Equal-Height Buttons */}
            <div
              style={enter(370)}
              className="nft-hero-enter flex w-full flex-wrap items-center gap-2.5 sm:w-auto sm:gap-3"
            >
              <Link
                href={activeSlide.href}
                className="inline-flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-[10px] bg-[#f7841e] px-5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#e87310] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-none sm:px-6"
              >
                Explore route
              </Link>
              <Link
                href="/destinations"
                className="inline-flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-[10px] border border-white/30 bg-white/5 px-5 text-sm font-medium text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-white/60 hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-none sm:px-6"
              >
                Browse all treks
              </Link>
            </div>

            {/* Group 4: Real Operational Trust Line */}
            <div
              style={enter(420)}
              className="nft-hero-enter flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-normal text-white/80 drop-shadow-[0_1px_8px_rgba(0,0,0,0.85)]"
            >
              <Link
                href="/legal-documents"
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <ShieldCheck
                  className="h-3.5 w-3.5 text-[#f7841e]"
                  aria-hidden="true"
                />
                <span>TAAN &amp; NMA licensed · Kathmandu-based guides</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Baseline: 6px Slide Dashes (Left) + Real Daily Elevation Profile (Right) */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-white/15 pt-4">
          {total > 1 ? (
            <div className="flex items-center gap-3">
              <div
                role="tablist"
                aria-label="Hero slide progress"
                className="flex items-center gap-2"
              >
                {slides.slice(0, 4).map((slide, idx) => {
                  const isCurrent = idx === safeIndex;
                  const dashLabel =
                    slide.shortLabel?.split("·")[0]?.trim() ||
                    slide.title.replace(/\s+Trek$/i, "");
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={`Show ${slide.title}`}
                      onClick={() => setActiveIndex(idx)}
                      className="group relative flex cursor-pointer items-center py-2 focus-visible:outline-none"
                    >
                      <span className="pointer-events-none absolute bottom-full left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/20 bg-[#091e15]/90 px-2 py-0.5 text-[10.5px] font-medium text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                        {dashLabel}
                      </span>
                      <span
                        className={`relative block h-[6px] overflow-hidden rounded-full transition-all duration-300 ${
                          isCurrent
                            ? "w-14 bg-white/30"
                            : "w-7 bg-white/25 group-hover:bg-white/50"
                        }`}
                      >
                        {isCurrent && (
                          <span
                            key={`dash-progress-${safeIndex}`}
                            aria-hidden="true"
                            className="nft-slide-progress absolute inset-y-0 left-0 w-full origin-left bg-[#f7841e]"
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
              <span className="text-[11px] font-medium tabular-nums text-white/70">
                0{safeIndex + 1} / 0{Math.min(4, total)}
              </span>
            </div>
          ) : (
            <div />
          )}

          {matchedSlideTrip?.altitudes && (
            <RealElevationChart
              altitudes={matchedSlideTrip.altitudes}
              slideKey={activeSlide.id}
            />
          )}
        </div>
      </div>
    </section>
  );
}
