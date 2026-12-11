"use client";

import { useState, useRef, useEffect } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck2,
  Home,
  IdCard,
  MapPin,
  Mountain,
  PlaneTakeoff,
  ReceiptText,
  Route,
  ShieldCheck,
  ShieldPlus,
  Siren,
  Tag,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import type { TrekRouteDTO } from "@/lib/types";
import { getStoredUtmParams, trackGenerateLead } from "@/lib/analytics";
import { authFetch } from "@/lib/auth/client";
import { HoneypotField } from "@/components/auth/HoneypotField";
import { SafeImage } from "@/components/ui/SafeImage";

export default function RouteDetailsClient({ trek }: { trek: TrekRouteDTO }) {
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingReference, setBookingReference] = useState("");
  const [activeWaypoint, setActiveWaypoint] = useState<string | null>(null);
  const [elevInView, setElevInView] = useState(false);
  const elevRef = useRef<HTMLDivElement>(null);

  // Animate elevation graph whenever it scrolls into view
  useEffect(() => {
    const el = elevRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setElevInView(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const targetWindowOptions = Array.from(
    new Set([
      trek.seasonLabel || "Next Upcoming Season",
      "Autumn (Sept – Nov)",
      "Spring (Mar – May)",
      "Private Custom Dates",
    ])
  );
  const [website, setWebsite] = useState("");
  const [bookingForm, setBookingForm] = useState({
    name: "",
    email: "",
    partySize: "1",
    date: targetWindowOptions[0],
  });

  const elevAreaPath =
    trek.elevationPoints?.svgPath?.trim() ||
    "M 0 36 Q 80 30, 160 18 T 260 6 L 300 14 L 300 40 L 0 40 Z";
  const elevStrokePath = elevAreaPath.replace(
    /\s*L\s*300\s+40\s+L\s*0\s+40\s*Z\s*$/i,
    ""
  );
  const peakX = Math.min(290, Math.max(20, trek.elevationPoints?.peakCoords?.x ?? 260));
  const peakY = Math.min(34, Math.max(4, trek.elevationPoints?.peakCoords?.y ?? 6));

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingSubmitting(true);
    setBookingError("");

    try {
      const utm = getStoredUtmParams();
      const parsedSize = parseInt(bookingForm.partySize, 10);
      const res = await authFetch("/api/inquiries", {
        method: "POST",
        body: JSON.stringify({
          type: "TRIP_INQUIRY",
          fullName: bookingForm.name.trim(),
          email: bookingForm.email.trim(),
          routeName: trek.name,
          tripSlug: trek.linkedTripSlug || undefined,
          preferredDate: bookingForm.date,
          groupSize: Number.isFinite(parsedSize) ? parsedSize : 1,
          message: `Route reservation request for ${trek.name} (${bookingForm.partySize} climbers, target window: ${bookingForm.date}).`,
          sourcePage: `/route/${trek.slug}`,
          website,
          ...utm,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        reference?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setBookingError(json.error || "Unable to submit reservation right now.");
        return;
      }

      trackGenerateLead({
        leadType: "route_reservation",
        interest: trek.name,
        sourcePage: `/route/${trek.slug}`,
      });
      setBookingReference(json.reference || "");
      setBookingSuccess(true);
    } catch {
      setBookingError("Network error. Please try again.");
    } finally {
      setBookingSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col w-full">
      {/* Immersive Editorial Cover */}
      <section className="relative w-full overflow-hidden bg-surface-container-highest">
        <div className="relative w-full h-[520px] lg:h-[600px] flex flex-col justify-end">
          {/* Background Field Imagery with Glacial Scrim */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url('${trek.image || "/images/trips/everest.jpg"}')`,
            }}
          ></div>
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/60 to-transparent"></div>

          {/* Content Container */}
          <div className="relative max-w-7xl mx-auto w-full px-6 lg:px-margin pb-12 flex flex-col justify-between h-full pt-10">
            {/* Breadcrumb / Route Category Badge */}
            <div className="flex items-center gap-3 pt-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container/90 backdrop-blur-md text-primary font-label-md text-label-md uppercase tracking-wider shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                Field Route Log 07 · {trek.region}
              </span>
              <span className="text-on-surface-variant/70 font-label-sm text-label-sm uppercase tracking-widest hidden sm:inline-block">
                27°59&apos;16&quot; N · 86°55&apos;30&quot; E
              </span>
            </div>

            {/* Headline & Editorial Serifs */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mt-auto">
              <div className="lg:col-span-8 space-y-3">
                <p className="font-label-lg text-label-lg uppercase tracking-widest text-primary font-semibold">
                  High Altitude Alpine Route
                </p>
                <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight leading-[1.08] max-w-3xl">
                  {trek.name}
                </h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl leading-relaxed">
                  {trek.description}
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <a
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-all duration-200 shadow-md"
                    href="#itinerary"
                  >
                    <span>Inspect Itinerary</span>
                    <ArrowDown
                      className="h-[18px] w-[18px] shrink-0"
                      aria-hidden="true"
                    />
                  </a>
                  <a
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-surface-container text-primary font-label-lg text-label-lg hover:bg-surface-container-high transition-all duration-200"
                    href="#pricing"
                  >
                    <span>Manifest &amp; Breakdown</span>
                    <ReceiptText
                      className="h-[18px] w-[18px] shrink-0"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>

              {/* 3 Prominent Editorial Metrics */}
              <div className="lg:col-span-4 bg-surface-container-low/95 backdrop-blur-md p-6 rounded-lg shadow-sm border border-outline-variant/30">
                <div className="grid grid-cols-3 gap-4 divide-x-0">
                  <div className="flex flex-col">
                    <span className="font-display-md text-display-md text-primary leading-none">
                      {trek.duration}
                    </span>
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mt-2">
                      Days Out
                    </span>
                  </div>
                  <div className="flex flex-col pl-4 border-l border-outline-variant/30">
                    <span className="font-display-md text-display-md text-primary leading-none">
                      {trek.highestPoint.toLocaleString()}
                    </span>
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mt-2">
                      Meters Peak
                    </span>
                  </div>
                  <div className="flex flex-col pl-4 border-l border-outline-variant/30">
                    <span className="font-display-md text-display-md text-primary leading-none">
                      {trek.duration}
                    </span>
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mt-2">
                      Days Route
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technical Stat Ribbon */}
      <section className="w-full bg-surface-container-low py-8 border-b border-outline-variant/30">
        <div className="max-w-7xl mx-auto px-6 lg:px-margin">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Tile 1 */}
            <div className="p-6 rounded-DEFAULT bg-surface-container-lowest shadow-sm flex flex-col justify-between border border-outline-variant/20">
              <div className="flex items-center justify-between text-on-surface-variant">
                <span className="font-label-md text-label-md uppercase tracking-wider">
                  Maximum Altitude
                </span>
                <Mountain
                  className="h-[18px] w-[18px] shrink-0 text-tertiary"
                  aria-hidden="true"
                />
              </div>
              <div className="my-3">
                <span className="font-display-md text-display-md text-on-surface">
                  {trek.highestPoint.toLocaleString()}
                </span>
                <span className="font-body-md text-body-md text-on-surface-variant ml-1">
                  m
                </span>
              </div>
              <div className="flex items-center justify-between text-on-surface-variant pt-2">
                <span className="font-label-sm text-label-sm text-primary font-semibold">
                  {trek.difficulty}
                </span>
                <span className="font-label-sm text-label-sm truncate max-w-[140px] text-right">
                  {trek.highestPointName}
                </span>
              </div>
            </div>

            {/* Tile 2 */}
            <div className="p-6 rounded-DEFAULT bg-surface-container-lowest shadow-sm flex flex-col justify-between border border-outline-variant/20">
              <div className="flex items-center justify-between text-on-surface-variant">
                <span className="font-label-md text-label-md uppercase tracking-wider">
                  Expedition Span
                </span>
                <Route
                  className="h-[18px] w-[18px] shrink-0 text-primary"
                  aria-hidden="true"
                />
              </div>
              <div className="my-3">
                <span className="font-display-md text-display-md text-on-surface">
                  {trek.duration}
                </span>
                <span className="font-body-md text-body-md text-on-surface-variant ml-1">
                  days
                </span>
              </div>
              <div className="flex items-center justify-between text-on-surface-variant pt-2">
                <span className="font-label-sm text-label-sm text-tertiary font-semibold">
                  {trek.difficulty}
                </span>
                <span className="font-label-sm text-label-sm">
                  {trek.startPoint}
                </span>
              </div>
            </div>

            {/* Tile 3 */}
            <div className="p-6 rounded-DEFAULT bg-surface-container-lowest shadow-sm flex flex-col justify-between border border-outline-variant/20">
              <div className="flex items-center justify-between text-on-surface-variant">
                <span className="font-label-md text-label-md uppercase tracking-wider">
                  Operating Window
                </span>
                <Clock
                  className="h-[18px] w-[18px] shrink-0 text-primary"
                  aria-hidden="true"
                />
              </div>
              <div className="my-3">
                <span className="font-display-md text-display-md text-on-surface text-xl sm:text-2xl">
                  {trek.seasonLabel}
                </span>
              </div>
              <div className="flex items-center justify-between text-on-surface-variant pt-2">
                <span className="font-label-sm text-label-sm text-primary font-semibold">
                  {trek.statusBadge}
                </span>
                <span className="font-label-sm text-label-sm">
                  {trek.region}
                </span>
              </div>
            </div>

            {/* Tile 4 */}
            <div className="p-6 rounded-DEFAULT bg-surface-container-lowest shadow-sm flex flex-col justify-between border border-outline-variant/20">
              <div className="flex items-center justify-between text-on-surface-variant">
                <span className="font-label-md text-label-md uppercase tracking-wider">
                  High Point
                </span>
                <TrendingUp
                  className="h-[18px] w-[18px] shrink-0 text-tertiary"
                  aria-hidden="true"
                />
              </div>
              <div className="my-3">
                <span className="font-display-md text-display-md text-on-surface text-xl sm:text-2xl">
                  {trek.highestPointName}
                </span>
              </div>
              <div className="flex items-center justify-between text-on-surface-variant pt-2">
                <span className="font-label-sm text-label-sm text-primary font-semibold">
                  {trek.range}
                </span>
                <span className="font-label-sm text-label-sm">
                  {trek.district}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Route Topography, Interactive Map & Elevation Profile */}
      <section className="max-w-7xl mx-auto w-full px-6 lg:px-margin py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-primary"></span>
              <span className="font-label-md text-label-md uppercase tracking-wider text-primary font-semibold">
                Topographic Elevation Profile
              </span>
            </div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              Waypoints &amp; Hypsometric Curve
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-on-surface font-label-sm text-label-sm">
              <span className="w-2 h-2 rounded-full bg-primary-container"></span>{" "}
              Trekking Route
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm">
              <span className="w-2 h-2 rounded-full bg-tertiary"></span>{" "}
              Acclimatization Node
            </span>
          </div>
        </div>

        {/* Main Map / Elevation Canvas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Elevation Profile & Stage Plot */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="bg-surface-container-lowest p-6 lg:p-8 rounded-lg shadow-sm flex flex-col justify-between border border-outline-variant/30">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <p className="font-label-md text-label-md uppercase tracking-widest text-on-surface-variant">
                    Profile Analysis
                  </p>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface mt-1">
                    {trek.elevationPoints.start} to {trek.elevationPoints.peak || trek.highestPointName}
                  </h3>
                </div>
                <span className="font-label-sm text-label-sm uppercase tracking-widest px-3 py-1 bg-surface-container text-primary rounded-full">
                  Datum: WGS 84
                </span>
              </div>

              {/* Clean Inline Elevation SVG Graph */}
              <div ref={elevRef} className="w-full h-64 relative flex items-end">
                <svg
                  className="w-full h-full overflow-visible"
                  preserveAspectRatio="none"
                  viewBox="0 0 300 44"
                >
                  <defs>
                    <linearGradient
                      id="elevationGradDetail"
                      x1="0"
                      x2="0"
                      y1="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#006b78"
                        stopOpacity="0.35"
                      ></stop>
                      <stop
                        offset="100%"
                        stopColor="#eefcfe"
                        stopOpacity="0.0"
                      ></stop>
                    </linearGradient>
                  </defs>

                  {/* Grid Lines */}
                  {[10, 20, 30].map((yPos) => (
                    <line
                      key={yPos}
                      stroke="#bec8cb"
                      strokeDasharray="4 4"
                      strokeOpacity="0.35"
                      vectorEffect="non-scaling-stroke"
                      x1="0"
                      x2="300"
                      y1={yPos}
                      y2={yPos}
                    ></line>
                  ))}
                  <line
                    stroke="#bec8cb"
                    strokeOpacity="0.5"
                    vectorEffect="non-scaling-stroke"
                    x1="0"
                    x2="300"
                    y1="40"
                    y2="40"
                  ></line>

                  {/* Elevation Area Fill */}
                  <path
                    fill="url(#elevationGradDetail)"
                    d={elevAreaPath}
                  ></path>

                  {/* Elevation Line */}
                  <path
                    fill="none"
                    d={elevStrokePath}
                    stroke="#00515b"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                    vectorEffect="non-scaling-stroke"
                    strokeDasharray="500"
                    strokeDashoffset={elevInView ? "0" : "500"}
                    style={{
                      transition:
                        "stroke-dashoffset 1.6s cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  ></path>

                  {/* Interactive Nodes */}
                  <circle
                    cx="6"
                    cy="36"
                    fill="#ffffff"
                    r="2.2"
                    stroke="#00515b"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                    className="cursor-pointer"
                    onClick={() =>
                      setActiveWaypoint(
                        `${trek.elevationPoints.start} · ${trek.startPoint}`
                      )
                    }
                  ></circle>
                  <circle
                    cx={Math.round(peakX * 0.55)}
                    cy={Math.min(32, Math.max(12, Math.round((36 + peakY) / 2)))}
                    fill="#feb968"
                    r="2.8"
                    stroke="#6a3f00"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                    className="cursor-pointer"
                    onClick={() =>
                      setActiveWaypoint(
                        `${trek.elevationPoints.mid} · ${trek.range}`
                      )
                    }
                  ></circle>
                  <circle
                    cx={peakX}
                    cy={peakY}
                    fill="#00515b"
                    r="3"
                    stroke="#ffffff"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                    className="cursor-pointer"
                    onClick={() =>
                      setActiveWaypoint(
                        `${trek.elevationPoints.peak} (${trek.highestPoint.toLocaleString()} m)`
                      )
                    }
                  ></circle>
                </svg>
              </div>

              {/* X-Axis Labels */}
              <div className="grid grid-cols-3 text-on-surface-variant font-label-sm text-label-sm pt-4 mt-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveWaypoint(
                      `${trek.elevationPoints.start} · ${trek.startPoint}`
                    )
                  }
                  className="text-left hover:text-primary transition-colors cursor-pointer"
                >
                  {trek.elevationPoints.start}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveWaypoint(
                      `${trek.elevationPoints.mid} · ${trek.range}`
                    )
                  }
                  className="text-center hover:text-primary transition-colors cursor-pointer"
                >
                  {trek.elevationPoints.mid}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveWaypoint(
                      `${trek.elevationPoints.peak} (${trek.highestPoint.toLocaleString()} m)`
                    )
                  }
                  className="text-right hover:text-primary transition-colors cursor-pointer"
                >
                  {trek.elevationPoints.peak}
                </button>
              </div>

              {activeWaypoint && (
                <div className="mt-4 p-3 rounded-full bg-primary-fixed/30 text-on-primary-fixed flex items-center justify-between text-body-sm">
                  <span>
                    Selected Station: <strong>{activeWaypoint}</strong>
                  </span>
                  <button
                    onClick={() => setActiveWaypoint(null)}
                    className="text-primary hover:underline font-semibold"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {/* 3 Primary Route Waypoint Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="itinerary">
              <div className="bg-surface-container-low p-5 rounded-DEFAULT shadow-sm flex flex-col justify-between group hover:bg-surface-container transition-colors border border-outline-variant/20">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-tertiary font-semibold">
                      Trailhead
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm">
                      Start Stage
                    </span>
                  </div>
                  <h4 className="font-headline-sm text-headline-sm text-on-surface leading-tight">
                    {trek.elevationPoints.start}
                  </h4>
                  <p className="font-label-sm text-label-sm uppercase tracking-widest text-primary mt-1">
                    {trek.startPoint}
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-3 leading-relaxed">
                    Route briefing, permit check, and gradual valley entry through {trek.region}.
                  </p>
                </div>
              </div>

              <div className="bg-surface-container-low p-5 rounded-DEFAULT shadow-sm flex flex-col justify-between group hover:bg-surface-container transition-colors border border-outline-variant/20">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold">
                      Mid-Route
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm">
                      Acclimatization
                    </span>
                  </div>
                  <h4 className="font-headline-sm text-headline-sm text-on-surface leading-tight">
                    {trek.elevationPoints.mid}
                  </h4>
                  <p className="font-label-sm text-label-sm uppercase tracking-widest text-primary mt-1">
                    {trek.range}
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-3 leading-relaxed">
                    Progressive altitude gain with structured hydration and oximeter monitoring.
                  </p>
                </div>
              </div>

              <div className="bg-surface-container-low p-5 rounded-DEFAULT shadow-sm flex flex-col justify-between group hover:bg-surface-container transition-colors border border-outline-variant/20">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold">
                      High Point
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm">
                      Alpine Apex
                    </span>
                  </div>
                  <h4 className="font-headline-sm text-headline-sm text-on-surface leading-tight">
                    {trek.elevationPoints.peak}
                  </h4>
                  <p className="font-label-sm text-label-sm uppercase tracking-widest text-primary mt-1">
                    {trek.highestPoint.toLocaleString()} m
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-3 leading-relaxed">
                    {trek.description}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Route Geographic Satellite & Micro Cartography */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-surface-container-lowest p-6 rounded-lg shadow-sm flex flex-col border border-outline-variant/30">
              <div className="flex items-center justify-between mb-4">
                <span className="font-label-md text-label-md uppercase tracking-widest text-on-surface-variant">
                  Topographic Sector
                </span>
                <span className="inline-flex items-center gap-1 font-label-sm text-label-sm text-primary">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping"></span>{" "}
                  Live Sector
                </span>
              </div>

              {/* Map Static Location */}
              <div
                className="w-full h-72 rounded-DEFAULT bg-cover bg-center overflow-hidden relative shadow-inner"
                style={{
                  backgroundImage: `url('${trek.image || "/images/trips/langtang.jpg"}')`,
                }}
              >
                <div className="absolute bottom-3 left-3 bg-surface/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-sm flex items-center gap-2">
                  <MapPin
                    className="h-4 w-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span className="font-label-sm text-label-sm text-on-surface font-medium">
                    {trek.region} · {trek.district}
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex justify-between items-center text-body-sm text-on-surface-variant">
                  <span>Mountain Massif</span>
                  <span className="text-on-surface font-medium">
                    {trek.range}
                  </span>
                </div>
                <div className="flex justify-between items-center text-body-sm text-on-surface-variant">
                  <span>Permit Jurisdiction</span>
                  <span className="text-on-surface font-medium">
                    {trek.district}
                  </span>
                </div>
                <div className="flex justify-between items-center text-body-sm text-on-surface-variant">
                  <span>Route Classification</span>
                  <span className="text-on-surface font-medium">
                    {trek.statusBadge}
                  </span>
                </div>
              </div>
            </div>

            {/* Archival Expedition Photo Card */}
            <div className="bg-surface-container-low p-5 rounded-DEFAULT shadow-sm flex items-center gap-4 border border-outline-variant/20">
              <SafeImage
                className="w-20 h-20 rounded-DEFAULT object-cover shadow-sm shrink-0"
                alt={trek.name}
                width={80}
                height={80}
                sizes="80px"
                src={trek.image || "/images/trips/langtang.jpg"}
              />
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-tertiary font-semibold">
                  Route Code · {trek.code}
                </span>
                <span className="font-headline-sm text-headline-sm text-on-surface">
                  {trek.elevationPoints.mid}
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  Key acclimatization corridor in {trek.region}.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Route Specification (8 Properties) & Architecture Prose */}
      <section className="w-full bg-surface-container-low py-16 border-y border-outline-variant/30">
        <div className="max-w-7xl mx-auto px-6 lg:px-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Route Specification */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="mb-6">
                <span className="font-label-md text-label-md uppercase tracking-wider text-primary font-semibold">
                  Route Specification
                </span>
                <h3 className="font-headline-lg text-headline-lg text-on-surface mt-1">
                  Expedition Parameters
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  Verified by Nepal Frontier Treks {trek.region} Field Operations.
                </p>
              </div>

              <div className="bg-surface-container-lowest p-6 rounded-lg shadow-sm flex flex-col gap-4 border border-outline-variant/20">
                {/* Prop 1 */}
                <div className="flex items-center justify-between py-2 border-b border-outline-variant/15">
                  <span className="font-body-md text-body-md text-on-surface-variant flex items-center gap-2">
                    <PlaneTakeoff
                      className="h-[18px] w-[18px] shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    Start Point
                  </span>
                  <span className="font-label-lg text-label-lg font-semibold text-on-surface">
                    {trek.startPoint}
                  </span>
                </div>

                {/* Prop 2 */}
                <div className="flex items-center justify-between py-2 border-b border-outline-variant/15">
                  <span className="font-body-md text-body-md text-on-surface-variant flex items-center gap-2">
                    <Home
                      className="h-[18px] w-[18px] shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    Highest Camp
                  </span>
                  <span className="font-label-lg text-label-lg font-semibold text-on-surface">
                    {trek.highestPointName}
                  </span>
                </div>

                {/* Prop 3 */}
                <div className="flex items-center justify-between py-2 border-b border-outline-variant/15">
                  <span className="font-body-md text-body-md text-on-surface-variant flex items-center gap-2">
                    <AlertTriangle
                      className="h-[18px] w-[18px] shrink-0 text-tertiary"
                      aria-hidden="true"
                    />
                    Difficulty
                  </span>
                  <span className="font-label-lg text-label-lg font-semibold text-on-surface">
                    {trek.difficulty}
                  </span>
                </div>

                {/* Prop 4 */}
                <div className="flex items-center justify-between py-2 border-b border-outline-variant/15">
                  <span className="font-body-md text-body-md text-on-surface-variant flex items-center gap-2">
                    <Calendar
                      className="h-[18px] w-[18px] shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    Best Season
                  </span>
                  <span className="font-label-lg text-label-lg font-semibold text-on-surface">
                    {trek.seasonLabel}
                  </span>
                </div>

                {/* Prop 5 */}
                <div className="flex items-center justify-between py-2 border-b border-outline-variant/15">
                  <span className="font-body-md text-body-md text-on-surface-variant flex items-center gap-2">
                    <IdCard
                      className="h-[18px] w-[18px] shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    Permits Required
                  </span>
                  <span className="font-label-lg text-label-lg font-semibold text-on-surface text-right">
                    {trek.district} &amp; TIMS
                  </span>
                </div>

                {/* Prop 6 */}
                <div className="flex items-center justify-between py-2 border-b border-outline-variant/15">
                  <span className="font-body-md text-body-md text-on-surface-variant flex items-center gap-2">
                    <Tag
                      className="h-[18px] w-[18px] shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    Base Price
                  </span>
                  <span className="font-headline-sm text-headline-sm text-primary font-normal">
                    ${trek.priceFrom.toLocaleString("en-US")} Inclusive
                  </span>
                </div>

                {/* Prop 7 */}
                <div className="flex items-center justify-between py-2 border-b border-outline-variant/15">
                  <span className="font-body-md text-body-md text-on-surface-variant flex items-center gap-2">
                    <Users
                      className="h-[18px] w-[18px] shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    Group Ratio
                  </span>
                  <span className="font-label-lg text-label-lg font-semibold text-on-surface">
                    4 trekkers per guide
                  </span>
                </div>

                {/* Prop 8 */}
                <div className="flex items-center justify-between py-2">
                  <span className="font-body-md text-body-md text-on-surface-variant flex items-center gap-2">
                    <Siren
                      className="h-[18px] w-[18px] shrink-0 text-tertiary"
                      aria-hidden="true"
                    />
                    Evacuation Protocol
                  </span>
                  <span className="font-label-lg text-label-lg font-semibold text-on-surface text-right">
                    Satellite SOS &amp; Heli
                  </span>
                </div>
              </div>
            </div>

            {/* Prose Block & Operational Standards */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
              <div>
                <span className="font-label-md text-label-md uppercase tracking-wider text-primary font-semibold">
                  Narrative &amp; Philosophy
                </span>
                <h3 className="font-headline-lg text-headline-lg text-on-surface mt-1 mb-6">
                  Route Architecture &amp; Acclimatization
                </h3>
                <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed mb-6">
                  {trek.description}
                </p>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed mb-8">
                  Across this {trek.duration}-day {trek.region} traverse toward{" "}
                  {trek.highestPointName} ({trek.highestPoint.toLocaleString()} m),
                  daily elevation gain is paced deliberately around intermediate
                  checkpoints such as {trek.elevationPoints.mid} with active
                  recovery and pulse-oximeter checks.
                </p>

                {/* 3 Bullet points */}
                <div className="space-y-4">
                  <div className="flex items-start gap-4 p-4 rounded-DEFAULT bg-surface-container-lowest shadow-sm border border-outline-variant/20">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-container text-on-primary shrink-0 mt-0.5">
                      <ShieldPlus
                        className="h-[18px] w-[18px] shrink-0"
                        aria-hidden="true"
                      />
                    </span>
                    <div className="flex flex-col">
                      <span className="font-headline-sm text-headline-sm text-on-surface">
                        Standard Emergency Evacuation
                      </span>
                      <span className="font-body-md text-body-md text-on-surface-variant mt-0.5">
                        Emergency evacuation coordination on all departures, backed
                        by high-altitude helicopter rescue standby serving{" "}
                        {trek.region} and Kathmandu.
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-4 rounded-DEFAULT bg-surface-container-lowest shadow-sm border border-outline-variant/20">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-container text-on-primary shrink-0 mt-0.5">
                      <ShieldCheck
                        className="h-[18px] w-[18px] shrink-0"
                        aria-hidden="true"
                      />
                    </span>
                    <div className="flex flex-col">
                      <span className="font-headline-sm text-headline-sm text-on-surface">
                        Kathmandu Certified Mountain Guides
                      </span>
                      <span className="font-body-md text-body-md text-on-surface-variant mt-0.5">
                        Certified mountain guides leading every group from Thamel
                        headquarters, with WFR medical certifications and pulsed
                        oximeter monitoring.
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-4 rounded-DEFAULT bg-surface-container-lowest shadow-sm border border-outline-variant/20">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-container text-on-primary shrink-0 mt-0.5">
                      <FileCheck2
                        className="h-[18px] w-[18px] shrink-0"
                        aria-hidden="true"
                      />
                    </span>
                    <div className="flex flex-col">
                      <span className="font-headline-sm text-headline-sm text-on-surface">
                        Frictionless Field Logistics
                      </span>
                      <span className="font-body-md text-body-md text-on-surface-variant mt-0.5">
                        Permits, lodge bookings, and porter logistics fully
                        managed with fair guide and porter wage guarantees and
                        20kg load caps.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Pricing Breakdown Section */}
      <section
        className="max-w-7xl mx-auto w-full px-6 lg:px-margin py-16"
        id="pricing"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="font-label-md text-label-md uppercase tracking-wider text-primary font-semibold">
              Transparent Economics
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface mt-1">
              Expedition Cost Breakdown
            </h2>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
            Nepal Frontier Trek operates on total fee transparency. No hidden tea house
            surcharges, undisclosed permit fees, or surprise porter levies along
            the trail.
          </p>
        </div>

        {/* Pricing Manifest Card */}
        <div className="bg-surface-container-lowest rounded-xl p-8 lg:p-10 shadow-sm border border-outline-variant/30">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Breakdown table */}
            <div className="lg:col-span-8 space-y-6">
              <div className="grid grid-cols-12 text-on-surface-variant font-label-md text-label-md uppercase tracking-wider pb-3 border-b border-outline-variant/20">
                <span className="col-span-6">Operational Line Item</span>
                <span className="col-span-3 text-center">Coverage</span>
                <span className="col-span-3 text-right">Cost (USD)</span>
              </div>

              {/* Item 1 */}
              <div className="grid grid-cols-12 items-center py-2 text-on-surface font-body-md text-body-md border-b border-outline-variant/15">
                <div className="col-span-6 flex flex-col">
                  <span className="font-semibold text-on-surface">
                    Regulatory &amp; Park Conservancies
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    {trek.district} Entry &amp; Conservation Permits
                  </span>
                </div>
                <div className="col-span-3 text-center font-label-sm text-label-sm uppercase text-primary font-medium">
                  Included
                </div>
                <div className="col-span-3 text-right font-headline-sm text-headline-sm">
                  ${Math.round(trek.priceFrom * 0.1).toLocaleString("en-US")}
                </div>
              </div>

              {/* Item 2 */}
              <div className="grid grid-cols-12 items-center py-2 text-on-surface font-body-md text-body-md border-b border-outline-variant/15">
                <div className="col-span-6 flex flex-col">
                  <span className="font-semibold text-on-surface">
                    Tea House Lodging &amp; Daily Board
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    {Math.max(1, trek.duration - 1)} nights private twin rooms &amp; daily meals
                  </span>
                </div>
                <div className="col-span-3 text-center font-label-sm text-label-sm uppercase text-primary font-medium">
                  Included
                </div>
                <div className="col-span-3 text-right font-headline-sm text-headline-sm">
                  ${Math.round(trek.priceFrom * 0.39).toLocaleString("en-US")}
                </div>
              </div>

              {/* Item 3 */}
              <div className="grid grid-cols-12 items-center py-2 text-on-surface font-body-md text-body-md border-b border-outline-variant/15">
                <div className="col-span-6 flex flex-col">
                  <span className="font-semibold text-on-surface">
                    Sherpa Team &amp; Head Mountain Guide
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Certified lead guide, assistant guide, and insured porter support
                  </span>
                </div>
                <div className="col-span-3 text-center font-label-sm text-label-sm uppercase text-primary font-medium">
                  Included
                </div>
                <div className="col-span-3 text-right font-headline-sm text-headline-sm">
                  ${Math.round(trek.priceFrom * 0.3).toLocaleString("en-US")}
                </div>
              </div>

              {/* Item 4 */}
              <div className="grid grid-cols-12 items-center py-2 text-on-surface font-body-md text-body-md border-b border-outline-variant/15">
                <div className="col-span-6 flex flex-col">
                  <span className="font-semibold text-on-surface">
                    Medical Evacuation &amp; Satellite Ops
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    First-aid kit, pulse oximeter, and emergency coordination
                  </span>
                </div>
                <div className="col-span-3 text-center font-label-sm text-label-sm uppercase text-primary font-medium">
                  Included
                </div>
                <div className="col-span-3 text-right font-headline-sm text-headline-sm">
                  ${Math.round(trek.priceFrom * 0.13).toLocaleString("en-US")}
                </div>
              </div>

              {/* Item 5 */}
              <div className="grid grid-cols-12 items-center py-2 text-on-surface font-body-md text-body-md">
                <div className="col-span-6 flex flex-col">
                  <span className="font-semibold text-on-surface">
                    Trailhead Transfers &amp; Support
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Round-trip transfers to {trek.startPoint}
                  </span>
                </div>
                <div className="col-span-3 text-center font-label-sm text-label-sm uppercase text-primary font-medium">
                  Included
                </div>
                <div className="col-span-3 text-right font-headline-sm text-headline-sm">
                  ${Math.max(0, trek.priceFrom - Math.round(trek.priceFrom * 0.1) - Math.round(trek.priceFrom * 0.39) - Math.round(trek.priceFrom * 0.3) - Math.round(trek.priceFrom * 0.13)).toLocaleString("en-US")}
                </div>
              </div>
            </div>

            {/* Total Manifest Column */}
            <div className="lg:col-span-4 bg-surface-container p-6 lg:p-8 rounded-lg flex flex-col justify-between h-full space-y-6 border border-outline-variant/30">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
                    All-Inclusive Total
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-surface-container-highest text-primary font-label-sm text-label-sm font-semibold">
                    Tier 1 Alpine
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display-lg text-display-lg text-primary leading-none">
                    ${trek.priceFrom.toLocaleString("en-US")}
                  </span>
                  <span className="font-label-md text-label-md uppercase tracking-widest text-on-surface-variant">
                    USD / Person
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-4">
                  Fully refundable up to 30 days prior to departure.
                  Single-supplement rooms available upon early request along the{" "}
                  {trek.region} route.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => setBookingModalOpen(true)}
                  className="w-full py-3.5 px-6 rounded-full bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-all duration-200 text-center shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Book This Expedition</span>
                  <ArrowRight
                    className="h-[18px] w-[18px] shrink-0"
                    aria-hidden="true"
                  />
                </button>
                <p className="font-label-sm text-label-sm text-center text-on-surface-variant">
                  Best season: {trek.seasonLabel} · Private &amp; small-group departures
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Booking Modal */}
      {bookingModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-3xl max-w-lg w-full p-8 shadow-2xl space-y-6 relative border border-outline-variant/30">
            <button
              onClick={() => {
                setBookingModalOpen(false);
                setBookingSuccess(false);
              }}
              className="absolute top-6 right-6 w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high cursor-pointer"
            >
              <X className="h-5 w-5 shrink-0" aria-hidden="true" />
            </button>

            {!bookingSuccess ? (
              <form onSubmit={handleBookingSubmit} className="space-y-5">
                <HoneypotField value={website} onChange={setWebsite} />
                <div>
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-semibold">
                    Expedition Reservation
                  </span>
                  <h3 className="font-headline-md text-headline-md text-on-surface mt-1">
                    Book {trek.name}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Starting from ${trek.priceFrom.toLocaleString("en-US")} · No
                    immediate deposit required
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="font-label-md text-label-md uppercase text-on-surface block">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Tenzing Norgay"
                    className="w-full px-4 py-2.5 rounded-full bg-surface-container-low text-on-surface border border-outline-variant/30 text-body-md focus:outline-none focus:bg-surface"
                    value={bookingForm.name}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, name: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-label-md text-label-md uppercase text-on-surface block">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="tenzing@example.com"
                    className="w-full px-4 py-2.5 rounded-full bg-surface-container-low text-on-surface border border-outline-variant/30 text-body-md focus:outline-none focus:bg-surface"
                    value={bookingForm.email}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, email: e.target.value })
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-label-md text-label-md uppercase text-on-surface block">
                      Party Size
                    </label>
                    <select
                      className="w-full px-4 py-2.5 rounded-full bg-surface-container-low text-on-surface border border-outline-variant/30 text-body-md focus:outline-none focus:bg-surface"
                      value={bookingForm.partySize}
                      onChange={(e) =>
                        setBookingForm({
                          ...bookingForm,
                          partySize: e.target.value,
                        })
                      }
                    >
                      <option value="1">1 Climber</option>
                      <option value="2">2 Climbers</option>
                      <option value="3-4">3–4 Climbers</option>
                      <option value="5-8">5–8 (Full Cohort)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-label-md text-label-md uppercase text-on-surface block">
                      Target Window
                    </label>
                    <select
                      className="w-full px-4 py-2.5 rounded-full bg-surface-container-low text-on-surface border border-outline-variant/30 text-body-md focus:outline-none focus:bg-surface"
                      value={bookingForm.date}
                      onChange={(e) =>
                        setBookingForm({ ...bookingForm, date: e.target.value })
                      }
                    >
                      {targetWindowOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {bookingError && (
                  <p className="text-xs text-error font-medium">
                    {bookingError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={bookingSubmitting}
                  className="w-full py-3.5 rounded-full bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors shadow-md mt-2 cursor-pointer disabled:opacity-60"
                >
                  {bookingSubmitting
                    ? "Logging Reservation..."
                    : "Confirm Reservation Request"}
                </button>
              </form>
            ) : (
              <div className="py-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-primary-fixed text-primary flex items-center justify-center mx-auto">
                  <CheckCircle2
                    className="h-8 w-8 shrink-0"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface font-serif">
                  Reservation Logged
                </h3>
                {bookingReference && (
                  <span className="inline-block rounded-full bg-surface-container px-3 py-1 font-mono text-xs font-semibold text-primary">
                    Ref · {bookingReference}
                  </span>
                )}
                <p className="font-body-md text-body-md text-on-surface-variant">
                  We have registered your provisional reservation for{" "}
                  <strong>{trek.name}</strong> ({bookingForm.date}). A verified
                  equipment list and briefing document have been queued for{" "}
                  <strong>{bookingForm.email}</strong>.
                </p>
                <button
                  onClick={() => {
                    setBookingModalOpen(false);
                    setBookingSuccess(false);
                  }}
                  className="px-6 py-2.5 rounded-full bg-primary-container text-on-primary font-label-md uppercase tracking-wider cursor-pointer"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
