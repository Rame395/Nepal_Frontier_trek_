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
  { pinX: 830.0, pinY: 348.0, cardLeftPct: 74, cardTopPct: -4, labelAlignClass: "left-3 -translate-y-1/2", provinceId: "P1" },
  { pinX: 470.6, pinY: 282.5, cardLeftPct: 47, cardTopPct: -14, labelAlignClass: "right-3 -translate-y-1/2", provinceId: "P4" },
  { pinX: 778.0, pinY: 374.0, cardLeftPct: 74, cardTopPct: -4, labelAlignClass: "top-3.5 -translate-x-1/2", provinceId: "P1" },
  { pinX: 550.9, pinY: 273.5, cardLeftPct: 57, cardTopPct: -14, labelAlignClass: "bottom-3.5 -translate-x-1/2", provinceId: "P4" },
];

function resolveSlidePlacement(slide: HeroSlide, idx: number): ResolvedPlacement {
  const hay = `${slide.id} ${slide.title} ${slide.href}`.toLowerCase();

  if (hay.includes("gokyo")) return FALLBACK_PLACEMENTS[2];
  if (hay.includes("everest") || hay.includes("khumbu") || hay.includes("ama")) {
    return FALLBACK_PLACEMENTS[0];
  }
  if (hay.includes("annapurna") || hay.includes("mardi") || hay.includes("poon")) {
    return FALLBACK_PLACEMENTS[1];
  }
  if (hay.includes("manaslu") || hay.includes("tsum")) {
    return FALLBACK_PLACEMENTS[3];
  }

  if (typeof slide.mapX === "number" && typeof slide.mapY === "number") {
    const isRight = slide.mapX > 740;
    return {
      pinX: slide.mapX,
      pinY: slide.mapY,
      cardLeftPct: isRight
        ? 74
        : Math.min(74, Math.max(24, Math.round((slide.mapX / MAP_WIDTH) * 100))),
      cardTopPct: slide.mapX > 650 ? -4 : -14,
      labelAlignClass: isRight ? "left-3 -translate-y-1/2" : "right-3 -translate-y-1/2",
      provinceId:
        slide.mapX > 745 ? "P1" : slide.mapX > 590 ? "P3" : slide.mapX > 410 ? "P4" : slide.mapX > 180 ? "P6" : "P7",
    };
  }

  if (hay.includes("langtang") || hay.includes("gosainkunda")) {
    return { pinX: 667.8, pinY: 324.9, cardLeftPct: 67, cardTopPct: -18, labelAlignClass: "left-3 -translate-y-1/2", provinceId: "P3" };
  }
  if (hay.includes("mustang")) {
    return { pinX: 479.8, pinY: 195.0, cardLeftPct: 48, cardTopPct: -18, labelAlignClass: "right-3 -translate-y-1/2", provinceId: "P4" };
  }
  if (hay.includes("kanchenjunga")) {
    return { pinX: 973.3, pinY: 393.0, cardLeftPct: 74, cardTopPct: -18, labelAlignClass: "left-3 -translate-y-1/2", provinceId: "P1" };
  }
  return FALLBACK_PLACEMENTS[idx % FALLBACK_PLACEMENTS.length];
}

export function NepalHeroMap({
  slides,
  activeIndex,
  onSelect,
  cardImageOverride,
}: {
  slides: HeroSlide[];
  activeIndex: number;
  onSelect: (index: number) => void;
  cardImageOverride?: string;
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

  const previewImg = cardImageOverride || activeSlide?.image || "";
  const isSameAsSlideBg = previewImg === activeSlide?.image;

  return (
    <div
      aria-label="Interactive Nepal Himalaya terrain map"
      className="relative w-full select-none pt-8 sm:pt-10"
    >
      <div className="relative aspect-[1000/572] w-full">
        <svg
          viewBox={`0 ${MAP_VIEW_TOP} ${MAP_WIDTH} ${MAP_VIEW_HEIGHT}`}
          className="h-full w-full overflow-visible drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)] drop-shadow-[0_14px_32px_rgba(0,0,0,0.65)]"
          role="img"
          aria-label="Translucent topographic map of Nepal with active trek province"
        >
          <defs>
            <clipPath id="nft-nepal-glass-clip">
              {NEPAL_PROVINCES.map((prov) => (
                <path key={`clip-${prov.id}`} d={prov.d} />
              ))}
            </clipPath>
          </defs>

          {/* Translucent glass province silhouettes with stronger, recognizable Nepal borders */}
          <g strokeLinecap="round" strokeLinejoin="round">
            {NEPAL_PROVINCES.map((prov) => {
              const isActiveProv = activePlacement.provinceId === prov.id;
              return (
                <path
                  key={prov.id}
                  d={prov.d}
                  fill={
                    isActiveProv
                      ? "rgba(247, 132, 30, 0.42)"
                      : "rgba(9, 30, 21, 0.56)"
                  }
                  stroke={
                    isActiveProv
                      ? "rgba(247, 132, 30, 1)"
                      : "rgba(255, 255, 255, 0.94)"
                  }
                  strokeWidth={isActiveProv ? 2.8 : 2}
                  className="transition-colors duration-500"
                />
              );
            })}
          </g>

          {/* Faint internal terrain graticule & elevation contours clipped to Nepal */}
          <g clipPath="url(#nft-nepal-glass-clip)" pointerEvents="none">
            {[120, 210, 300, 390, 480].map((y) => (
              <line
                key={`lat-${y}`}
                x1="0"
                y1={y}
                x2="1000"
                y2={y}
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="0.75"
              />
            ))}
            {[160, 320, 480, 640, 800].map((x) => (
              <line
                key={`lon-${x}`}
                x1={x}
                y1="0"
                x2={x}
                y2="600"
                stroke="rgba(255,255,255,0.11)"
                strokeWidth="0.75"
              />
            ))}
            <path
              d="M 45 190 Q 220 110 380 230 T 690 270 T 970 365"
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="0.95"
              strokeDasharray="4 4"
            />
            <path
              d="M 65 250 Q 260 175 430 285 T 730 330 T 960 420"
              fill="none"
              stroke="rgba(255,255,255,0.13)"
              strokeWidth="0.85"
              strokeDasharray="3 5"
            />
            <path
              d="M 110 305 Q 320 250 510 350 T 830 430 T 955 480"
              fill="none"
              stroke="rgba(255,255,255,0.11)"
              strokeWidth="0.8"
            />
          </g>

          {/* Route arc */}
          <path
            d={arcD}
            fill="none"
            stroke="#f7841e"
            strokeWidth="2.2"
            strokeDasharray="6 5"
            opacity="0.45"
            className="nft-route-flow"
          />
          <path
            key={`route-${activeIndex}`}
            d={arcD}
            pathLength={1}
            fill="none"
            stroke="#f7841e"
            strokeWidth="2.8"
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
            strokeWidth="1.9"
            opacity="0.9"
            className="nft-fade-in"
          />

          {/* Kathmandu hub */}
          <circle cx={KATHMANDU_PIN.x} cy={KATHMANDU_PIN.y} r="5.5" fill="#ffffff" stroke="#091e15" strokeWidth="2" />
          <text
            x={KATHMANDU_PIN.x - 10}
            y={KATHMANDU_PIN.y + 24}
            textAnchor="middle"
            fill="rgba(255,255,255,0.92)"
            fontSize="14"
            fontWeight="700"
          >
            KTM
          </text>

          {/* Active destination pulse + dot */}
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
            r="7.5"
            fill="#f7841e"
            stroke="#ffffff"
            strokeWidth="2.2"
          />
        </svg>

        {/* Clickable peak pins */}
        {visibleSlides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const pl = placements[idx];
          const shortName = (slide.shortLabel || slide.title).split("·")[0]?.trim() || slide.title;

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
                    : "h-2.5 w-2.5 border border-white/90 bg-[#091e15]/65 backdrop-blur-xs shadow-md group-hover:scale-125 group-hover:border-white group-hover:bg-[#f7841e]"
                }`}
              />
              {!isActive && (
                <span
                  className={`absolute whitespace-nowrap rounded-full border border-white/30 bg-[#091e15]/65 px-2 py-0.5 text-[10px] font-medium text-white/95 backdrop-blur-sm shadow-sm transition-colors group-hover:border-[#f7841e] group-hover:bg-[#f7841e] ${pl.labelAlignClass}`}
                >
                  {shortName}
                </span>
              )}
            </button>
          );
        })}

        {/* Sleek glass preview card for the active peak */}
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
            <div className="nft-card-in relative h-[124px] w-[172px] overflow-hidden rounded-[12px] border border-white/35 bg-[#091e15]/80 backdrop-blur-sm shadow-[0_16px_38px_rgba(0,0,0,0.65)] ring-1 ring-[#f7841e]/90 transition-transform duration-300 group-hover/card:scale-[1.03] group-focus-visible/card:ring-2 group-focus-visible/card:ring-white lg:h-[152px] lg:w-[206px]">
              <Image
                src={previewImg}
                alt={activeSlide.alt}
                fill
                sizes="210px"
                unoptimized={previewImg.startsWith("/api/uploads/")}
                className={`object-cover ${
                  isSameAsSlideBg ? "object-[50%_28%] scale-125" : "object-center"
                }`}
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#091e15] via-[#091e15]/80 to-transparent"
              />
              <div className="absolute inset-x-2.5 bottom-2 flex items-end justify-between gap-2">
                <div className="min-w-0 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                  <span className="mb-0.5 block text-[10px] font-medium leading-none text-white/85">
                    {activeProvinceName} Province
                  </span>
                  <p className="truncate text-xs font-semibold leading-tight text-white lg:text-[13px]">
                    {activeSlide.shortLabel || activeSlide.title}
                  </p>
                </div>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f7841e] text-white transition-transform duration-200 group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </Link>
        )}
      </div>
    </div>
  );
}
