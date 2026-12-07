"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Banknote, CalendarDays, Gauge, Mountain } from "lucide-react";
import { HERO_SLIDES, type HeroSlide } from "@/data/hero-slides";
import { NepalHeroMap } from "@/components/hero/NepalHeroMap";

// Keep in sync with --nft-slide-ms fallback in hero.css
const SLIDE_INTERVAL_MS = 6500;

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
    return "Climb Gokyo Ri above six turquoise glacial lakes facing Everest and Cho Oyu.";
  }
  if (hay.includes("everest") || hay.includes("khumbu")) {
    return "Follow Sagarmatha trails past Namche Bazaar to Kala Patthar and Everest Base Camp.";
  }
  if (hay.includes("annapurna")) {
    return "Walk through terraced mountain villages to the 360° Annapurna Sanctuary.";
  }
  if (hay.includes("manaslu")) {
    return "Cross Budhi Gandaki gorges and the 5,106 m Larkya La mountain pass.";
  }
  return "Handcrafted Himalayan routes guided from Kathmandu with direct local pricing.";
}

const enter = (delay: number) =>
  ({ "--hero-delay": `${delay}ms` }) as CSSProperties;

export function Hero({ slides = HERO_SLIDES }: { slides?: HeroSlide[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const bgRef = useRef<HTMLDivElement>(null);

  const total = slides.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  // Continuous autoplay timer that is unaffected by cursor position on screen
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

  // Tell the navbar the hero sky is dark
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

  // Subtle mouse parallax on the photo (mouse only, no re-renders)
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

  const activeSlide = slides[safeIndex] ?? slides[0];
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
      className="relative flex h-[100svh] min-h-[640px] w-full flex-col justify-between overflow-hidden bg-[#091e15] sm:h-screen"
    >
      {/* Background photography */}
      <div className="absolute inset-0 z-0">
        <div ref={bgRef} className="nft-parallax absolute inset-0">
          {slides.map((slide, idx) => {
            const isActive = idx === safeIndex;
            const kenBurns = `object-cover transition-transform duration-[6500ms] ease-out ${
              isActive ? "scale-[1.04]" : "scale-100"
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
                      className={`sm:hidden ${kenBurns} ${
                        slide.mobileObjectPosition ?? "object-center"
                      }`}
                    />
                    <Image
                      src={slide.image}
                      alt={slide.alt}
                      fill
                      priority={idx === 0}
                      sizes="100vw"
                      unoptimized={slide.image.startsWith("/api/uploads/")}
                      className={`hidden sm:block ${kenBurns} ${
                        slide.objectPosition ?? "object-center"
                      }`}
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
                    className={`${kenBurns} ${
                      slide.objectPosition ?? "object-center"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Scrims: left for text, top for navbar, bottom for baseline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/45 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/70 to-transparent"
        />
      </div>

      {/* Main row */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 pb-4 pt-20 sm:px-6 sm:pt-24 lg:px-8">
        <div className="flex w-full flex-col justify-between gap-8 lg:flex-row lg:items-center lg:gap-12">
          {/* Left: route lockup */}
          <div
            key={activeSlide.id}
            aria-live="polite"
            className="flex max-w-[600px] flex-col items-start space-y-4 text-left lg:pt-8"
          >
            <div
              style={enter(60)}
              className="nft-hero-enter inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-3.5 py-1.5 text-xs font-medium text-white/95 backdrop-blur-sm"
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
                    {activeSlide.elevation}
                  </span>
                </>
              )}
            </div>

            <h1 className="font-heading text-3xl font-bold uppercase leading-[1.1] tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.5)] sm:text-4xl lg:text-[40px] xl:text-[46px]">
              <span style={enter(140)} className="nft-hero-enter inline-block">
                {headlineLead}
              </span>
              {headlineAccent && (
                <>
                  {" "}
                  <span
                    style={enter(220)}
                    className="nft-hero-enter inline-block text-[#f7841e]"
                  >
                    {headlineAccent}
                  </span>
                </>
              )}
            </h1>

            {hasMeta && (
              <ul
                style={enter(300)}
                className="nft-hero-enter flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-white/85"
              >
                {activeSlide.duration && (
                  <li className="inline-flex items-center gap-1.5">
                    <CalendarDays
                      className="h-4 w-4 text-[#f7841e]"
                      aria-hidden="true"
                    />
                    {activeSlide.duration}
                  </li>
                )}
                {activeSlide.difficulty && (
                  <li className="inline-flex items-center gap-1.5">
                    <Gauge
                      className="h-4 w-4 text-[#f7841e]"
                      aria-hidden="true"
                    />
                    {activeSlide.difficulty}
                  </li>
                )}
                {activeSlide.priceFrom && (
                  <li className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <Banknote
                      className="h-4 w-4 text-[#f7841e]"
                      aria-hidden="true"
                    />
                    {activeSlide.priceFrom}
                  </li>
                )}
              </ul>
            )}

            <p
              style={enter(370)}
              className="nft-hero-enter max-w-[440px] text-[15px] leading-relaxed text-white/80 sm:text-base"
            >
              {getRouteDescription(activeSlide)}
            </p>

            <div
              style={enter(440)}
              className="nft-hero-enter flex flex-wrap items-center gap-3 pt-1"
            >
              <Link
                href={activeSlide.href}
                className="inline-flex h-12 items-center justify-center rounded-[12px] bg-[#f7841e] px-7 text-sm font-semibold text-white shadow-lg shadow-[#f7841e]/25 transition hover:-translate-y-0.5 hover:bg-[#e87310] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Explore route
              </Link>
              <Link
                href="/destinations"
                className="inline-flex h-12 items-center justify-center rounded-[12px] border border-white/30 bg-white/5 px-7 text-sm font-semibold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-white/60 hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Browse all treks
              </Link>
            </div>
          </div>

          {/* Right: interactive map */}
          {total > 1 && (
            <div className="hidden w-full shrink-0 sm:block sm:w-[460px] md:w-[520px] lg:w-[500px] xl:w-[580px]">
              <NepalHeroMap
                slides={slides}
                activeIndex={safeIndex}
                onSelect={setActiveIndex}
              />
            </div>
          )}
        </div>
      </div>

      {/* Bottom baseline: slide tabs (with progress) left, trust + hint right */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-6 sm:px-6 sm:pb-7 lg:px-8">
        <div className="flex flex-col justify-between gap-3 border-t border-white/15 pt-4 sm:flex-row sm:items-center">
          {total > 1 ? (
            <div
              role="tablist"
              aria-label="Choose a featured trek"
              className="flex flex-wrap items-center gap-2"
            >
              {slides.slice(0, 4).map((slide, idx) => {
                const isCurrent = idx === safeIndex;
                const shortTitle =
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
                    className={`relative inline-flex min-h-9 cursor-pointer items-center overflow-hidden rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      isCurrent
                        ? "bg-white text-[#091e15]"
                        : "border border-white/25 bg-black/30 text-white/80 hover:border-[#f7841e] hover:text-white"
                    }`}
                  >
                    {shortTitle}
                    {isCurrent && (
                      <span
                        key={`tab-progress-${safeIndex}`}
                        aria-hidden="true"
                        className="nft-slide-progress absolute inset-x-0 bottom-0 h-[3px] w-full origin-left bg-[#f7841e]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-3 text-xs font-medium text-white/80">
            <span className="hidden text-white/70 md:inline">
              TAAN &amp; NMA licensed
            </span>
            <span className="hidden text-white/30 md:inline" aria-hidden="true">
              |
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#f7841e]" />
              Select a peak on the map to preview
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}