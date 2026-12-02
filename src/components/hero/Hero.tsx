"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { HERO_SLIDES, type HeroSlide } from "@/data/hero-slides";

const SLIDE_INTERVAL_MS = 6500;

export function Hero({ slides = HERO_SLIDES }: { slides?: HeroSlide[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = slides.length;
  const isDarkSky = total > 0 && slides[activeIndex]?.skyTone === "dark";

  useEffect(() => {
    if (total <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [total]);

  useEffect(() => {
    document.documentElement.dataset.heroSky = isDarkSky ? "dark" : "light";
    window.dispatchEvent(
      new CustomEvent("nft-hero-sky", { detail: { dark: isDarkSky } })
    );
    return () => {
      delete document.documentElement.dataset.heroSky;
      window.dispatchEvent(
        new CustomEvent("nft-hero-sky", { detail: { dark: false } })
      );
    };
  }, [isDarkSky]);

  if (total === 0) return null;

  const orangeGradientClass = isDarkSky
    ? "bg-gradient-to-b from-[#f59528] via-[#e07210] to-[#b85006] bg-clip-text text-transparent drop-shadow-[0_6px_26px_rgba(0,0,0,0.45)]"
    : "bg-gradient-to-b from-[#d4660c] via-[#b85006] to-[#8f3803] bg-clip-text text-transparent drop-shadow-[0_2px_16px_rgba(255,255,255,0.35)]";

  return (
    <section
      aria-label="Explore the Nepal Frontier"
      className="sticky top-0 z-0 w-full h-[84svh] sm:h-screen min-h-[540px] sm:min-h-[620px] max-h-[760px] sm:max-h-[960px] overflow-hidden bg-[#d4dbe0]"
    >
      <style>{`
        @keyframes nft-hero-eyebrow {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes nft-hero-line {
          from { opacity: 0; transform: translateY(105%); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes nft-hero-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .nft-hero-eyebrow {
          animation: nft-hero-eyebrow 850ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .nft-hero-line-1 {
          animation: nft-hero-line 950ms cubic-bezier(0.22, 1, 0.36, 1) 120ms both;
        }
        .nft-hero-line-2 {
          animation: nft-hero-line 950ms cubic-bezier(0.22, 1, 0.36, 1) 260ms both;
        }
        .nft-hero-headline-float {
          animation: nft-hero-float 7s ease-in-out 1.2s infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .nft-hero-eyebrow,
          .nft-hero-line-1,
          .nft-hero-line-2,
          .nft-hero-headline-float {
            animation: none !important;
          }
        }
      `}</style>
      {/* Layer 1: Auto-Crossfading Clear-Sky Himalayan Photography */}
      <div className="absolute inset-0 z-0">
        {slides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-[1800ms] ease-in-out ${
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
                    className={`sm:hidden object-cover ${slide.mobileObjectPosition ?? "object-bottom"}`}
                  />
                  <Image
                    src={slide.image}
                    alt={slide.alt}
                    fill
                    priority={idx === 0}
                    sizes="100vw"
                    className={`hidden sm:block object-cover ${slide.objectPosition ?? "object-center"}`}
                  />
                </>
              ) : (
                <Image
                  src={slide.image}
                  alt={slide.alt}
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  className={`object-cover ${slide.objectPosition ?? "object-center"}`}
                />
              )}
            </div>
          );
        })}

        {/* Refined top sky clarity veil on light-sky slides */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 pointer-events-none transition-opacity duration-[1400ms] ${
            isDarkSky ? "opacity-0" : "opacity-100"
          }`}
          style={{
            background:
              "linear-gradient(to bottom, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.08) 22%, transparent 40%)",
          }}
        />
      </div>

      {/* Layer 2: Giant Editorial Sky Headline */}
      <div className="relative z-10 pt-[102px] sm:pt-[116px] lg:pt-[126px] px-4 text-center pointer-events-none select-none">
        <div
          className={`nft-hero-eyebrow mb-2.5 sm:mb-3 inline-flex items-center gap-2 sm:gap-3 text-[9.5px] sm:text-[12px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.26em] whitespace-nowrap transition-colors duration-[1400ms] ${
            isDarkSky ? "text-white/85" : "text-[#0b2419]/80"
          }`}
        >
          <span
            className={`hidden sm:block w-7 h-px transition-colors duration-[1400ms] ${
              isDarkSky ? "bg-[#f08a1d]/80" : "bg-[#b85408]/70"
            }`}
            aria-hidden="true"
          />
          <span>Kathmandu · Himalayan Treks &amp; Expeditions</span>
          <span
            className={`hidden sm:block w-7 h-px transition-colors duration-[1400ms] ${
              isDarkSky ? "bg-[#f08a1d]/80" : "bg-[#b85408]/70"
            }`}
            aria-hidden="true"
          />
        </div>

        <div className="nft-hero-headline-float">
          <h1 className="font-hero font-extrabold uppercase tracking-[0.015em] leading-[0.95]">
            <span className="block overflow-hidden pb-1">
              <span
                className={`nft-hero-line-1 block text-[clamp(1.65rem,6.6vw,6.6rem)] whitespace-nowrap transition-colors duration-[1400ms] ${
                  isDarkSky
                    ? "text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]"
                    : "text-[#0b2419] drop-shadow-[0_2px_18px_rgba(255,255,255,0.45)]"
                }`}
              >
                EXPLORE THE <span className={orangeGradientClass}>NEPAL</span>
              </span>
            </span>
            <span className="block overflow-hidden pt-0.5 pb-2">
              <span
                className={`nft-hero-line-2 block text-[clamp(2.25rem,8.4vw,7.4rem)] ${orangeGradientClass}`}
              >
                FRONTIER
              </span>
            </span>
          </h1>
        </div>
      </div>

      {/* Layer 3: Re-Balanced Transparent White Drifting Cloud Layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 z-20 overflow-hidden"
      >
        {/* Cloud Layer 1: Soft Mid-Sky Wisp brushing lower FRONTIER & ridges */}
        <div className="absolute top-[20%] sm:top-[22%] left-0 h-[46%] w-[200%] flex hero-cloud-track-1 opacity-45">
          <div className="relative w-1/2 h-full shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero/cloud-alpine.png"
              alt=""
              className="w-full h-full object-fill hero-cloud-plate"
            />
          </div>
          <div className="relative w-1/2 h-full shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero/cloud-alpine.png"
              alt=""
              className="w-full h-full object-fill hero-cloud-plate"
            />
          </div>
        </div>

        {/* Cloud Layer 2: Subtle Secondary Depth Wisp */}
        <div className="absolute top-[14%] left-0 h-[42%] w-[200%] flex hero-cloud-track-2 opacity-25">
          <div className="relative w-1/2 h-full shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero/cloud-alpine.png"
              alt=""
              className="w-full h-full object-fill -scale-x-100 hero-cloud-plate"
            />
          </div>
          <div className="relative w-1/2 h-full shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero/cloud-alpine.png"
              alt=""
              className="w-full h-full object-fill -scale-x-100 hero-cloud-plate"
            />
          </div>
        </div>

        {/* Cloud Layer 3: Low Valley Mist along bottom peaks */}
        <div className="absolute -bottom-[8%] left-0 h-[44%] w-[200%] flex hero-cloud-track-low opacity-70">
          <div className="relative w-1/2 h-full shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero/cloud-alpine.png"
              alt=""
              className="w-full h-full object-fill hero-cloud-plate"
            />
          </div>
          <div className="relative w-1/2 h-full shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero/cloud-alpine.png"
              alt=""
              className="w-full h-full object-fill hero-cloud-plate"
            />
          </div>
        </div>
      </div>

      {/* Compact Mobile Bottom CTA */}
      <div className="sm:hidden absolute inset-x-4 bottom-6 z-30 flex items-center justify-center">
        <Link
          href="/destinations"
          className="inline-flex items-center gap-2 rounded-[10px] bg-[#f7841e] hover:bg-[#de7110] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-lg shadow-black/25 transition-colors"
        >
          <span>Explore Treks</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export default Hero;
