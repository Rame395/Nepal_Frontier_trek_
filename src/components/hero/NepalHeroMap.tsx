"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { HeroSlide } from "@/data/hero-slides";
import { NEPAL_PROVINCES, PROVINCE_NAMES } from "@/data/nepal-provinces";

const MAP_WIDTH = 1000;
const MAP_VIEW_TOP = 10;
const MAP_VIEW_HEIGHT = 572;
const KATHMANDU_PIN = { x: 640.8, y: 391.1 };

interface ResolvedPlacement {
  pinX: number;
  pinY: number;
  cardLeftPct: number;
  cardTopPct: number;
  labelAlignClass: string;
  provinceId: string;
}

const FALLBACK_PLACEMENTS: ResolvedPlacement[] = [
  { pinX: 820.8, pinY: 353.1, cardLeftPct: 80, cardTopPct: -4, labelAlignClass: "left-3 -translate-y-1/2", provinceId: "P1" },
  { pinX: 470.6, pinY: 282.5, cardLeftPct: 47, cardTopPct: -14, labelAlignClass: "right-3 -translate-y-1/2", provinceId: "P4" },
  { pinX: 802.1, pinY: 359.4, cardLeftPct: 77, cardTopPct: -4, labelAlignClass: "bottom-3 right-0", provinceId: "P1" },
  { pinX: 550.9, pinY: 273.5, cardLeftPct: 57, cardTopPct: -14, labelAlignClass: "bottom-3 -translate-x-1/2", provinceId: "P4" },
];

function resolveSlidePlacement(slide: HeroSlide, idx: number): ResolvedPlacement {
  const hay = `${slide.id} ${slide.title} ${slide.href}`.toLowerCase();

  if (typeof slide.mapX === "number" && typeof slide.mapY === "number") {
    const isGokyo = hay.includes("gokyo");
    const isManaslu = hay.includes("manaslu");
    const isRight = slide.mapX > 740;
    return {
      pinX: slide.mapX,
      pinY: slide.mapY,
      cardLeftPct: isGokyo
        ? 77
        : isRight
        ? 80
        : Math.min(80, Math.max(20, Math.round((slide.mapX / MAP_WIDTH) * 100))),
      cardTopPct: slide.mapX > 650 ? -4 : -14,
      labelAlignClass: isGokyo
        ? "bottom-3 right-0"
        : isManaslu
        ? "bottom-3 -translate-x-1/2"
        : isRight
        ? "left-3 -translate-y-1/2"
        : "right-3 -translate-y-1/2",
      provinceId:
        slide.mapX > 745 ? "P1" : slide.mapX > 590 ? "P3" : slide.mapX > 410 ? "P4" : slide.mapX > 180 ? "P6" : "P7",
    };
  }

  if (hay.includes("gokyo")) return FALLBACK_PLACEMENTS[2];
  if (hay.includes("everest") || hay.includes("khumbu") || hay.includes("ama")) return FALLBACK_PLACEMENTS[0];
  if (hay.includes("annapurna") || hay.includes("mardi") || hay.includes("poon")) return FALLBACK_PLACEMENTS[1];
  if (hay.includes("manaslu") || hay.includes("tsum")) return FALLBACK_PLACEMENTS[3];
  if (hay.includes("langtang") || hay.includes("gosainkunda")) {
    return { pinX: 667.8, pinY: 324.9, cardLeftPct: 67, cardTopPct: -22, labelAlignClass: "left-3 -translate-y-1/2", provinceId: "P3" };
  }
  if (hay.includes("mustang")) {
    return { pinX: 479.8, pinY: 195.0, cardLeftPct: 48, cardTopPct: -22, labelAlignClass: "right-3 -translate-y-1/2", provinceId: "P4" };
  }
  if (hay.includes("kanchenjunga")) {
    return { pinX: 973.3, pinY: 393.0, cardLeftPct: 80, cardTopPct: -22, labelAlignClass: "left-3 -translate-y-1/2", provinceId: "P1" };
  }
  return FALLBACK_PLACEMENTS[idx % FALLBACK_PLACEMENTS.length];
}

export function NepalHeroMap({
  slides,
  activeIndex,
  onSelect,
  paused = false,
}: {
  slides: HeroSlide[];
  activeIndex: number;
  onSelect: (index: number) => void;
  paused?: boolean;
}) {
  const visibleSlides = slides.slice(0, 4);
  const placements = visibleSlides.map((s, idx) => resolveSlidePlacement(s, idx));
  const activeSlide = visibleSlides[activeIndex] ?? visibleSlides[0];
  const activePlacement = placements[activeIndex] ?? placements[0];

  const cardSvgX = (activePlacement.cardLeftPct / 100) * MAP_WIDTH;
  const cardSvgY = MAP_VIEW_TOP + (activePlacement.cardTopPct / 100) * MAP_VIEW_HEIGHT;
  const activeProvinceName = PROVINCE_NAMES[activePlacement.provinceId] ?? "Nepal";

  const arcD = `M ${KATHMANDU_PIN.x} ${KATHMANDU_PIN.y} Q ${
    (KATHMANDU_PIN.x + activePlacement.pinX) / 2
  } ${Math.min(KATHMANDU_PIN.y, activePlacement.pinY) - 42} ${activePlacement.pinX} ${activePlacement.pinY}`;

  return (
    <div
      aria-label="Interactive Nepal Himalaya route map"
      className="relative w-full select-none pt-[90px] lg:pt-[108px]"
    >
      <div className="relative aspect-[1000/572] w-full">
        <svg
          viewBox={`0 ${MAP_VIEW_TOP} ${MAP_WIDTH} ${MAP_VIEW_HEIGHT}`}
          className="h-full w-full overflow-visible drop-shadow-[0_18px_42px_rgba(0,0,0,0.72)]"
          role="img"
          aria-label="Map of Nepal with the selected trek highlighted"
        >
          <g strokeLinecap="round" strokeLinejoin="round">
            {NEPAL_PROVINCES.map((prov) => {
              const isActiveProv = activePlacement.provinceId === prov.id;
              return (
                <path
                  key={prov.id}
                  d={prov.d}
                  fill={isActiveProv ? "rgba(247, 132, 30, 0.34)" : "rgba(9, 30, 21, 0.86)"}
                  stroke={isActiveProv ? "#f7841e" : "rgba(255, 255, 255, 0.48)"}
                  strokeWidth={isActiveProv ? 2.4 : 1.35}
                  className="transition-colors duration-500"
                />
              );
            })}
          </g>

          {/* Route: faint flowing dashes underneath, solid line draws on top */}
          <path
            d={arcD}
            fill="none"
            stroke="#f7841e"
            strokeWidth="2.5"
            strokeDasharray="6 5"
            opacity="0.4"
            className="nft-route-flow"
          />
          <path
            key={`route-${activeIndex}`}
            d={arcD}
            pathLength={1}
            fill="none"
            stroke="#f7841e"
            strokeWidth="3"
            strokeLinecap="round"
            className="nft-route-draw"
          />

          {/* Leader line to the photo card */}
          <line
            key={`leader-${activeIndex}`}
            x1={activePlacement.pinX}
            y1={activePlacement.pinY}
            x2={cardSvgX}
            y2={cardSvgY}
            stroke="#f7841e"
            strokeWidth="2.2"
            opacity="0.95"
            className="nft-fade-in"
          />

          {/* Kathmandu hub */}
          <circle cx={KATHMANDU_PIN.x} cy={KATHMANDU_PIN.y} r="6" fill="#ffffff" stroke="#091e15" strokeWidth="2.2" />
          <text
            x={KATHMANDU_PIN.x - 10}
            y={KATHMANDU_PIN.y + 24}
            textAnchor="middle"
            fill="rgba(255,255,255,0.92)"
            fontSize="15"
            fontWeight="700"
          >
            KTM
          </text>

          {/* Destination: pulse + dot */}
          <circle
            key={`pulse-${activeIndex}`}
            cx={activePlacement.pinX}
            cy={activePlacement.pinY}
            r="9"
            fill="#f7841e"
            className="nft-pulse"
          />
          <circle
            cx={activePlacement.pinX}
            cy={activePlacement.pinY}
            r="8.5"
            fill="#f7841e"
            stroke="#ffffff"
            strokeWidth="2.4"
          />
        </svg>

        {/* Clickable peak pins */}
        {visibleSlides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const pl = placements[idx];
          const shortName = slide.shortLabel || slide.title;

          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => onSelect(idx)}
              aria-label={`Select ${slide.title} on Nepal map`}
              aria-pressed={isActive}
              style={{
                left: `${(pl.pinX / MAP_WIDTH) * 100}%`,
                top: `${((pl.pinY - MAP_VIEW_TOP) / MAP_VIEW_HEIGHT) * 100}%`,
              }}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer before:absolute before:-inset-3 before:content-[''] focus-visible:outline-none ${
                isActive ? "z-30" : "z-20"
              }`}
            >
              <span
                className={`relative block rounded-full transition-transform duration-200 group-focus-visible:ring-2 group-focus-visible:ring-white group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[#091e15] ${
                  isActive
                    ? "h-4 w-4 bg-transparent"
                    : "h-3 w-3 border-2 border-[#091e15] bg-white shadow-md group-hover:scale-125 group-hover:border-white group-hover:bg-[#f7841e]"
                }`}
              />
              {!isActive && (
                <span
                  className={`absolute whitespace-nowrap rounded-full border border-white/25 bg-[#091e15]/90 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-md transition-colors group-hover:border-[#f7841e] group-hover:bg-[#f7841e] ${pl.labelAlignClass}`}
                >
                  {shortName}
                </span>
              )}
            </button>
          );
        })}

        {/* Photo card for the active peak */}
        {activeSlide && (
          <Link
            key={activeSlide.id}
            href={activeSlide.href}
            style={{
              left: `${activePlacement.cardLeftPct}%`,
              top: `${activePlacement.cardTopPct}%`,
            }}
            className="group/card absolute z-40 -translate-x-1/2 -translate-y-1/2 focus-visible:outline-none"
          >
            <div className="nft-card-in relative h-[104px] w-[168px] overflow-hidden rounded-[12px] border border-white/25 bg-[#091e15] shadow-[0_20px_46px_rgba(0,0,0,0.72)] ring-1 ring-[#f7841e]/90 transition-transform duration-300 group-hover/card:scale-[1.03] group-focus-visible/card:ring-2 group-focus-visible/card:ring-white lg:h-[118px] lg:w-[196px]">
              <Image
                src={activeSlide.image}
                alt={activeSlide.alt}
                fill
                sizes="210px"
                unoptimized={activeSlide.image.startsWith("/api/uploads/")}
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#091e15]/95 via-[#091e15]/60 to-transparent"
              />
              <div className="absolute inset-x-2.5 bottom-2 flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <span className="mb-0.5 block text-[10px] font-semibold leading-none text-[#f7841e]">
                    {activeProvinceName} Province
                  </span>
                  <p className="truncate text-xs font-bold leading-tight text-white lg:text-[13px]">
                    {activeSlide.shortLabel || activeSlide.title}
                  </p>
                </div>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 text-white/90 transition-colors group-hover/card:text-[#f7841e]"
                  aria-hidden="true"
                />
              </div>
              <span
                key={`card-bar-${activeIndex}`}
                aria-hidden="true"
                style={{ animationPlayState: paused ? "paused" : "running" }}
                className="nft-slide-progress absolute bottom-0 left-0 h-[3px] bg-[#f7841e]"
              />
            </div>
          </Link>
        )}
      </div>
    </div>
  );
}