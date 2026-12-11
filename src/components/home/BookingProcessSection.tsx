"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Compass,
  FileText,
  Footprints,
  Headphones,
  Lock,
  Mountain,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

interface BookingStep {
  step: string;
  waypoint: string;
  altitude: string;
  title: string;
  description: string;
  badge: string;
  icon: typeof Compass;
  triggerPct: number;
}

const BOOKING_STEPS: BookingStep[] = [
  {
    step: "01",
    waypoint: "Stage 01 • Route Scouting",
    altitude: "1,350m",
    title: "Select Your Himalayan Route",
    description:
      "Explore our signature trekking circuits, high-altitude alpine passes, and wilderness expeditions. Whether you target iconic high passes or serene foothill trails, find the journey tailored to your endurance and ambition.",
    badge: "Signature Circuits & Custom Departures",
    icon: Compass,
    triggerPct: 0.12,
  },
  {
    step: "02",
    waypoint: "Stage 02 • Itinerary Fine-Tuning",
    altitude: "2,860m",
    title: "Tailor With Our Kathmandu Sherpas",
    description:
      "Collaborate directly with our Thamel expedition leaders. We customize your acclimatization pacing, adapt daily hiking profiles, and answer all equipment questions with genuine on-the-ground expertise.",
    badge: "1-on-1 Guide Advice • Transparent Pricing",
    icon: FileText,
    triggerPct: 0.38,
  },
  {
    step: "03",
    waypoint: "Stage 03 • Logistics & Permitting",
    altitude: "4,200m",
    title: "Lock Flights, Permits & Guide Team",
    description:
      "Secure your departure dates with an upfront 20% flexible deposit. We promptly book your domestic STOL flights (Lukla or Pokhara), issue national park permits, and dedicate your certified lead mountain guide.",
    badge: "Free Rescheduling • 100% Protected Deposit",
    icon: CalendarCheck,
    triggerPct: 0.62,
  },
  {
    step: "04",
    waypoint: "Stage 04 • High Ascent Begins",
    altitude: "5,364m",
    title: "Airport Welcome & Trailhead Launch",
    description:
      "Touch down in Nepal to a private airport greeting, transfer to Thamel, in-person gear audit, and medical oxygen briefing before flying into the mountains to begin your unforgettable trek.",
    badge: "Airport Pickups • Full Expedition Support",
    icon: Footprints,
    triggerPct: 0.84,
  },
];

export default function BookingProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const beaconRef = useRef<SVGGElement>(null);
  const mobileFillRef = useRef<HTMLDivElement>(null);
  const telemetryBarRef = useRef<HTMLDivElement>(null);
  const telemetryPctRef = useRef<HTMLSpanElement>(null);
  const nodeRefs = useRef<(SVGCircleElement | null)[]>([]);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [passedFlags, setPassedFlags] = useState<boolean[]>([false, false, false, false]);
  const [beaconVisible, setBeaconVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    if (!section) return;

    let totalLen = 860;
    if (path) {
      try {
        const len = path.getTotalLength();
        if (len > 0) {
          totalLen = len;
          path.style.strokeDasharray = `${len}`;
          path.style.strokeDashoffset = `${len}`;
        }
      } catch {}
    }

    let ticking = false;
    let isVisible = false;

    const onScroll = () => {
      if (!isVisible || ticking) return;

      ticking = true;
      window.requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        const windowH = window.innerHeight;

        const startOffset = windowH * 0.75;
        const endOffset = windowH * 0.2;
        const totalDistance = rect.height + startOffset - endOffset;
        const currentDistance = startOffset - rect.top;
        const rawProgress = currentDistance / totalDistance;
        const p = Math.max(0, Math.min(1, rawProgress));

        if (path) {
          const offset = totalLen * (1 - p);
          path.style.strokeDashoffset = `${offset.toFixed(1)}`;
          try {
            const pt = path.getPointAtLength(totalLen * p);
            if (beaconRef.current) {
              beaconRef.current.setAttribute("transform", `translate(${pt.x}, ${pt.y})`);
            }
          } catch {}
        }

        if (mobileFillRef.current) {
          mobileFillRef.current.style.height = `${Math.round(p * 100)}%`;
        }

        const pct = Math.round(p * 100);
        if (telemetryBarRef.current) {
          telemetryBarRef.current.style.width = `${pct}%`;
        }
        if (telemetryPctRef.current) {
          telemetryPctRef.current.textContent = `(${pct}%)`;
        }

        nodeRefs.current.forEach((circle, idx) => {
          if (!circle) return;
          const threshold = BOOKING_STEPS[idx]?.triggerPct ?? 0;
          circle.setAttribute("fill", p >= threshold ? "#3f6e15" : "#d6d0c4");
        });

        const nextShowBeacon = p > 0.02 && p < 0.98;
        setBeaconVisible((prev) => (prev === nextShowBeacon ? prev : nextShowBeacon));

        const nextStageIdx = p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.75 ? 2 : 3;
        setActiveStepIdx((prev) => (prev === nextStageIdx ? prev : nextStageIdx));

        setPassedFlags((prev) => {
          const next = BOOKING_STEPS.map((s) => p >= s.triggerPct);
          return next.every((v, i) => v === prev[i]) ? prev : next;
        });

        ticking = false;
      });
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? false;
        if (isVisible) {
          onScroll();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(section);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const stageMeta = [
    { title: "Route Scouting", alt: "1,350m", step: "01" },
    { title: "Itinerary Fine-Tuning", alt: "2,860m", step: "02" },
    { title: "Logistics & Permitting", alt: "4,200m", step: "03" },
    { title: "High Ascent Begins", alt: "5,364m", step: "04" },
  ] as const;
  const activeStage = stageMeta[activeStepIdx] ?? stageMeta[0];

  return (
    <section
      ref={sectionRef}
      id="booking-process"
      className="w-full relative py-12 sm:py-14 lg:py-16 bg-[#f8f7f4] text-[#111827] border-t border-[#e7e3dc] overflow-hidden content-auto"
    >
      {/* Subtle topographic contour pattern */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.035] pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(#1c1917 1px, transparent 1px), radial-gradient(#3f6e15 1px, transparent 1px)",
          backgroundSize: "36px 36px",
          backgroundPosition: "0 0, 18px 18px",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 space-y-16 sm:space-y-20">
        {/* SECTION HEADER WITH REAL-TIME EXPEDITION TELEMETRY */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#3f6e15]">
            How Expedition Planning Works
          </p>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#111827] tracking-wide uppercase leading-tight">
            Your Path From Dream To Trailhead
          </h2>

          <p className="text-sm sm:text-[15px] text-[#374151] leading-relaxed max-w-2xl mx-auto">
            From your initial route inquiry to stepping onto the high ridges of
            Nepal, our in-house Sherpa team coordinates every flight, permit,
            and safety measure with total transparency.
          </p>

          {/* DYNAMIC SCROLL TELEMETRY PILL */}
          <div className="pt-2 flex items-center justify-center">
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/95 border border-[#e7e3dc] shadow-xs lg:backdrop-blur-md">
              <div className="flex items-center gap-1.5 text-xs font-heading font-bold uppercase tracking-wider text-[#3f6e15]">
                <Mountain className="w-3.5 h-3.5" />
                <span>Ascent Progress:</span>
              </div>
              <div className="w-24 sm:w-32 h-1.5 rounded-full bg-stone-200 overflow-hidden">
                <div
                  ref={telemetryBarRef}
                  className="h-full bg-[#3f6e15] rounded-full transition-all duration-100 ease-out"
                  style={{ width: "0%" }}
                />
              </div>
              <div className="flex items-center gap-1 text-xs font-sans font-bold text-[#111827] tabular-nums">
                <span>{activeStage.alt}</span>
                <span
                  ref={telemetryPctRef}
                  className="text-stone-400 font-normal"
                >
                  (0%)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* STAGGERED MOUNTAIN TRAIL PROCESS WITH REAL-TIME SCROLL DRAW */}
        <div className="relative max-w-6xl mx-auto">
          {/* DESKTOP WINDING TRAIL SVG PATH (Scroll-animated) */}
          <svg
            aria-hidden="true"
            className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none z-0"
            viewBox="0 0 1000 820"
            fill="none"
            preserveAspectRatio="none"
          >
            {/* Guide trail path (Muted alpine switchback) */}
            <path
              d="M 460 110 C 580 130, 470 270, 540 280 C 620 310, 380 470, 460 500 C 540 530, 460 670, 540 680"
              stroke="#e7e3dc"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Inactive trail dashed markers */}
            <path
              d="M 460 110 C 580 130, 470 270, 540 280 C 620 310, 380 470, 460 500 C 540 530, 460 670, 540 680"
              stroke="#cbd5c8"
              strokeWidth="2.5"
              strokeDasharray="6 8"
              strokeLinecap="round"
            />

            {/* DYNAMIC SCROLL-DRAWN TRAIL PATH (Draws in real-time as you scroll) */}
            <path
              ref={pathRef}
              d="M 460 110 C 580 130, 470 270, 540 280 C 620 310, 380 470, 460 500 C 540 530, 460 670, 540 680"
              stroke="#3f6e15"
              strokeWidth="3.5"
              strokeLinecap="round"
              className="transition-[stroke-dashoffset] duration-75 ease-out"
            />

            {/* Static Waypoint Nodes */}
            <circle
              ref={(el) => {
                nodeRefs.current[0] = el;
              }}
              cx="460"
              cy="110"
              r="6"
              fill="#d6d0c4"
              className="transition-colors duration-300"
            />
            <circle
              ref={(el) => {
                nodeRefs.current[1] = el;
              }}
              cx="540"
              cy="280"
              r="6"
              fill="#d6d0c4"
              className="transition-colors duration-300"
            />
            <circle
              ref={(el) => {
                nodeRefs.current[2] = el;
              }}
              cx="460"
              cy="500"
              r="6"
              fill="#d6d0c4"
              className="transition-colors duration-300"
            />
            <circle
              ref={(el) => {
                nodeRefs.current[3] = el;
              }}
              cx="540"
              cy="680"
              r="6"
              fill="#d6d0c4"
              className="transition-colors duration-300"
            />

            {/* ILLUMINATED MOVING TREKKER BEACON */}
            <g
              ref={beaconRef}
              transform="translate(460, 110)"
              style={{ opacity: beaconVisible ? 1 : 0 }}
              className="transition-opacity duration-200"
            >
              <circle r="12" fill="#3f6e15" fillOpacity="0.25">
                <animate
                  attributeName="r"
                  values="10;18;10"
                  dur="2s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.5;0.1;0.5"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </circle>
              <circle r="5.5" fill="#3f6e15" stroke="#ffffff" strokeWidth="2" />
            </g>
          </svg>

          {/* MOBILE CONTINUOUS TRAIL LINE WITH SCROLL FILL */}
          <div
            aria-hidden="true"
            className="lg:hidden absolute left-6 sm:left-8 top-8 bottom-8 w-[2px] bg-stone-200 z-0"
          >
            <div
              ref={mobileFillRef}
              className="w-full bg-[#3f6e15] transition-all duration-100 ease-out"
              style={{ height: "0%" }}
            />
          </div>

          {/* 4 STAGGERED STEP CARDS (With Progressive Scroll Activation) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-x-20 lg:gap-y-12 relative z-10">
            {BOOKING_STEPS.map((item, index) => {
              const Icon = item.icon;
              const isEven = index % 2 === 1;
              const isPassed = passedFlags[index] ?? false;

              return (
                <div
                  key={item.step}
                  className={`relative group ${
                    isEven ? "lg:translate-y-14" : ""
                  }`}
                >
                  {/* Card Container */}
                  <div
                    className={`relative rounded-2xl bg-white/95 lg:backdrop-blur-md p-6 sm:p-8 border transition-all duration-300 flex flex-col justify-between h-full pl-14 sm:pl-16 lg:pl-8 ${
                      isPassed
                        ? "border-[#3f6e15]/45 shadow-[0_12px_32px_rgba(63,110,21,0.12)] -translate-y-1"
                        : "border-[#e7e3dc] shadow-[0_6px_24px_rgba(0,0,0,0.05)] hover:shadow-xl hover:border-stone-300"
                    }`}
                  >
                    {/* Mobile waypoint marker */}
                    <div
                      className={`lg:hidden absolute -left-6 sm:-left-8 top-7 w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] shadow-sm ring-4 ring-[#f8f7f4] transition-all duration-300 ${
                        isPassed
                          ? "bg-[#3f6e15] text-white scale-110"
                          : "bg-stone-300 text-stone-700"
                      }`}
                    >
                      {index + 1}
                    </div>

                    <div>
                      {/* Top Bar: Icon, Altitude waypoint & Large Step Number */}
                      <div className="flex items-start justify-between gap-4 mb-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 shadow-xs shrink-0 ${
                              isPassed
                                ? "bg-[#3f6e15] text-white shadow-md shadow-[#3f6e15]/25 scale-105"
                                : "bg-stone-100 text-[#111827] group-hover:bg-[#3f6e15] group-hover:text-white"
                            }`}
                          >
                            <Icon className="w-5 h-5 stroke-[2] transition-transform duration-300 group-hover:scale-110" />
                          </div>
                          <div>
                            <span
                              className={`block text-[11px] font-bold tracking-widest uppercase transition-colors duration-300 ${
                                isPassed ? "text-[#3f6e15]" : "text-stone-400"
                              }`}
                            >
                              {item.altitude}
                            </span>
                            <span className="block text-xs font-semibold text-[#111827]">
                              {item.waypoint}
                            </span>
                          </div>
                        </div>

                        {/* Large prominent step number (top-right like reference) */}
                        <span
                          className={`font-heading font-black text-4xl sm:text-5xl transition-colors duration-300 tabular-nums select-none leading-none ${
                            isPassed
                              ? "text-[#3f6e15]/35 scale-105"
                              : "text-stone-200 group-hover:text-[#3f6e15]/25"
                          }`}
                        >
                          {item.step}
                        </span>
                      </div>

                      {/* Title */}
                      <h3
                        className="font-heading font-bold text-xl sm:text-2xl transition-colors uppercase tracking-tight text-[#111827]"
                      >
                        {item.title}
                      </h3>

                      {/* Description */}
                      <p className="font-sans text-sm sm:text-base text-[#374151] leading-relaxed mt-2.5">
                        {item.description}
                      </p>
                    </div>

                    {/* Bottom Feature Badge */}
                    <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827] tracking-wide">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 transition-colors ${
                            isPassed ? "text-[#3f6e15]" : "text-stone-400"
                          }`}
                        />
                        <span>{item.badge}</span>
                      </span>

                      <span
                        className={`h-[2px] transition-all duration-300 rounded-full ${
                          isPassed
                            ? "w-10 bg-[#3f6e15]"
                            : "w-5 bg-stone-200 group-hover:bg-[#3f6e15] group-hover:w-8"
                        }`}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* TRUST BANNER & DIRECT JUMP TO ENQUIRY FORM BELOW */}
        <div className="relative rounded-2xl bg-white/95 lg:backdrop-blur-md border border-stone-200/90 p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Trust points */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 w-full lg:w-auto">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <span className="text-xs font-semibold text-[#111827]">
                Licensed TAAN &amp; NMA
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <CalendarCheck className="w-5 h-5 text-[#3f6e15] shrink-0" />
              <span className="text-xs font-semibold text-[#111827]">
                Free Date Rescheduling
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <Lock className="w-5 h-5 text-[#3f6e15] shrink-0" />
              <span className="text-xs font-semibold text-[#111827]">
                100% Protected Deposit
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <Headphones className="w-5 h-5 text-[#111827] shrink-0" />
              <span className="text-xs font-semibold text-[#111827]">
                24/7 Kathmandu Desk
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto shrink-0">
            <Link
              href="/contact"
              className="w-full sm:w-auto px-7 py-3 rounded-full bg-[#3f6e15] hover:bg-[#315710] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4" />
              <span>Start Planning Your Trek</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/destinations"
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full border border-[#3f6e15]/25 bg-white pl-5 pr-2 py-2 text-[13px] font-semibold text-[#111827] shadow-[0_6px_18px_-10px_rgba(28,25,23,0.22)] transition-all duration-200 hover:border-[#3f6e15] hover:bg-[#3f6e15] hover:text-white hover:shadow-[0_12px_26px_-10px_rgba(63,110,21,0.42)] active:scale-[0.98]"
            >
              <span>Explore All Routes</span>
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#3f6e15]/10 text-[#3f6e15] transition-all duration-200 group-hover:bg-white/20 group-hover:text-white group-hover:translate-x-0.5">
                <ArrowRight className="w-3.5 h-3.5 stroke-[2]" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
