"use client";

import Link from "next/link";
import { SafeImage } from "@/components/ui/SafeImage";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  Ban,
  Banknote,
  BedDouble,
  BookOpen,
  Bus,
  Calendar,
  CalendarRange,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Expand,
  FileText,
  Footprints,
  Gauge,
  Globe,
  Heart,
  HelpCircle,
  Images,
  Info,
  Loader2,
  Mail,
  MapPin,
  MapPinned,
  MessageCircle,
  Mountain,
  PenLine,
  PlayCircle,
  ShieldAlert,
  ShieldCheck,
  Star,
  Sun,
  Users,
  Utensils,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { BookingPanel } from "@/components/destinations/BookingPanel";
import { ElevationProfile } from "@/components/destinations/ElevationProfile";
import { TripCard } from "@/components/destinations/TripCard";
import { TripCompareModal } from "@/components/destinations/TripCompareModal";
import WriteReviewModal from "@/components/reviews/WriteReviewModal";
import { TripVoiceoverPlayer } from "@/components/destinations/TripVoiceoverPlayer";
import { TripWeatherWidget } from "@/components/destinations/TripWeatherWidget";
import { CATEGORIES, REGIONS } from "@/data/trips";
import type {
  ComparableTripDTO,
  TripCustomSectionDTO,
  TripDTO,
  TripServiceIconKey,
} from "@/lib/types";
import {
  addCompareTripSlug,
  toggleSavedTripSlug,
  useCompareTripSlugs,
  useSavedTripSlugs,
} from "@/lib/trip-client-store";
import { downloadTripPdf } from "@/lib/trip-pdf";
import { formatPriceUsd, formatTripTariffLabel, nprToUsd } from "@/lib/booking";
import { trackViewTrip } from "@/lib/analytics";
import {
  matchTravelGuideForDayTitle,
  type TravelGuideSummaryDTO,
} from "@/lib/travel-guides";
import {
  formatPriceTierLabel,
  formatSeasonRange,
  resolveTripWeatherLocation,
} from "@/lib/weather-locations";
import {
  buildResolvedEssentialGuides,
  extractWhyChooseSection,
  formatTripHeadline,
  resolveGearList,
  type EssentialGuideTopicKey,
} from "@/lib/trip-seo-sections";

function ServiceGroupIcon({
  icon,
  className = "h-4.5 w-4.5",
}: {
  icon: TripServiceIconKey;
  className?: string;
}) {
  switch (icon) {
    case "accommodation":
      return <BedDouble className={className} />;
    case "meals":
      return <Utensils className={className} />;
    case "transport":
      return <Bus className={className} />;
    case "guide":
      return <Users className={className} />;
    case "equipment":
      return <Mountain className={className} />;
    case "permits":
      return <FileText className={className} />;
    case "support":
      return <ShieldCheck className={className} />;
    default:
      return <Info className={className} />;
  }
}

function SectionNavIcon({ id }: { id: string }) {
  const cls = "h-3.5 w-3.5 shrink-0";
  switch (id) {
    case "overview":
      return <BookOpen className={cls} strokeWidth={1.85} />;
    case "highlights":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.85}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cls}
          aria-hidden="true"
        >
          <path d="M12 10V3l5 2.5L12 8" />
          <path d="M3 20l6.5-10 3.5 5 2.5-3.5L21 20H3z" />
        </svg>
      );
    case "itinerary":
      return <CalendarRange className={cls} strokeWidth={1.85} />;
    case "includes":
      return <BadgeCheck className={cls} strokeWidth={1.85} />;
    case "excludes":
      return <Ban className={cls} strokeWidth={1.85} />;
    case "cost":
      return <Banknote className={cls} strokeWidth={1.85} />;
    case "map":
      return <MapPinned className={cls} strokeWidth={1.85} />;
    case "know-before-you-go":
      return <ShieldCheck className={cls} strokeWidth={1.85} />;
    case "packing-list":
      return <ShieldAlert className={cls} strokeWidth={1.85} />;
    case "reviews":
      return <Star className={cls} strokeWidth={1.85} />;
    case "faqs":
      return <HelpCircle className={cls} strokeWidth={1.85} />;
    default:
      return <Info className={cls} strokeWidth={1.85} />;
  }
}

function EssentialTopicIcon({
  topicKey,
  className = "h-4 w-4",
}: {
  topicKey: EssentialGuideTopicKey | "custom";
  className?: string;
}) {
  switch (topicKey) {
    case "difficulty":
      return <Gauge className={className} />;
    case "best-time":
      return <Sun className={className} />;
    case "accommodation":
      return <BedDouble className={className} />;
    case "food-meals":
      return <Utensils className={className} />;
    case "transportation":
      return <Bus className={className} />;
    case "permits":
      return <FileText className={className} />;
    case "altitude-sickness":
      return <AlertTriangle className={className} />;
    case "safety":
      return <ShieldCheck className={className} />;
    default:
      return <Info className={className} />;
  }
}

function CompareArrowsIcon({ className = "h-3.5 w-3.5 shrink-0" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 3l4 4-4 4" />
      <path d="M4 7h16" />
      <path d="M8 21l-4-4 4-4" />
      <path d="M20 17H4" />
    </svg>
  );
}

function PdfDocumentIcon({ className = "h-3.5 w-3.5 shrink-0" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M12 18v-6" />
      <path d="M9.5 15.5L12 18l2.5-2.5" />
    </svg>
  );
}

function formatSlugLabel(slug: string, kind: "region" | "category"): string {
  if (kind === "region") {
    const found = REGIONS.find((r) => r.id === slug);
    if (found) return found.label;
  } else {
    const found = CATEGORIES.find((c) => c.id === slug);
    if (found) return found.label;
  }
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatStageLabel(day: string, unit: string): string {
  const trimmed = day.trim();
  if (/^(day|stage)\b/i.test(trimmed)) return trimmed;
  return `${unit} ${trimmed}`;
}

function formatShortDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function departureStatusStyle(status: string): string {
  switch (status) {
    case "GUARANTEED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "LIMITED":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "SOLD_OUT":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "CANCELLED":
      return "bg-slate-100 text-[#57534e] border-slate-200";
    default:
      return "bg-sky-50 text-[#f7841e] border-sky-200";
  }
}

function splitHighlight(text: string): { title: string | null; body: string } {
  const colonIdx = text.indexOf(":");
  if (colonIdx > 0 && colonIdx <= 60) {
    const title = text.slice(0, colonIdx).trim();
    const body = text.slice(colonIdx + 1).trim();
    if (title && body) return { title, body };
  }
  return { title: null, body: text };
}

function renderInlineEmphasis(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#102019]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function renderTextBlockLines(lines: string[], key: number | string) {
  const allBullets =
    lines.length > 0 &&
    lines.every((l) => l.startsWith("- ") || l.startsWith("• "));

  if (allBullets) {
    return (
      <ul key={key} className="space-y-2 pl-1">
        {lines.map((line, lIdx) => (
          <li
            key={lIdx}
            className="flex items-start gap-2.5 text-[15px] leading-[1.7] text-[#57534e]"
          >
            <span className="mt-2.5 h-1.5 w-1.5 rounded-full bg-[#f7841e] shrink-0" />
            <span>{renderInlineEmphasis(line.replace(/^[-•]\s+/, ""))}</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <p
      key={key}
      className="text-[15.5px] leading-[1.82] text-[#57534e] whitespace-pre-line"
    >
      {renderInlineEmphasis(lines.join("\n"))}
    </p>
  );
}

function renderFormattedRichText(content: string) {
  const blocks = content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-3.5">
      {blocks.map((block, bIdx) => {
        const lines = block
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        if (lines.length === 0) return null;

        const first = lines[0];
        if (first.startsWith("## ") || first.startsWith("### ")) {
          const isH4 = first.startsWith("### ");
          const headingText = first.slice(isH4 ? 4 : 3).trim();
          const restLines = lines.slice(1);
          const headingEl = isH4 ? (
            <h4
              key={`${bIdx}-h`}
              className="font-heading text-base sm:text-lg font-semibold text-[#102019] pt-2 first:pt-0"
            >
              {renderInlineEmphasis(headingText)}
            </h4>
          ) : (
            <h3
              key={`${bIdx}-h`}
              className="font-heading text-lg sm:text-[21px] font-bold text-[#102019] border-l-2 border-[#f7841e] pl-3 pt-1 first:pt-0 tracking-tight"
            >
              {renderInlineEmphasis(headingText)}
            </h3>
          );

          if (restLines.length === 0) return headingEl;
          return (
            <div key={bIdx} className="space-y-2.5">
              {headingEl}
              {renderTextBlockLines(restLines, `${bIdx}-body`)}
            </div>
          );
        }

        return renderTextBlockLines(lines, bIdx);
      })}
    </div>
  );
}

function renderCustomSection(sec: TripCustomSectionDTO) {
  if (sec.style === "callout") {
    return (
      <div
        key={sec.id}
        className="rounded-[14px] border border-[#f7841e]/15 bg-[#f7841e]/[0.05] p-6 sm:p-7 space-y-3"
      >
        <div className="flex items-center gap-2.5">
          <Info className="h-5 w-5 text-[#f7841e] shrink-0" />
          <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#102019]">
            {sec.title}
          </h3>
        </div>
        {renderFormattedRichText(sec.content)}
      </div>
    );
  }

  if (sec.style === "note") {
    return (
      <div
        key={sec.id}
        className="rounded-[14px] border border-[#f7841e]/25 border-l-4 border-l-[#f7841e] bg-[#f7841e]/[0.05] p-6 sm:p-7 space-y-2.5"
      >
        <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#102019]">
          {sec.title}
        </h3>
        {renderFormattedRichText(sec.content)}
      </div>
    );
  }

  if (sec.style === "warning") {
    return (
      <div
        key={sec.id}
        className="rounded-[14px] border border-amber-200 bg-amber-50/75 p-6 sm:p-7 space-y-3"
      >
        <div className="flex items-center gap-2.5">
          <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0" />
          <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#102019]">
            {sec.title}
          </h3>
        </div>
        {renderFormattedRichText(sec.content)}
      </div>
    );
  }

  return (
    <div
      key={sec.id}
      className="rounded-[16px] border border-[#e7e3dc] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(28,25,23,0.04)] space-y-4"
    >
      <h3 className="font-heading text-2xl sm:text-[28px] font-bold text-[#102019] tracking-tight">
        {sec.title}
      </h3>
      {renderFormattedRichText(sec.content)}
    </div>
  );
}

export function TripDetailView({
  trip,
  related,
  comparableTrips = [],
  whatsappNumber,
  contactEmail,
  usdExchangeRate,
  travelGuides = [],
}: {
  trip: TripDTO;
  related: TripDTO[];
  comparableTrips?: ComparableTripDTO[];
  whatsappNumber?: string;
  contactEmail?: string;
  usdExchangeRate?: number;
  travelGuides?: TravelGuideSummaryDTO[];
}) {
  const [activePhotoIndex, setActivePhotoIndex] = useState<number>(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mapLightboxOpen, setMapLightboxOpen] = useState(false);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [activeDayImage, setActiveDayImage] = useState<{
    src: string;
    caption: string;
  } | null>(null);
  const [activeSection, setActiveSection] = useState<string>(
    trip.highlights.length > 0 ? "highlights" : "overview"
  );
  const [openDays, setOpenDays] = useState<Set<number>>(
    () => new Set(trip.itinerary.slice(0, 2).map((_, i) => i))
  );
  const resolvedEssentialGuides = useMemo(
    () => buildResolvedEssentialGuides(trip),
    [trip]
  );

  const [openGuideIds, setOpenGuideIds] = useState<Set<string>>(() => {
    const initialIds = buildResolvedEssentialGuides(trip)
      .slice(0, 2)
      .map((g) => g.id);
    return new Set(initialIds);
  });

  const savedSlugs = useSavedTripSlugs();
  const compareSlugs = useCompareTripSlugs();
  const isSaved = savedSlugs.includes(trip.slug);
  const isInCompare = compareSlugs.includes(trip.slug);

  const handleOpenCompare = () => {
    addCompareTripSlug(trip.slug);
    setCompareModalOpen(true);
  };

  const handleDownloadPdf = async () => {
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      await downloadTripPdf(trip);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  useEffect(() => {
    trackViewTrip({
      slug: trip.slug,
      name: trip.name,
      price: nprToUsd(trip.price, trip.priceUsd, usdExchangeRate),
      country: trip.country,
      region: trip.region,
    });
  }, [trip.slug, trip.name, trip.price, trip.priceUsd, usdExchangeRate, trip.country, trip.region]);

  const unit = trip.days === 1 ? "Stage" : "Day";

  const allPhotos = useMemo(
    () =>
      Array.from(
        new Set([trip.image, ...(trip.gallery ?? [])].filter(Boolean))
      ),
    [trip.image, trip.gallery]
  );

  const profile = useMemo(
    () =>
      trip.itinerary.map((d) => ({
        label: d.title,
        sub: formatStageLabel(d.day, unit),
        altitude: d.altitude,
      })),
    [trip.itinerary, unit]
  );

  const resolvedDayGuides = useMemo(() => {
    const map = new Map<number, { label: string; href: string }>();
    const autoAttachedSlugs = new Set<string>();

    trip.itinerary.forEach((d, idx) => {
      const explicitLabel = d.guideLabel?.trim();
      const explicitHref = d.guideUrl?.trim() || "";
      if (explicitLabel) {
        map.set(idx, { label: explicitLabel, href: explicitHref });
        return;
      }

      if (travelGuides.length > 0) {
        const matched = matchTravelGuideForDayTitle(d.title, travelGuides);
        if (matched && !autoAttachedSlugs.has(matched.slug)) {
          autoAttachedSlugs.add(matched.slug);
          map.set(idx, {
            label: matched.title,
            href: `/guides/${matched.slug}`,
          });
        }
      }
    });

    return map;
  }, [trip.itinerary, travelGuides]);

  const avgRating = useMemo(() => {
    if (trip.reviews.length === 0) return null;
    const sum = trip.reviews.reduce((acc, r) => acc + r.rating, 0);
    return sum / trip.reviews.length;
  }, [trip.reviews]);

  const { whyChooseSection, remainingOverviewSections } = useMemo(
    () => extractWhyChooseSection(trip),
    [trip]
  );

  const overviewCustomSections = useMemo(
    () => [whyChooseSection, ...remainingOverviewSections],
    [whyChooseSection, remainingOverviewSections]
  );

  const itineraryCustomSections = useMemo(
    () =>
      (trip.customSections ?? []).filter((s) => s.placement === "itinerary"),
    [trip.customSections]
  );

  const bottomCustomSections = useMemo(
    () => (trip.customSections ?? []).filter((s) => s.placement === "bottom"),
    [trip.customSections]
  );

  const resolvedGearList = useMemo(() => resolveGearList(trip), [trip]);

  const knowBeforeYouGoSections = useMemo<TripCustomSectionDTO[]>(
    () =>
      resolvedEssentialGuides.map((g) => ({
        id: g.id,
        title: g.title,
        content: g.content,
        style: "article",
        placement: "know_before_you_go",
      })),
    [resolvedEssentialGuides]
  );

  const allGuidesOpen =
    resolvedEssentialGuides.length > 0 &&
    resolvedEssentialGuides.every((s) => openGuideIds.has(s.id));

  const toggleGuide = (id: string) => {
    setOpenGuideIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllGuides = () => {
    if (allGuidesOpen) {
      setOpenGuideIds(new Set());
    } else {
      setOpenGuideIds(new Set(resolvedEssentialGuides.map((s) => s.id)));
    }
  };

  const sections = useMemo(() => {
    const list: { id: string; label: string }[] = [];
    if (trip.highlights.length > 0) {
      list.push({ id: "highlights", label: "Highlights" });
    }
    list.push({ id: "overview", label: "Overview" });
    if (trip.itinerary.length > 0) {
      list.push({ id: "itinerary", label: "Itinerary" });
    }
    if (Boolean(trip.mapImage) || profile.length > 1) {
      list.push({ id: "map", label: "Route Map" });
    }
    list.push({ id: "cost", label: "Cost" });
    if (trip.includeGroups.length > 0 || trip.includes.length > 0) {
      list.push({ id: "includes", label: "Includes" });
    }
    if (trip.excludeGroups.length > 0 || trip.excludes.length > 0) {
      list.push({ id: "excludes", label: "Excludes" });
    }
    if (resolvedEssentialGuides.length > 0) {
      list.push({ id: "know-before-you-go", label: "Trekking Guide" });
    }
    if (resolvedGearList.length > 0 || bottomCustomSections.length > 0) {
      list.push({ id: "packing-list", label: "Packing" });
    }
    if (trip.faqs.length > 0) {
      list.push({ id: "faqs", label: "FAQs" });
    }
    list.push({ id: "reviews", label: "Reviews" });
    return list;
  }, [
    trip.highlights.length,
    trip.itinerary.length,
    trip.includeGroups.length,
    trip.includes.length,
    trip.excludeGroups.length,
    trip.excludes.length,
    trip.mapImage,
    profile.length,
    resolvedEssentialGuides.length,
    resolvedGearList.length,
    bottomCustomSections.length,
    trip.faqs.length,
  ]);

  useEffect(() => {
    if (typeof window === "undefined" || sections.length === 0) return;

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: "-144px 0px -55% 0px",
        threshold: 0.05,
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [sections]);

  useEffect(() => {
    if (lightboxIndex === null && !mapLightboxOpen && !activeDayImage) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
        setMapLightboxOpen(false);
        setActiveDayImage(null);
        return;
      }
      if (lightboxIndex !== null && allPhotos.length > 1) {
        if (e.key === "ArrowLeft") {
          setLightboxIndex(
            (lightboxIndex - 1 + allPhotos.length) % allPhotos.length
          );
        } else if (e.key === "ArrowRight") {
          setLightboxIndex((lightboxIndex + 1) % allPhotos.length);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, mapLightboxOpen, activeDayImage, allPhotos.length]);

  const primaryCategorySlug = trip.categories[0] ?? "trekking";
  const safeActivePhotoIndex =
    allPhotos.length > 0 ? Math.min(activePhotoIndex, allPhotos.length - 1) : 0;
  const activePhoto =
    allPhotos[safeActivePhotoIndex] ||
    trip.image?.trim() ||
    "/images/trips/everest.jpg";

  const countryLabel =
    trip.country.charAt(0).toUpperCase() + trip.country.slice(1);
  const activityLabel = formatSlugLabel(primaryCategorySlug, "category");
  const accommodationSummary =
    trip.accommodationSummary?.trim() ||
    trip.itinerary.find((d) => d.accommodation?.trim())?.accommodation?.trim() ||
    "Hotel & Mountain Lodges";
  const mealsSummary =
    trip.mealsSummary?.trim() ||
    (trip.days > 1 ? "Breakfast, Lunch & Dinner" : "Meals as per itinerary");
  const transportSummary =
    trip.transportSummary?.trim() || "Private Vehicle & Transfers";
  const startEndSummary =
    trip.start.trim().toLowerCase() === trip.end.trim().toLowerCase()
      ? trip.start
      : `${trip.start} – ${trip.end}`;
  const seasonsSummary = formatSeasonRange(trip.seasonMonths);

  const tripFacts = [
    { icon: Globe, label: "Destination", value: countryLabel },
    {
      icon: Clock,
      label: "Duration",
      value: `${trip.days} ${trip.days === 1 ? "day" : "days"}`,
    },
    { icon: Gauge, label: "Difficulty", value: trip.difficulty },
    { icon: Footprints, label: "Activity", value: activityLabel },
    {
      icon: Mountain,
      label: "Max Altitude",
      value: `${trip.maxAltitude.toLocaleString("en-US")} m`,
    },
    { icon: Users, label: "Group Size", value: `Up to ${trip.groupMax}` },
    { icon: MapPin, label: "Start & End Point", value: startEndSummary },
    { icon: Sun, label: "Best Seasons", value: seasonsSummary },
  ];

  const logisticsFacts = [
    { icon: BedDouble, label: "Accommodation", value: accommodationSummary },
    { icon: Utensils, label: "Meals", value: mealsSummary },
    { icon: Bus, label: "Transport", value: transportSummary },
  ];

  const weatherLoc = useMemo(() => resolveTripWeatherLocation(trip), [trip]);

  const allDaysExpanded =
    trip.itinerary.length > 0 && openDays.size >= trip.itinerary.length;

  const toggleDayOpen = (idx: number) => {
    setOpenDays((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  const toggleAllDays = () => {
    if (allDaysExpanded) {
      setOpenDays(new Set());
    } else {
      setOpenDays(new Set(trip.itinerary.map((_, i) => i)));
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#102019] font-sans">
      {/* 1. FULL-WIDTH ATMOSPHERIC DARK PHOTO HERO */}
      <section
        id="gallery-top"
        className="sticky top-0 z-0 w-full min-h-[360px] sm:min-h-[400px] lg:min-h-[430px] bg-[#091e15] flex flex-col justify-between overflow-hidden pt-20 sm:pt-24 pb-6 sm:pb-8"
      >
        {/* Full-bleed hero photograph + atmospheric dark overlay */}
        <SafeImage
          key={activePhoto}
          src={activePhoto}
          alt={`${trip.name} photo ${safeActivePhotoIndex + 1}`}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#091e15]/70 via-[#091e15]/55 to-[#091e15]/85"
        />

        {/* Top bar inside hero: Breadcrumb + Translucent Utility Actions */}
        <div className="relative z-10 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="text-xs sm:text-[13px] font-medium flex flex-wrap items-center gap-2 text-white/75"
          >
            <Link href="/" className="hover:text-[#f7841e] transition-colors">
              Home
            </Link>
            <span className="text-white/40">/</span>
            <Link
              href="/destinations"
              className="hover:text-[#f7841e] transition-colors"
            >
              Destinations
            </Link>
            <span className="text-white/40">/</span>
            <Link
              href={`/destinations/country/${encodeURIComponent(trip.country)}`}
              className="hover:text-[#f7841e] transition-colors"
            >
              {countryLabel}
            </Link>
            <span className="text-white/40">/</span>
            {trip.region ? (
              <Link
                href={`/destinations/region/${encodeURIComponent(trip.region)}`}
                className="text-[#f7841e] font-semibold hover:underline"
              >
                {formatSlugLabel(trip.region, "region")}
              </Link>
            ) : (
              <Link
                href={`/destinations/category/${encodeURIComponent(
                  primaryCategorySlug
                )}`}
                className="text-[#f7841e] font-semibold hover:underline"
              >
                {activityLabel}
              </Link>
            )}
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleSavedTripSlug(trip.slug)}
              title={isSaved ? "Remove from saved" : "Save expedition"}
              aria-label={
                isSaved
                  ? "Remove trip from saved wishlist"
                  : "Save trip to wishlist"
              }
              aria-pressed={isSaved}
              className={`inline-flex items-center gap-1.5 rounded-[8px] border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition-colors cursor-pointer ${
                isSaved
                  ? "border-[#f7841e] bg-[#f7841e] text-white"
                  : "border-white/20 bg-white/10 text-white hover:border-[#f7841e] hover:bg-[#f7841e]"
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 shrink-0 ${
                  isSaved ? "fill-white text-white" : ""
                }`}
              />
              <span>{isSaved ? "Saved" : "Save"}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenCompare}
              title="Compare expeditions"
              aria-label="Compare this expedition with other trips"
              className={`inline-flex items-center gap-1.5 rounded-[8px] border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition-colors cursor-pointer ${
                isInCompare
                  ? "border-[#f7841e] bg-[#f7841e] text-white"
                  : "border-white/20 bg-white/10 text-white hover:border-[#f7841e] hover:bg-[#f7841e]"
              }`}
            >
              <CompareArrowsIcon className="h-3.5 w-3.5 shrink-0" />
              <span>Compare</span>
              {compareSlugs.length > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#102019] px-1 text-[10px] font-bold text-white tabular-nums">
                  {compareSlugs.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              title="Download itinerary PDF"
              aria-label="Download itinerary PDF"
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-white/20 bg-white/10 backdrop-blur-md px-3 py-1.5 text-xs font-semibold text-white hover:border-[#f7841e] hover:bg-[#f7841e] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isGeneratingPdf ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
              ) : (
                <PdfDocumentIcon className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{isGeneratingPdf ? "PDF..." : "PDF"}</span>
            </button>

            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-white/20 bg-white/10 backdrop-blur-md px-3 py-1.5 text-xs font-semibold text-white hover:border-[#f7841e] hover:bg-[#f7841e] transition-colors cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5 shrink-0" />
              <span>All Photos ({allPhotos.length})</span>
            </button>
          </div>
        </div>

        {/* Left/Right Slider Arrows (Desktop) */}
        {allPhotos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setActivePhotoIndex(
                  (safeActivePhotoIndex - 1 + allPhotos.length) %
                    allPhotos.length
                )
              }
              aria-label="Previous hero photo"
              className="hidden sm:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#091e15]/55 backdrop-blur-md text-white hover:bg-[#f7841e] hover:border-[#f7841e] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() =>
                setActivePhotoIndex((safeActivePhotoIndex + 1) % allPhotos.length)
              }
              aria-label="Next hero photo"
              className="hidden sm:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#091e15]/55 backdrop-blur-md text-white hover:bg-[#f7841e] hover:border-[#f7841e] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Centered Hero Content */}
        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 text-center my-auto py-4 sm:py-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/80">
            {activityLabel}
            {trip.badge ? ` · ${trip.badge}` : ""}
          </p>

          <h1 className="font-heading text-3xl sm:text-4xl lg:text-[46px] font-bold uppercase tracking-tight text-white leading-[1.06]">
            {formatTripHeadline(trip.name, trip.days)}
          </h1>

          <p className="text-sm sm:text-base text-white/85 font-medium max-w-2xl mx-auto">
            {trip.area}
            {trip.tagline ? ` — ${trip.tagline}` : ""}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-white/15 backdrop-blur-md border border-white/15 px-3 py-1.5 text-xs sm:text-[13px] font-medium text-white tabular-nums">
              <Banknote className="h-3.5 w-3.5 text-[#f7841e] shrink-0" />
              <span>
                {formatTripTariffLabel(trip, {
                  prefix: "From ",
                  exchangeRate: usdExchangeRate,
                })}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-white/15 backdrop-blur-md border border-white/15 px-3 py-1.5 text-xs sm:text-[13px] font-medium text-white tabular-nums">
              <Calendar className="h-3.5 w-3.5 text-[#f7841e] shrink-0" />
              <span>
                {trip.days} {trip.days === 1 ? "day" : "days"}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-white/15 backdrop-blur-md border border-white/15 px-3 py-1.5 text-xs sm:text-[13px] font-medium text-white">
              <Gauge className="h-3.5 w-3.5 text-[#f7841e] shrink-0" />
              <span>{trip.difficulty}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-white/15 backdrop-blur-md border border-white/15 px-3 py-1.5 text-xs sm:text-[13px] font-medium text-white tabular-nums">
              <Mountain className="h-3.5 w-3.5 text-[#f7841e] shrink-0" />
              <span>
                {trip.maxAltitude > 0
                  ? `${trip.maxAltitude.toLocaleString("en-US")} m`
                  : trip.area}
              </span>
            </span>
          </div>

          <div className="pt-2">
            <a
              href="#booking"
              className="inline-flex items-center justify-center rounded-[8px] bg-[#f7841e] hover:bg-[#de7110] px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-black/20 transition-colors"
            >
              Book This {trip.days === 1 ? "Trip" : "Trek"}
            </a>
          </div>
        </div>

        {/* Bottom Compact Photo Controls */}
        <div className="relative z-10 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#091e15]/65 backdrop-blur-md border border-white/15 px-3 py-1 text-xs font-medium text-white/90 tabular-nums">
            <Camera className="h-3.5 w-3.5 text-[#f7841e]" />
            <span>
              {safeActivePhotoIndex + 1} / {Math.max(1, allPhotos.length)}
            </span>
          </span>

          <button
            type="button"
            onClick={() => setLightboxIndex(safeActivePhotoIndex)}
            className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#091e15]/65 hover:bg-[#f7841e] backdrop-blur-md border border-white/15 hover:border-[#f7841e] px-3 py-1 text-xs font-medium text-white transition-colors cursor-pointer"
          >
            <Images className="h-3.5 w-3.5" />
            <span>Full Gallery</span>
          </button>
        </div>
      </section>

      {/* GALLERY LIGHTBOX MODAL */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-xl"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            aria-label="Close gallery"
            onClick={() => setLightboxIndex(null)}
            className="absolute right-5 top-5 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#f7841e] hover:border-[#f7841e] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {allPhotos.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(
                    (lightboxIndex - 1 + allPhotos.length) % allPhotos.length
                  );
                }}
                className="absolute left-4 sm:left-8 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#f7841e] hover:border-[#f7841e] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % allPhotos.length);
                }}
                className="absolute right-4 sm:right-8 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#f7841e] hover:border-[#f7841e] transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            className="max-w-5xl w-full flex flex-col items-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={allPhotos[lightboxIndex]}
              alt={`${trip.name} — photo ${lightboxIndex + 1}`}
              className="max-h-[72vh] w-auto max-w-full rounded-[16px] border border-white/15 object-contain shadow-2xl"
            />

            <div className="flex items-center justify-between w-full max-w-lg px-2 text-xs text-white/80">
              <span className="truncate font-medium">{trip.name}</span>
              <span className="text-[#f7841e] font-semibold shrink-0 tabular-nums">
                Photo {lightboxIndex + 1} of {allPhotos.length}
              </span>
            </div>

            {allPhotos.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto max-w-full py-1 px-2">
                {allPhotos.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-[8px] border-2 transition-all cursor-pointer ${
                      idx === lightboxIndex
                        ? "border-[#f7841e] scale-105"
                        : "border-white/15 opacity-55 hover:opacity-100"
                    }`}
                  >
                    <SafeImage
                      src={src}
                      alt={`Thumbnail ${idx + 1}`}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ROUTE MAP LIGHTBOX MODAL */}
      {mapLightboxOpen && trip.mapImage && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-xl"
          onClick={() => setMapLightboxOpen(false)}
        >
          <button
            type="button"
            aria-label="Close map"
            onClick={() => setMapLightboxOpen(false)}
            className="absolute right-5 top-5 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#f7841e] hover:border-[#f7841e] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            className="max-w-6xl w-full flex flex-col items-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={trip.mapImage}
              alt={`${trip.name} route map`}
              className="max-h-[82vh] w-auto max-w-full rounded-[16px] border border-white/15 bg-white object-contain shadow-2xl"
            />
            <p className="text-xs font-medium text-white/80">
              {trip.name} — Trail &amp; Altitude Map
            </p>
          </div>
        </div>
      )}

      {/* DAY PHOTO LIGHTBOX MODAL */}
      {activeDayImage && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-xl"
          onClick={() => setActiveDayImage(null)}
        >
          <button
            type="button"
            aria-label="Close day photo"
            onClick={() => setActiveDayImage(null)}
            className="absolute right-5 top-5 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#f7841e] hover:border-[#f7841e] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            className="max-w-5xl w-full flex flex-col items-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeDayImage.src}
              alt={activeDayImage.caption}
              className="max-h-[82vh] w-auto max-w-full rounded-[16px] border border-white/15 bg-white object-contain shadow-2xl"
            />
            <p className="text-xs sm:text-sm font-medium text-white/85 text-center">
              {activeDayImage.caption}
            </p>
          </div>
        </div>
      )}

      <div className="relative z-20 bg-[#fcfbf9] shadow-[0_-8px_30px_rgba(9,30,21,0.18)]">
      {/* 2. STICKY SECTION SUB-NAVIGATION WITH RATING + CTA */}
      <div id="trip-subnav-sentinel" aria-hidden="true" className="h-0 w-full" />
      <div className="sticky top-[72px] lg:top-[78px] z-40 border-b border-[#e7e3dc] bg-white/98 backdrop-blur-sm shadow-[0_2px_10px_rgba(16,32,25,0.04)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar">
            {sections.map((s) => {
              const isActive = activeSection === s.id;
              return (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  onClick={() => setActiveSection(s.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 py-3.5 text-xs sm:text-[13px] font-semibold transition-colors ${
                    isActive
                      ? "border-[#f7841e] text-[#102019]"
                      : "border-transparent text-[#57534e] hover:text-[#102019]"
                  }`}
                >
                  <SectionNavIcon id={s.id} />
                  <span>{s.label}</span>
                </a>
              );
            })}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {avgRating !== null && (
              <a
                href="#reviews"
                aria-label={`Rated ${avgRating.toFixed(1)} out of 5`}
                className="hidden md:inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
              >
                <span className="flex items-center gap-0.5 text-[#f7841e]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < Math.round(avgRating)
                          ? "fill-[#f7841e] text-[#f7841e]"
                          : "text-[#d6d0c4]"
                      }`}
                    />
                  ))}
                </span>
                <span className="rounded-[4px] bg-[#102019] px-2 py-0.5 text-xs font-bold text-white tabular-nums">
                  {avgRating.toFixed(1)}
                </span>
              </a>
            )}

            <a
              href="#booking"
              className="shrink-0 whitespace-nowrap rounded-[6px] bg-[#102019] hover:bg-[#f7841e] px-4 sm:px-5 py-2 text-xs sm:text-[13px] font-semibold text-white transition-colors"
            >
              Book a Seat
            </a>
          </div>
        </div>
      </div>

      {/* 3. MAIN CONTENT GRID ON CLEAN WARM CANVAS (overflow-x-clip keeps sticky sidebar working) */}
      <div className="relative overflow-x-clip bg-[#fcfbf9]">
        <div className="relative z-10 mx-auto grid grid-cols-1 max-w-7xl gap-8 lg:gap-10 px-4 sm:px-6 py-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-8">
        <div className="min-w-0 space-y-6 sm:space-y-8">
          {/* SECTION 1: TRIP FACTS 3-COLUMN GRID + LIVE MOUNTAIN WEATHER */}
          <section aria-label="Trip facts and mountain weather" className="space-y-5">
            <dl className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-4 gap-3">
              {tripFacts.map((fact) => (
                <div
                  key={fact.label}
                  className="flex items-start gap-3 rounded-[8px] border border-[#e7e3dc] bg-white px-4 py-3.5 min-w-0"
                >
                  <fact.icon className="h-5 w-5 shrink-0 text-[#f7841e] stroke-[1.6] mt-0.5" />
                  <div className="min-w-0">
                    <dt className="text-[13px] font-bold text-[#102019] leading-snug">
                      {fact.label}
                    </dt>
                    <dd className="mt-0.5 text-[13px] text-[#57534e] leading-snug break-words tabular-nums">
                      {fact.value}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>

            <dl className="space-y-3">
              {logisticsFacts.map((item) => (
                <div
                  key={item.label}
                  className="flex items-start gap-3 rounded-[8px] border border-[#e7e3dc] bg-white px-4 py-3.5 min-w-0"
                >
                  <item.icon className="h-5 w-5 shrink-0 text-[#f7841e] stroke-[1.6] mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <dt className="text-[13px] font-bold text-[#102019] leading-snug">
                      {item.label}
                    </dt>
                    <dd className="mt-0.5 text-[13px] text-[#57534e] leading-snug break-words">
                      {item.value}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>

            <div className="rounded-[12px] border border-[#e7e3dc] bg-white p-5">
              <TripWeatherWidget
                locationLabel={weatherLoc.label}
                maxAltitude={trip.maxAltitude}
                lat={weatherLoc.lat}
                lon={weatherLoc.lon}
                query={weatherLoc.query}
                country={weatherLoc.country}
              />
            </div>
          </section>

          {/* SECTION 2: MAJOR HIGHLIGHTS (CLEAN EDITORIAL LIST) */}
          {trip.highlights.length > 0 && (
            <section id="highlights" className="scroll-mt-[136px] lg:scroll-mt-[144px]">
              <div className="rounded-[12px] border border-[#e7e3dc] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
                <h2 className="font-heading text-xl sm:text-[24px] uppercase tracking-wide text-[#102019] font-bold">
                  Major Highlights
                </h2>

                <ul className="mt-6 space-y-6">
                  {trip.highlights.map((h, i) => {
                    const parts = splitHighlight(h);
                    return (
                      <li key={`${h}-${i}`} className="min-w-0">
                        {parts.title ? (
                          <>
                            <h3 className="text-[15px] sm:text-base font-bold text-[#102019] leading-snug">
                              {parts.title}
                            </h3>
                            <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#57534e]">
                              {parts.body}
                            </p>
                          </>
                        ) : (
                          <p className="text-[14.5px] leading-relaxed text-[#57534e]">
                            {parts.body}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          )}

          {/* SECTION 3: TRIP OVERVIEW */}
          <section id="overview" className="scroll-mt-[136px] lg:scroll-mt-[144px]">
            <div className="rounded-[12px] border border-[#e7e3dc] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(28,25,23,0.04)] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-heading text-xl sm:text-[24px] uppercase tracking-wide text-[#102019] font-bold">
                  Trip Overview
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#faf9f6] border border-[#e7e3dc] px-3 py-1 text-xs font-medium text-[#57534e]">
                  <MapPin className="h-3.5 w-3.5 text-[#f7841e]" />
                  <span>{trip.area}</span>
                </span>
              </div>

              {/* Quick Scannable Specs Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 rounded-[10px] border border-[#efece6] bg-[#faf8f4] p-3.5 text-xs">
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#6b665f]">
                    Duration
                  </span>
                  <span className="font-semibold text-[#102019]">
                    {trip.days} {trip.days === 1 ? "Day" : "Days"}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#6b665f]">
                    Max Altitude
                  </span>
                  <span className="font-semibold text-[#102019]">
                    {trip.maxAltitude > 0
                      ? `${trip.maxAltitude.toLocaleString("en-US")} m`
                      : "Lowland"}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#6b665f]">
                    Difficulty
                  </span>
                  <span className="font-semibold text-[#102019]">
                    {trip.difficulty}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#6b665f]">
                    Route
                  </span>
                  <span className="font-semibold text-[#102019]">
                    {trip.start} → {trip.end}
                  </span>
                </div>
              </div>

              <TripVoiceoverPlayer
                tripSlug={trip.slug}
                overview={trip.overview}
                overviewCustomSections={overviewCustomSections}
                highlights={trip.highlights}
                itineraryIntro={trip.itineraryIntro}
                itinerary={trip.itinerary}
                includes={trip.includes}
                includeGroups={trip.includeGroups}
                excludes={trip.excludes}
                excludeGroups={trip.excludeGroups}
                knowBeforeYouGoSections={knowBeforeYouGoSections}
                gearList={trip.gearList}
                bottomCustomSections={bottomCustomSections}
                faqs={trip.faqs}
              />

              <div className="pt-1">
                {renderFormattedRichText(trip.overview)}
              </div>
            </div>
          </section>

          {/* WHY CHOOSE, LANDSCAPE & CULTURE, & ORGANIZED OVERVIEW CARDS */}
          {(() => {
            const isLandscapeOrCulture = (s: TripCustomSectionDTO) =>
              /\b(landscape|culture|cultural|scenery|people|heritage)\b/i.test(
                s.title
              );

            const landscapeCultureSections = overviewCustomSections.filter(
              isLandscapeOrCulture
            );
            const nonLandscapeSections = overviewCustomSections.filter(
              (s) => !isLandscapeOrCulture(s)
            );
            const compactCallouts = nonLandscapeSections.filter(
              (s) => s.style === "callout" || s.style === "note"
            );
            const articleSections = nonLandscapeSections.filter(
              (s) => s.style !== "callout" && s.style !== "note"
            );

            return (
              <div
                id="why-choose"
                className="scroll-mt-[136px] lg:scroll-mt-[144px] space-y-6"
              >
                {/* Landscape & Culture Grouped Block */}
                {landscapeCultureSections.length > 0 && (
                  <div className="rounded-[16px] border border-[#e7e3dc] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(28,25,23,0.04)] space-y-5">
                    <div className="flex items-center gap-2.5 border-b border-[#efece6] pb-3.5">
                      <span className="grid h-9 w-9 place-items-center rounded-[8px] bg-[#fdf4ec] text-[#f7841e] shrink-0">
                        <Compass className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#f7841e]">
                          Trail Experience
                        </p>
                        <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#102019] tracking-tight">
                          {landscapeCultureSections.length === 1
                            ? landscapeCultureSections[0]!.title
                            : "Landscape & Culture"}
                        </h3>
                      </div>
                    </div>

                    {landscapeCultureSections.length === 1 ? (
                      renderFormattedRichText(
                        landscapeCultureSections[0]!.content
                      )
                    ) : (
                      <div className="grid gap-5 md:grid-cols-2">
                        {landscapeCultureSections.map((sec) => (
                          <div
                            key={sec.id}
                            className="rounded-[12px] border border-[#efece6] bg-[#faf8f4] p-5 space-y-2.5"
                          >
                            <h4 className="font-heading text-lg font-bold text-[#102019]">
                              {sec.title}
                            </h4>
                            {renderFormattedRichText(sec.content)}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Side-by-side Callouts / Add-ons / How to Customize */}
                {compactCallouts.length > 0 && (
                  <div
                    className={
                      compactCallouts.length > 1
                        ? "grid gap-5 md:grid-cols-2 items-stretch"
                        : "space-y-5"
                    }
                  >
                    {compactCallouts.map(renderCustomSection)}
                  </div>
                )}

                {/* Remaining Overview Article Sections */}
                {articleSections.map(renderCustomSection)}
              </div>
            );
          })()}

          {/* SECTION 4: UNIFIED ITINERARY ACCORDION + ADMIN CUSTOM SECTIONS */}
          {trip.itinerary.length > 0 && (
            <section id="itinerary" className="scroll-mt-[136px] lg:scroll-mt-[144px] space-y-6">
              <div className="rounded-[12px] border border-[#e7e3dc] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efece6] pb-4">
                  <div className="flex items-baseline gap-3">
                    <h2 className="font-heading text-xl sm:text-[24px] uppercase tracking-wide text-[#102019] font-bold">
                      Itinerary
                    </h2>
                    <span className="text-xs font-medium text-[#6b665f] tabular-nums">
                      {trip.itinerary.length}{" "}
                      {trip.itinerary.length === 1 ? "Stage" : "Days"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={toggleAllDays}
                    className="rounded-[8px] border border-[#e3ddd3] bg-[#faf8f4] hover:border-[#f7841e] hover:text-[#f7841e] px-3.5 py-1.5 text-xs font-semibold text-[#102019] transition-colors cursor-pointer"
                  >
                    {allDaysExpanded ? "Collapse All" : "Expand All"}
                  </button>
                </div>

                {trip.itineraryIntro && (
                  <div className="mt-5 rounded-[10px] border border-[#ece6db] bg-[#faf8f4] p-4 sm:p-5">
                    {renderFormattedRichText(trip.itineraryIntro)}
                  </div>
                )}

                <div className="divide-y divide-[#efece6] mt-2">
                  {trip.itinerary.map((d, idx) => {
                    const isOpen = openDays.has(idx);
                    const isPeak =
                      d.altitude === trip.maxAltitude && d.altitude > 0;
                    const prevAlt =
                      idx > 0 ? trip.itinerary[idx - 1]!.altitude : d.altitude;
                    const delta = d.altitude - prevAlt;
                    const deltaLabel =
                      idx > 0 && delta !== 0
                        ? ` (${delta > 0 ? `+${delta}` : delta}m)`
                        : "";
                    const stageLabel = formatStageLabel(d.day, unit);

                    const daySpecs: Array<{
                      icon: typeof Mountain;
                      label: string;
                      value: string;
                    }> = [
                      {
                        icon: Clock,
                        label: "Duration",
                        value: d.durationHrs?.trim() || "—",
                      },
                      {
                        icon: Mountain,
                        label: "Max Altitude",
                        value:
                          d.altitude > 0
                            ? `${d.altitude.toLocaleString("en-US")} m${deltaLabel}`
                            : "—",
                      },
                      {
                        icon: BedDouble,
                        label: "Accommodation",
                        value: d.accommodation?.trim() || "—",
                      },
                      {
                        icon: Utensils,
                        label: "Meals",
                        value: d.meals?.trim() || "—",
                      },
                    ];
                    if (d.transport?.trim()) {
                      daySpecs.push({
                        icon: Bus,
                        label: "Transport",
                        value: d.transport.trim(),
                      });
                    }
                    if (d.distanceKm !== null && d.distanceKm !== undefined) {
                      daySpecs.push({
                        icon: Footprints,
                        label: "Distance",
                        value: `${d.distanceKm} km`,
                      });
                    }

                    const resolvedGuide = resolvedDayGuides.get(idx);
                    const guideLabelText = resolvedGuide?.label;
                    const guideHref = resolvedGuide?.href || "";
                    const isExternalGuide = Boolean(
                      guideHref && /^https?:\/\//i.test(guideHref)
                    );

                    return (
                      <div key={`itinerary-${d.day}-${idx}`}>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => toggleDayOpen(idx)}
                          className="w-full py-4 sm:py-5 flex items-center justify-between gap-4 text-left group cursor-pointer"
                        >
                          <div className="flex items-baseline sm:items-center gap-3 sm:gap-4 min-w-0">
                            <span className="text-[13px] font-bold text-[#f7841e] shrink-0 tabular-nums">
                              {stageLabel}
                            </span>
                            <h3 className="text-[15px] sm:text-[16px] font-semibold text-[#102019] leading-snug group-hover:text-[#f7841e] transition-colors">
                              {d.title}
                            </h3>
                            {isPeak && (
                              <span className="hidden sm:inline-flex items-center rounded-[6px] bg-[#fdf4ec] border border-[#f7841e]/25 px-2 py-0.5 text-[11px] font-medium text-[#de7110] shrink-0">
                                High Point
                              </span>
                            )}
                          </div>

                          <ChevronDown
                            className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                              isOpen
                                ? "rotate-180 text-[#f7841e]"
                                : "text-[#6b665f] group-hover:text-[#102019]"
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="pb-6 pt-1 space-y-5">
                            {d.note ? (
                              renderFormattedRichText(d.note)
                            ) : (
                              <p className="text-sm leading-relaxed text-[#57534e]">
                                Guided stage following our acclimatization
                                schedule along {trip.area}.
                              </p>
                            )}

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                              {daySpecs.map((spec) => (
                                <div
                                  key={spec.label}
                                  className="flex items-center gap-3 min-w-0"
                                >
                                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[8px] bg-[#fdf4ec] text-[#f7841e]">
                                    <spec.icon className="h-4 w-4 stroke-[1.75]" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-[11px] font-medium text-[#6b665f] leading-tight">
                                      {spec.label}
                                    </p>
                                    <p className="text-[13px] font-semibold text-[#102019] leading-snug tabular-nums mt-0.5 break-words">
                                      {spec.value}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>

                            {guideLabelText &&
                              (guideHref ? (
                                isExternalGuide ? (
                                  <a
                                    href={guideHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 rounded-full border border-[#f7841e]/25 bg-[#fdf4ec] px-4 py-1.5 text-xs sm:text-[13px] font-medium text-[#de7110] hover:bg-[#f7841e]/15 transition-colors"
                                  >
                                    <Info className="h-3.5 w-3.5 shrink-0" />
                                    <span>{guideLabelText}</span>
                                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                                  </a>
                                ) : (
                                  <Link
                                    href={guideHref}
                                    className="inline-flex items-center gap-2 rounded-full border border-[#f7841e]/25 bg-[#fdf4ec] px-4 py-1.5 text-xs sm:text-[13px] font-medium text-[#de7110] hover:bg-[#f7841e]/15 transition-colors"
                                  >
                                    <Info className="h-3.5 w-3.5 shrink-0" />
                                    <span>{guideLabelText}</span>
                                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                                  </Link>
                                )
                              ) : (
                                <div className="inline-flex items-center gap-2 rounded-full border border-[#f7841e]/25 bg-[#fdf4ec] px-4 py-1.5 text-xs sm:text-[13px] font-medium text-[#de7110]">
                                  <Info className="h-3.5 w-3.5 shrink-0" />
                                  <span>{guideLabelText}</span>
                                </div>
                              ))}

                            {d.image && (
                              <button
                                type="button"
                                onClick={() =>
                                  setActiveDayImage({
                                    src: d.image!,
                                    caption: `${stageLabel} — ${d.title}`,
                                  })
                                }
                                className="block rounded-[12px] overflow-hidden border border-[#e7e3dc] max-w-[340px] w-full aspect-[16/10] relative group cursor-pointer focus:outline-none"
                              >
                                <SafeImage
                                  src={d.image}
                                  alt={`${stageLabel} — ${d.title}`}
                                  fill
                                  sizes="340px"
                                  className="object-cover"
                                />
                                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white">
                                  <Expand className="h-3 w-3" />
                                  <span>View</span>
                                </span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {itineraryCustomSections.map(renderCustomSection)}
            </section>
          )}

          {/* SECTION 5: ROUTE MAP, VIDEO & ELEVATION PROFILE */}
          {(Boolean(trip.mapImage) || profile.length > 1) && (
            <section id="map" className="scroll-mt-[136px] lg:scroll-mt-[144px]">
              <div className="rounded-[16px] border border-[#e7e3dc] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(28,25,23,0.04)] space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#efece6] pb-4">
                  <h2 className="font-heading text-2xl sm:text-[28px] text-[#102019] font-semibold tracking-tight">
                    Route Map &amp; Elevation Profile
                  </h2>

                  <div className="flex flex-wrap items-center gap-2">
                    {trip.videoUrl && (
                      <a
                        href={trip.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#e7e3dc] bg-[#faf9f6] px-3.5 py-1.5 text-xs font-semibold text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e] transition-colors"
                      >
                        <PlayCircle className="h-4 w-4 text-[#f7841e]" />
                        <span>Watch Route Video</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <div className="rounded-full bg-[#faf9f6] border border-[#e7e3dc] px-3.5 py-1.5 text-xs font-medium text-[#57534e] tabular-nums">
                      Max Elevation:{" "}
                      <span className="font-semibold text-[#f7841e]">
                        {trip.maxAltitude.toLocaleString("en-US")} m
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                {trip.mapImage && (
                  <div className="relative group overflow-hidden rounded-[12px] border border-[#e7e3dc] bg-[#faf9f6]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={trip.mapImage}
                      alt={`${trip.name} route map`}
                      className="w-full max-h-[460px] object-contain mx-auto cursor-pointer"
                      onClick={() => setMapLightboxOpen(true)}
                    />
                    <button
                      type="button"
                      onClick={() => setMapLightboxOpen(true)}
                      className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full bg-black/80 hover:bg-[#f7841e] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                    >
                      <Expand className="h-3.5 w-3.5" />
                      <span>Expand Full Map</span>
                    </button>
                  </div>
                )}

                {profile.length > 1 && (
                  <div className="rounded-[12px] border border-[#e7e3dc] bg-[#faf9f6] p-4 sm:p-6">
                    <div className="w-full pt-1">
                      <ElevationProfile
                        points={profile}
                        height={240}
                        showLabels={profile.length <= 8}
                        animateKey={trip.slug}
                      />
                    </div>
                    <p className="mt-4 text-xs text-[#6b665f] text-center border-t border-[#e7e3dc] pt-3">
                      Hover or tap along the elevation chart to inspect daily camp
                      altitudes
                    </p>
                  </div>
                )}
                </div>
              </div>
            </section>
          )}

          {/* SECTION 6: TRIP COST & GROUP DATES */}
          <section id="cost" className="scroll-mt-[136px] lg:scroll-mt-[144px]">
            <div className="rounded-[16px] border border-[#e7e3dc] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(28,25,23,0.04)] space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efece6] pb-4">
                <h2 className="font-heading text-2xl sm:text-[28px] text-[#102019] font-semibold tracking-tight">
                  Cost
                </h2>

                {trip.priceOnRequest ? (
                  <div className="inline-flex items-baseline gap-1.5 rounded-full border border-[#e7e3dc] bg-[#faf9f6] px-4 py-1.5">
                    <span className="text-sm sm:text-base font-bold text-[#102019]">
                      Price on request
                    </span>
                  </div>
                ) : (
                  <div className="inline-flex items-baseline gap-1.5 rounded-full border border-[#e7e3dc] bg-[#faf9f6] px-4 py-1.5">
                    <span className="text-xs font-medium text-[#6b665f]">From</span>
                    <span className="text-base sm:text-lg font-bold text-[#102019] tabular-nums">
                      $
                      {(trip.priceTiers.length > 0
                        ? Math.min(
                            ...trip.priceTiers.map((t) =>
                              nprToUsd(t.price, t.priceUsd, usdExchangeRate)
                            )
                          )
                        : nprToUsd(trip.price, trip.priceUsd, usdExchangeRate)
                      ).toLocaleString("en-US")}
                    </span>
                    <span className="text-xs font-medium text-[#f7841e]">USD</span>
                  </div>
                )}
              </div>

              <div className="space-y-6">
              {trip.priceOnRequest ? (
                <div className="rounded-[12px] border border-[#e7e3dc] bg-[#faf9f6] p-5 sm:p-6 space-y-2">
                  <p className="text-base font-semibold text-[#102019]">
                    Price on request
                  </p>
                  <p className="text-sm text-[#57534e] leading-relaxed">
                    Tariff for {trip.name} is tailored to your group size, preferred dates, and custom logistics. Use the{" "}
                    <a
                      href="#book"
                      className="font-semibold text-[#f7841e] hover:underline"
                    >
                      booking &amp; enquiry panel
                    </a>{" "}
                    or message us on WhatsApp for a direct quote.
                  </p>
                </div>
              ) : (
              /* Dynamic Group Price Breakdown Table */
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#f7841e] shrink-0" />
                  <h3 className="text-sm font-semibold text-[#102019]">
                    Group &amp; Private Price Breakdown
                  </h3>
                </div>

                {(() => {
                  const lowestTierUsd =
                    trip.priceTiers.length > 1
                      ? Math.min(
                          ...trip.priceTiers.map((t) =>
                            nprToUsd(t.price, t.priceUsd, usdExchangeRate)
                          )
                        )
                      : null;

                  return (
                    <div className="rounded-[12px] border border-[#e7e3dc] overflow-hidden bg-white">
                      <div className="bg-[#faf9f6] border-b border-[#e7e3dc] px-4 sm:px-6 py-3 grid grid-cols-2 text-xs font-medium text-[#6b665f]">
                        <span>Group Size</span>
                        <span>Price Per Person</span>
                      </div>

                      <div className="divide-y divide-[#efece6]">
                        {trip.priceTiers.length > 0 ? (
                          trip.priceTiers.map((tier) => {
                            const tierUsd = nprToUsd(
                              tier.price,
                              tier.priceUsd,
                              usdExchangeRate
                            );
                            const isBestRate =
                              lowestTierUsd !== null && tierUsd === lowestTierUsd;

                            return (
                              <div
                                key={tier.id}
                                className="px-4 sm:px-6 py-3.5 grid grid-cols-2 items-center gap-3 hover:bg-[#faf9f6] transition-colors"
                              >
                                <span className="text-sm sm:text-[15px] font-medium text-[#102019]">
                                  {formatPriceTierLabel(tier)}
                                </span>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm sm:text-[15px] font-semibold text-[#102019] tabular-nums">
                                    {formatPriceUsd(tier.price, tier.priceUsd, usdExchangeRate)}
                                  </span>
                                  <span className="text-xs font-medium text-[#6b665f]">
                                    USD
                                  </span>
                                  {isBestRate && (
                                    <span className="rounded-full bg-[#f7841e]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#f7841e]">
                                      Best rate
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="px-4 sm:px-6 py-3.5 grid grid-cols-2 items-center gap-3 hover:bg-[#faf9f6] transition-colors">
                            <span className="text-sm sm:text-[15px] font-medium text-[#102019]">
                              1 – {trip.groupMax}{" "}
                              {trip.groupMax === 1 ? "person" : "people"}
                            </span>
                            <span className="text-sm sm:text-[15px] font-semibold text-[#102019] tabular-nums">
                              {formatPriceUsd(trip.price, trip.priceUsd, usdExchangeRate)} USD
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
              )}

              {/* Compact Value Strip */}
              <div className="grid gap-3 sm:grid-cols-3 rounded-[12px] border border-[#e7e3dc] bg-[#faf9f6] p-4">
                <div>
                  <p className="text-xs font-medium text-[#6b665f]">
                    Group Size
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#102019]">
                    Up to{" "}
                    {Math.max(
                      trip.groupMax,
                      ...trip.priceTiers.map((t) => t.maxGroup)
                    )}{" "}
                    travellers
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#6b665f]">
                    Private Trips
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#102019]">
                    Available any date
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#6b665f]">
                    Price Transparency
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#f7841e]">
                    All permits &amp; fees incl.
                  </p>
                </div>
              </div>

              {trip.departures.length > 0 ? (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-[#102019]">
                    Scheduled Group Dates ({trip.departures.length})
                  </h3>

                  <div className="divide-y divide-[#efece6] rounded-[12px] border border-[#e7e3dc] overflow-hidden bg-white">
                    {trip.departures.map((dep) => {
                      const seatsLeft = Math.max(
                        dep.seatsTotal - dep.seatsBooked,
                        0
                      );
                      const isClosed =
                        dep.status === "SOLD_OUT" ||
                        dep.status === "CANCELLED" ||
                        seatsLeft === 0;
                      const effectivePrice = dep.priceOverride ?? trip.price;

                      return (
                        <div
                          key={dep.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:px-5 hover:bg-[#faf9f6] transition-colors"
                        >
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <Calendar className="h-4 w-4 text-[#f7841e] shrink-0" />
                              <span className="text-[15px] font-semibold text-[#102019]">
                                {formatShortDate(dep.startDate)}
                                {dep.endDate
                                  ? ` → ${formatShortDate(dep.endDate)}`
                                  : ""}
                              </span>
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${departureStatusStyle(
                                  dep.status
                                )}`}
                              >
                                {dep.status.replace("_", " ")}
                              </span>
                            </div>
                            <p className="text-xs text-[#6b665f]">
                              {isClosed
                                ? "No spots available"
                                : `${seatsLeft} of ${dep.seatsTotal} spots open`}
                              {dep.notes ? ` · ${dep.notes}` : ""}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 shrink-0">
                            <div className="text-left sm:text-right">
                              <span className="block text-[11px] text-[#6b665f]">
                                Per person
                              </span>
                              <span className="text-lg font-bold text-[#f7841e] tabular-nums">
                                {formatPriceUsd(
                                  effectivePrice,
                                  dep.priceOverride ? null : trip.priceUsd,
                                  usdExchangeRate
                                )}
                              </span>
                            </div>

                            {isClosed ? (
                              <span className="rounded-[10px] border border-[#e7e3dc] bg-[#faf9f6] px-4 py-2 text-xs font-medium text-[#6b665f]">
                                Full
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  document
                                    .getElementById("booking")
                                    ?.scrollIntoView({
                                      behavior: "smooth",
                                      block: "start",
                                    });
                                  window.dispatchEvent(
                                    new CustomEvent("nft:booking-action", {
                                      detail: {
                                        isoDate: dep.startDate.slice(0, 10),
                                        openCalendar: false,
                                      },
                                    })
                                  );
                                }}
                                className="rounded-[10px] bg-[#f7841e] hover:bg-[#de7110] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                              >
                                Book Now
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[12px] border border-[#e7e3dc] bg-[#faf9f6] p-5">
                  <div>
                    <p className="text-[15px] font-semibold text-[#102019]">
                      Flexible Private &amp; Custom Departures
                    </p>
                    <p className="text-xs text-[#6b665f] mt-1">
                      Pick any preferred start date directly in the booking
                      calendar.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      document
                        .getElementById("booking")
                        ?.scrollIntoView({ behavior: "smooth", block: "start" });
                      window.dispatchEvent(
                        new CustomEvent("nft:booking-action", {
                          detail: { openCalendar: true },
                        })
                      );
                    }}
                    className="shrink-0 text-center rounded-[10px] bg-[#f7841e] hover:bg-[#de7110] px-5 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    Select Date →
                  </button>
                </div>
              )}
              </div>
            </div>
          </section>

          {/* SECTION 7: INCLUDES */}
          {(trip.includeGroups.length > 0 || trip.includes.length > 0) && (
            <section id="includes" className="scroll-mt-[136px] lg:scroll-mt-[144px]">
              <div className="rounded-[16px] border border-[#e7e3dc] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(28,25,23,0.04)] space-y-6">
                <div className="flex items-center justify-between gap-3 border-b border-[#efece6] pb-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#f7841e] text-white shrink-0">
                      <Check className="h-4.5 w-4.5 stroke-[2]" />
                    </span>
                    <h2 className="font-heading text-2xl sm:text-[28px] text-[#102019] font-semibold tracking-tight">
                      What&apos;s Included
                    </h2>
                  </div>
                  <span className="hidden sm:inline text-xs font-medium text-[#f7841e]">
                    Included in package
                  </span>
                </div>

                <div>
                  {trip.includeGroups.length > 0 ? (
                    <div
                      className={`grid gap-4 ${
                        trip.includeGroups.length > 1
                          ? "md:grid-cols-2"
                          : "grid-cols-1"
                      }`}
                    >
                      {trip.includeGroups.map((grp) => (
                        <div
                          key={grp.id}
                          className="rounded-[12px] border border-[#e7e3dc] bg-[#faf9f6] p-4 sm:p-5 space-y-3"
                        >
                          <div className="flex items-center gap-2.5 border-b border-[#e7e3dc] pb-3">
                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-white border border-[#e7e3dc] text-[#f7841e]">
                              <ServiceGroupIcon
                                icon={grp.icon}
                                className="h-4 w-4"
                              />
                            </span>
                            <h3 className="text-[15.5px] font-semibold text-[#102019]">
                              {grp.title}
                            </h3>
                          </div>

                          {grp.subtitle && (
                            <p className="text-xs sm:text-sm font-medium text-[#6b665f]">
                              {grp.subtitle}
                            </p>
                          )}

                          <ul className="space-y-2.5">
                            {grp.items.map((item, idx) => (
                              <li
                                key={`${grp.id}-${idx}`}
                                className="flex items-start gap-2.5 text-[14.5px] text-[#102019] leading-relaxed"
                              >
                                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#f7841e]/10 text-[#f7841e]">
                                  <Check className="h-3 w-3 stroke-[2.2]" />
                                </span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <ul className="grid gap-3 sm:grid-cols-2">
                      {trip.includes.map((x, idx) => (
                        <li
                          key={`${x}-${idx}`}
                          className="flex items-start gap-3 rounded-[12px] border border-[#e7e3dc] bg-[#faf9f6] px-4 py-3 text-[14.5px] text-[#102019] leading-relaxed"
                        >
                          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#f7841e]/10 text-[#f7841e]">
                            <Check className="h-3 w-3 stroke-[2.2]" />
                          </span>
                          <span>{x}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* SECTION 8: EXCLUDES (Semantic Red — No Pink/Rose) */}
          {(trip.excludeGroups.length > 0 || trip.excludes.length > 0) && (
            <section id="excludes" className="scroll-mt-[136px] lg:scroll-mt-[144px]">
              <div className="rounded-[16px] border border-[#e7e3dc] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(28,25,23,0.04)] space-y-6">
                <div className="flex items-center justify-between gap-3 border-b border-[#efece6] pb-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#dc2626] text-white shrink-0">
                      <X className="h-4.5 w-4.5 stroke-[2]" />
                    </span>
                    <h2 className="font-heading text-2xl sm:text-[28px] text-[#102019] font-semibold tracking-tight">
                      What&apos;s Excluded
                    </h2>
                  </div>
                  <span className="hidden sm:inline text-xs font-medium text-[#dc2626]">
                    Not included in tariff
                  </span>
                </div>

                <div>
                  {trip.excludeGroups.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {trip.excludeGroups.map((grp) => (
                        <div
                          key={grp.id}
                          className="rounded-[12px] border border-[#e7e3dc] bg-[#faf9f6] p-4 sm:p-5 space-y-2.5"
                        >
                          <h3 className="text-[15.5px] font-semibold text-[#102019] border-b border-[#e7e3dc] pb-2.5">
                            {grp.title}
                          </h3>
                          {grp.subtitle && (
                            <p className="text-xs font-medium text-[#6b665f]">
                              {grp.subtitle}
                            </p>
                          )}
                          <ul className="space-y-2.5 pt-1">
                            {grp.items.map((item, idx) => (
                              <li
                                key={`${grp.id}-${idx}`}
                                className="flex items-start gap-2.5 text-[14.5px] text-[#57534e] leading-relaxed"
                              >
                                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-red-50 border border-red-200/80 text-[#dc2626]">
                                  <X className="h-3 w-3 stroke-[2.2]" />
                                </span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <ul className="grid gap-3 sm:grid-cols-2">
                      {trip.excludes.map((x, idx) => (
                        <li
                          key={`${x}-${idx}`}
                          className="flex items-start gap-3 rounded-[12px] border border-[#e7e3dc] bg-[#faf9f6] px-4 py-3 text-[14.5px] text-[#57534e] leading-relaxed"
                        >
                          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-red-50 border border-red-200/80 text-[#dc2626]">
                            <X className="h-3 w-3 stroke-[2.2]" />
                          </span>
                          <span>{x}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* SECTION 9: TREKKING ESSENTIALS (8 CANONICAL SEO GUIDES + ADMIN TOPICS, SSR-MOUNTED) */}
          {resolvedEssentialGuides.length > 0 && (
            <section id="know-before-you-go" className="scroll-mt-[136px] lg:scroll-mt-[144px]">
              <div className="rounded-[16px] border border-[#e7e3dc] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(28,25,23,0.04)] space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efece6] pb-4">
                  <div>
                    <h2 className="font-heading text-2xl sm:text-[28px] text-[#102019] font-semibold tracking-tight">
                      Trekking Essentials &amp; Preparation Guide
                    </h2>
                    <p className="mt-1 text-xs sm:text-[13px] text-[#6b665f]">
                      Difficulty, best season, accommodation, meals, transport, permits, altitude &amp; safety
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={toggleAllGuides}
                    className="rounded-[10px] border border-[#e7e3dc] bg-[#faf9f6] hover:border-[#f7841e] hover:bg-[#f7841e] hover:text-white px-3.5 py-1.5 text-xs font-semibold text-[#102019] transition-colors cursor-pointer"
                  >
                    {allGuidesOpen ? "Collapse All" : "Expand All"}
                  </button>
                </div>

                <div className="space-y-3">
                  {resolvedEssentialGuides.map((sec) => {
                    const isOpen = openGuideIds.has(sec.id);
                    return (
                      <div
                        key={sec.id}
                        className={`rounded-[12px] border transition-colors overflow-hidden ${
                          isOpen
                            ? "border-[#f7841e]/35 bg-white"
                            : "border-[#e7e3dc] bg-[#faf9f6] hover:bg-white hover:border-[#d6d0c4]"
                        }`}
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => toggleGuide(sec.id)}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`grid h-8 w-8 shrink-0 place-items-center rounded-[8px] border transition-colors ${
                                isOpen
                                  ? "border-[#f7841e]/25 bg-[#f7841e]/10 text-[#f7841e]"
                                  : "border-[#e7e3dc] bg-white text-[#6b665f]"
                              }`}
                            >
                              <EssentialTopicIcon topicKey={sec.topicKey} className="h-4 w-4" />
                            </span>
                            <h3 className="font-heading text-lg sm:text-[20px] font-semibold text-[#102019] tracking-tight">
                              {sec.title}
                            </h3>
                          </div>
                          <span
                            className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-colors ${
                              isOpen
                                ? "border-[#f7841e]/25 bg-[#f7841e]/[0.07] text-[#f7841e] rotate-180"
                                : "border-[#e7e3dc] bg-white text-[#57534e]"
                            }`}
                          >
                            <ChevronDown className="h-4 w-4" />
                          </span>
                        </button>

                        <div
                          className={
                            isOpen
                              ? "block border-t border-[#efece6] px-5 py-5"
                              : "hidden"
                          }
                        >
                          {renderFormattedRichText(sec.content)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* SECTION 10: PACKING LIST & ADMIN BOTTOM SECTIONS */}
          {(resolvedGearList.length > 0 || bottomCustomSections.length > 0) && (
            <section id="packing-list" className="scroll-mt-[136px] lg:scroll-mt-[144px] space-y-6">
              {resolvedGearList.length > 0 && (
                <div className="rounded-[16px] border border-[#e7e3dc] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(28,25,23,0.04)] space-y-5">
                  <div className="flex items-center gap-3 pb-4 border-b border-[#efece6]">
                    <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#f7841e] text-white shrink-0">
                      <ShieldAlert className="h-4 w-4" />
                    </span>
                    <h2 className="font-heading text-2xl sm:text-[28px] text-[#102019] font-semibold tracking-tight">
                      Packing List &amp; Essential Gear
                    </h2>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {resolvedGearList.map((item, idx) => (
                      <div
                        key={`${item}-${idx}`}
                        className="flex items-start gap-3 rounded-[12px] border border-[#e7e3dc] bg-[#faf9f6] p-4"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] bg-[#f7841e]/10 text-xs font-semibold text-[#f7841e] tabular-nums">
                          {idx + 1}
                        </span>
                        <p className="text-sm text-[#102019] leading-relaxed">
                          {item}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {bottomCustomSections.map(renderCustomSection)}
            </section>
          )}

          {/* SECTION 11: FREQUENTLY ASKED QUESTIONS */}
          {trip.faqs.length > 0 && (
            <section id="faqs" className="scroll-mt-[136px] lg:scroll-mt-[144px]">
              <div className="rounded-[16px] border border-[#e7e3dc] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(28,25,23,0.04)] space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-[#efece6]">
                  <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#f7841e]/10 text-[#f7841e] shrink-0">
                    <HelpCircle className="h-4.5 w-4.5" />
                  </span>
                  <h2 className="font-heading text-2xl sm:text-[28px] text-[#102019] font-semibold tracking-tight">
                    Frequently Asked Questions
                  </h2>
                </div>
                <div className="space-y-3">
                  {trip.faqs.map((faq) => (
                    <details
                      key={faq.id}
                      className="group rounded-[12px] border border-[#e7e3dc] bg-[#faf9f6] p-5 transition-colors open:bg-white open:border-[#f7841e]/35"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] sm:text-base font-semibold text-[#102019]">
                        <span>{faq.question}</span>
                        <span className="text-lg font-semibold text-[#f7841e] transition-transform duration-200 group-open:rotate-45 shrink-0">
                          +
                        </span>
                      </summary>
                      <p className="mt-3 text-sm text-[#57534e] leading-relaxed border-t border-[#efece6] pt-3 whitespace-pre-line">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* SECTION 12: TRAVELLER REVIEWS */}
          <section id="reviews" className="scroll-mt-[136px] lg:scroll-mt-[144px]">
            <div className="rounded-[16px] border border-[#e7e3dc] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(28,25,23,0.04)] space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#efece6]">
                <h2 className="font-heading text-2xl sm:text-[28px] text-[#102019] font-semibold tracking-tight">
                  Traveller Reviews
                </h2>

                <div className="flex flex-wrap items-center gap-3">
                  {avgRating !== null && (
                    <div className="flex items-center gap-2 rounded-[10px] border border-amber-200 bg-amber-50/70 px-3.5 py-2">
                      <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                      <div>
                        <span className="text-sm font-bold text-[#102019] tabular-nums">
                          {avgRating.toFixed(1)}
                        </span>
                        <span className="text-xs text-[#6b665f]">
                          {" "}
                          / 5.0 ({trip.reviews.length}{" "}
                          {trip.reviews.length === 1 ? "review" : "reviews"})
                        </span>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setReviewModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-[10px] bg-[#f7841e] hover:bg-[#de7110] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    <PenLine className="w-3.5 h-3.5" />
                    <span>Write a Review</span>
                  </button>
                </div>
              </div>

              {trip.reviews.length === 0 ? (
                <div className="rounded-[12px] border border-dashed border-[#e7e3dc] bg-[#faf9f6] p-8 text-center space-y-3">
                  <p className="text-sm text-[#57534e]">
                    No reviews yet for {trip.name}. Completed this adventure with
                    our team? Share your rating and story.
                  </p>
                  <button
                    type="button"
                    onClick={() => setReviewModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-[10px] border border-[#f7841e] px-5 py-2 text-xs font-semibold text-[#f7841e] hover:bg-[#f7841e] hover:text-white transition-colors cursor-pointer"
                  >
                    <PenLine className="w-3.5 h-3.5" />
                    <span>Be the First to Review</span>
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {trip.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-[12px] border border-[#e7e3dc] bg-[#faf9f6] p-5 space-y-2.5 flex flex-col justify-between"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-0.5 text-amber-500">
                            {Array.from({ length: rev.rating }).map((_, idx) => (
                              <Star
                                key={idx}
                                className="h-3.5 w-3.5 fill-current"
                              />
                            ))}
                          </div>
                          {rev.verified && (
                            <span className="text-[11px] font-semibold text-[#f7841e] bg-[#f7841e]/10 px-2.5 py-0.5 rounded-full">
                              Verified Guest
                            </span>
                          )}
                        </div>
                        {rev.title && (
                          <h3 className="text-base font-semibold text-[#102019]">
                            {rev.title}
                          </h3>
                        )}
                        <p className="text-sm text-[#57534e] leading-relaxed">
                          {rev.comment}
                        </p>
                      </div>
                      <p className="text-xs text-[#6b665f] pt-2.5 border-t border-[#e7e3dc]">
                        <strong className="font-semibold text-[#102019]">
                          {rev.authorName}
                        </strong>
                        {rev.authorCountry ? ` · ${rev.authorCountry}` : ""}
                        {rev.tripDate
                          ? ` · ${formatShortDate(rev.tripDate)}`
                          : ""}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* RIGHT SIDEBAR: Sticky Booking Panel + Direct Assistance */}
        <aside
          id="booking"
          className="min-w-0 scroll-mt-[136px] lg:scroll-mt-[144px] lg:sticky lg:top-[142px] lg:self-start lg:max-h-[calc(100vh-156px)] lg:overflow-y-auto no-scrollbar"
        >
          <BookingPanel
            trip={trip}
            whatsappNumber={whatsappNumber}
            contactEmail={contactEmail}
            usdExchangeRate={usdExchangeRate}
          />

          <div className="mt-5 rounded-[12px] border border-[#e7e3dc] bg-[#faf8f4] p-5 space-y-3">
            <div className="text-center space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b665f]">
                Direct Assistance
              </p>
              <h3 className="text-lg font-bold text-[#102019]">
                Speak to our{" "}
                <span className="text-[#f7841e]">Trekking Specialists</span>
              </h3>
            </div>

            <a
              href={`https://wa.me/${(whatsappNumber && whatsappNumber.replace(/\D/g, "") !== "9779800000000" ? whatsappNumber : "9779849762294").replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-[8px] border border-[#e7e3dc] bg-white hover:border-[#25D366]/60 px-4 py-3 transition-colors"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[6px] bg-emerald-50 text-emerald-600">
                <MessageCircle className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6b665f]">
                  WhatsApp Desk
                </span>
                <span className="block text-[13px] font-semibold text-[#102019] tabular-nums truncate">
                  {whatsappNumber && whatsappNumber.replace(/\D/g, "") !== "9779800000000" ? whatsappNumber : "+977 984-9762294"}
                </span>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#6b665f]" />
            </a>

            <a
              href={`mailto:${contactEmail && contactEmail !== "info@nepalfrontiertrek.com" && !/brothersholidays/i.test(contactEmail) ? contactEmail : "info@nepalfrontiertreks.com"}`}
              className="flex items-center gap-3 rounded-[8px] border border-[#e7e3dc] bg-white hover:border-[#f7841e]/50 px-4 py-3 transition-colors"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[6px] bg-[#fdf4ec] text-[#f7841e]">
                <Mail className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6b665f]">
                  Official Email
                </span>
                <span className="block text-[13px] font-semibold text-[#102019] truncate">
                  {contactEmail && contactEmail !== "info@nepalfrontiertrek.com" && !/brothersholidays/i.test(contactEmail) ? contactEmail : "info@nepalfrontiertreks.com"}
                </span>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#6b665f]" />
            </a>

            <Link
              href="/contact"
              className="flex items-center justify-between w-full rounded-[8px] bg-[#102019] hover:bg-[#f7841e] px-4 py-2.5 text-white transition-colors"
            >
              <span className="text-xs font-semibold uppercase tracking-[0.1em]">
                Custom Trek Request
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </aside>
        </div>
      </div>

      {/* 4. SIMILAR / RELATED JOURNEYS */}
      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-5 pb-20 pt-10 lg:px-8 border-t border-slate-200">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#f7841e]">
                Keep Exploring
              </p>
              <h2 className="mt-1 font-heading text-3xl sm:text-4xl text-[#102019] font-bold tracking-tight">
                Similar Trips You May Like
              </h2>
            </div>
            <Link
              href="/destinations"
              className="group inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full border border-[#f7841e]/25 bg-white pl-5 pr-2 py-2 text-[13px] font-semibold text-[#102019] shadow-[0_6px_18px_-10px_rgba(28,25,23,0.22)] transition-all duration-200 hover:border-[#f7841e] hover:bg-[#f7841e] hover:text-white hover:shadow-[0_12px_26px_-10px_rgba(247,132,30,0.42)] active:scale-[0.98]"
            >
              <span>View All Trips</span>
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#f7841e]/10 text-[#f7841e] transition-all duration-200 group-hover:bg-white/20 group-hover:text-white group-hover:translate-x-0.5">
                <ArrowUpRight className="w-3.5 h-3.5 stroke-[2]" />
              </span>
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((t, i) => (
              <TripCard key={t.slug} trip={t} index={i} />
            ))}
          </div>
        </section>
      )}
      </div>

      <TripCompareModal
        open={compareModalOpen}
        onClose={() => setCompareModalOpen(false)}
        currentTripSlug={trip.slug}
        catalog={comparableTrips.length > 0 ? comparableTrips : [trip]}
      />

      <WriteReviewModal
        open={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        fixedTrip={{ id: trip.id, name: trip.name }}
      />
    </div>
  );
}
