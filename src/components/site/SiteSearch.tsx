"use client";

import {
  ArrowUpRight,
  BookOpen,
  Compass,
  FileText,
  History,
  MapPin,
  Mountain,
  Search,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { SafeImage } from "@/components/ui/SafeImage";
import { formatTripTariffLabel, nprToUsd } from "@/lib/booking";
import type {
  DestinationTaxonomyDTO,
  NavSearchDocsDTO,
  NavTripDTO,
} from "@/lib/types";
import { useModalFocusTrap } from "@/lib/use-modal-focus-trap";

type ItemType =
  | "Trek"
  | "Trip"
  | "Region"
  | "Country"
  | "Activity"
  | "Guide"
  | "Journal"
  | "Page";

type FilterTab = "all" | "trips" | "places" | "reading" | "pages";

type SearchItem = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  type: ItemType;
  tab: Exclude<FilterTab, "all">;
  image?: string;
  days?: number;
  usdPrice?: number;
  maxAltitude?: number;
  difficulty?: string;
  keywords: string;
};

const RECENT_SEARCHES_KEY = "nft_recent_searches";
const MAX_RECENT = 5;

const QUICK_CHIPS = [
  "Everest",
  "Langtang",
  "Annapurna",
  "Under 7 days",
  "Moderate",
  "Helicopter",
] as const;

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "trips", label: "Treks & Trips" },
  { id: "places", label: "Regions" },
  { id: "reading", label: "Guides & Blog" },
  { id: "pages", label: "Pages" },
];

const SITE_PAGES: Omit<SearchItem, "keywords" | "tab">[] = [
  {
    id: "destinations",
    title: "All Destinations & Trips",
    subtitle: "Browse, filter, and compare all Himalayan packages",
    href: "/destinations",
    type: "Page",
  },
  {
    id: "treks",
    title: "All Trekking Routes",
    subtitle: "Compare Himalayan trail corridors and elevations",
    href: "/treks",
    type: "Page",
  },
  {
    id: "expeditions",
    title: "Peak Climbing & Expeditions",
    subtitle: "6,000m, 7,000m, and 8,000m Himalayan climbing objectives",
    href: "/expeditions",
    type: "Page",
  },
  {
    id: "guides",
    title: "Travel Guides",
    subtitle: "Permits, packing lists, altitude acclimatization & logistics",
    href: "/guides",
    type: "Page",
  },
  {
    id: "journal",
    title: "Field Journal & Blog",
    subtitle: "Stories, trail dispatches, and seasonal updates",
    href: "/journal",
    type: "Page",
  },
  {
    id: "contact",
    title: "Contact Our Team",
    subtitle: "Plan a custom trek via WhatsApp or email",
    href: "/contact",
    type: "Page",
  },
  {
    id: "about",
    title: "About Nepal Frontier Trek",
    subtitle: "Locally owned Himalayan expedition operator in Kathmandu",
    href: "/about",
    type: "Page",
  },
  {
    id: "team",
    title: "Our Team & Sherpa Guides",
    subtitle: "Meet our licensed mountain leaders and field crew",
    href: "/our-team",
    type: "Page",
  },
  {
    id: "legal",
    title: "Legal Documents & Licenses",
    subtitle: "Nepal Government, NTB, TAAN, and NMA registrations",
    href: "/legal-documents",
    type: "Page",
  },
  {
    id: "why-nft",
    title: "Why Nepal Frontier Trek",
    subtitle: "Safety standards, oximeter checks, and fair porter wages",
    href: "/why-nepal-frontier-trek",
    type: "Page",
  },
  {
    id: "process",
    title: "Booking Process",
    subtitle: "Step-by-step preparation from inquiry to trailhead",
    href: "/process",
    type: "Page",
  },
  {
    id: "booking-policy",
    title: "Booking Policy",
    subtitle: "Deposits, rescheduling, and cancellation terms",
    href: "/booking-policy",
    type: "Page",
  },
  {
    id: "payment",
    title: "Payment Procedure",
    subtitle: "Accepted payment methods and transfer instructions",
    href: "/payment-procedure",
    type: "Page",
  },
  {
    id: "responsible-travel",
    title: "Responsible Travel",
    subtitle: "Sustainable mountain practices & porter welfare",
    href: "/responsible-travel",
    type: "Page",
  },
  {
    id: "partner-with-us",
    title: "Partner With Us",
    subtitle: "B2B ground handling, travel agency & group leader partnerships",
    href: "/partner-with-us",
    type: "Page",
  },
];

const TREK_ALIASES: [string, string][] = [
  ["everest base camp", "ebc sagarmatha khumbu"],
  ["annapurna base camp", "abc sanctuary"],
  ["annapurna circuit", "act thorong la"],
  ["mardi himal", "mardi"],
  ["manaslu", "larkya la"],
  ["tamang heritage", "gatlang briddim tatopani"],
  ["upper mustang", "lo manthang mustang"],
  ["gokyo", "gokyo lakes chola"],
  ["helicopter", "heli aerial scenic flight"],
  ["langtang", "kyanjin gompa rasuwa"],
];

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Bounded Levenshtein edit distance for typo-tolerant matching on tokens >= 4 chars. */
function isFuzzyTokenMatch(term: string, candidateTokens: string[]): boolean {
  if (term.length < 4) return false;
  const maxEdits = term.length >= 7 ? 2 : 1;

  for (const token of candidateTokens) {
    if (Math.abs(token.length - term.length) > maxEdits) continue;
    if (token.startsWith(term) || term.startsWith(token)) return true;

    let prev = Array.from({ length: token.length + 1 }, (_, i) => i);
    for (let i = 1; i <= term.length; i++) {
      const curr = [i];
      let rowMin = i;
      for (let j = 1; j <= token.length; j++) {
        const cost = term[i - 1] === token[j - 1] ? 0 : 1;
        const val = Math.min(
          curr[j - 1] + 1,
          prev[j] + 1,
          prev[j - 1] + cost
        );
        curr.push(val);
        if (val < rowMin) rowMin = val;
      }
      prev = curr;
      if (rowMin > maxEdits && i === term.length) break;
    }
    if (prev[token.length] <= maxEdits) return true;
  }
  return false;
}

interface ParsedIntent {
  maxDays?: number;
  maxUsd?: number;
  cleanQuery: string;
}

function parseSearchIntent(raw: string): ParsedIntent {
  let text = raw.toLowerCase();
  let maxDays: number | undefined;
  let maxUsd: number | undefined;

  const daysMatch = text.match(/\b(?:under|below|max|<=?)\s*(\d{1,2})\s*days?\b/);
  if (daysMatch) {
    maxDays = Number(daysMatch[1]);
    text = text.replace(daysMatch[0], " ");
  } else if (/\bshort\b/.test(text)) {
    maxDays = 7;
  }

  const priceMatch = text.match(/\b(?:under|below|max|<=?)\s*\$?\s*(\d{3,5})\b/);
  if (priceMatch) {
    maxUsd = Number(priceMatch[1]);
    text = text.replace(priceMatch[0], " ");
  }

  return { maxDays, maxUsd, cleanQuery: normalize(text) };
}

function scoreItem(item: SearchItem, intent: ParsedIntent): number {
  if (intent.maxDays !== undefined) {
    if (item.days === undefined || item.days > intent.maxDays) return -1;
  }
  if (intent.maxUsd !== undefined) {
    if (item.usdPrice === undefined || item.usdPrice > intent.maxUsd) return -1;
  }

  const normalizedQuery = intent.cleanQuery;
  if (!normalizedQuery) {
    return item.tab === "trips" ? 50 : 10;
  }

  const terms = normalizedQuery.split(/\s+/).filter(Boolean);
  const titleNorm = normalize(item.title);
  const fullNorm = normalize(`${item.title} ${item.subtitle} ${item.keywords}`);
  const fullTokens = fullNorm.split(/\s+/).filter(Boolean);

  let fuzzyPenalty = 0;
  for (const term of terms) {
    if (fullNorm.includes(term)) continue;
    if (isFuzzyTokenMatch(term, fullTokens)) {
      fuzzyPenalty += 12;
      continue;
    }
    return -1;
  }

  const exactBoost =
    titleNorm === normalizedQuery
      ? 120
      : titleNorm.startsWith(normalizedQuery)
        ? 85
        : titleNorm.includes(normalizedQuery)
          ? 65
          : 0;
  const termHits = terms.filter((t) => titleNorm.includes(t)).length;
  const typeBoost = item.tab === "trips" ? 8 : item.tab === "places" ? 4 : 0;

  return Math.max(1, exactBoost + termHits * 10 + typeBoost - fuzzyPenalty);
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const cleanTerms = normalize(query)
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  if (cleanTerms.length === 0) return <>{text}</>;

  const escaped = cleanTerms.map((t) =>
    t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );
  const splitRegex = new RegExp(`(${escaped.join("|")})`, "ig");
  const exactRegex = new RegExp(`^(?:${escaped.join("|")})$`, "i");
  const parts = text.split(splitRegex);

  return (
    <>
      {parts.map((part, idx) =>
        exactRegex.test(part) ? (
          <mark
            key={idx}
            className="rounded bg-[#f7841e]/15 px-0.5 text-[#c25408] font-semibold"
          >
            {part}
          </mark>
        ) : (
          <Fragment key={idx}>{part}</Fragment>
        )
      )}
    </>
  );
}

function SearchItemBadge({ item }: { item: SearchItem }) {
  if (item.image) {
    return (
      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#e3ddd3] bg-[#faf8f4]">
        <SafeImage
          src={item.image}
          alt={item.title}
          fill
          sizes="44px"
          className="object-cover"
        />
      </div>
    );
  }

  const cls = "h-4.5 w-4.5 shrink-0";
  const icon =
    item.type === "Trek" ? (
      <Mountain className={cls} aria-hidden="true" />
    ) : item.type === "Trip" ? (
      <Compass className={cls} aria-hidden="true" />
    ) : item.type === "Region" || item.type === "Country" ? (
      <MapPin className={cls} aria-hidden="true" />
    ) : item.type === "Activity" ? (
      <Tag className={cls} aria-hidden="true" />
    ) : item.type === "Guide" ? (
      <FileText className={cls} aria-hidden="true" />
    ) : (
      <BookOpen className={cls} aria-hidden="true" />
    );

  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#edf2ee] text-[#113224] group-hover:bg-white transition-colors">
      {icon}
    </span>
  );
}

export default function SiteSearch({
  navTrips = [],
  taxonomy,
  searchDocs,
  usdExchangeRate,
  lightOnDark = false,
}: {
  navTrips?: NavTripDTO[];
  taxonomy?: DestinationTaxonomyDTO;
  searchDocs?: NavSearchDocsDTO;
  usdExchangeRate?: number;
  lightOnDark?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [recentQueries, setRecentQueries] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const optionRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const router = useRouter();

  const closeSearch = useCallback(() => {
    setIsOpen(false);
    setQuery("");
    setActiveTab("all");
    setActiveIndex(-1);
  }, []);

  useModalFocusTrap(isOpen, dialogRef, closeSearch);

  const loadRecentQueries = useCallback(() => {
    try {
      const saved = window.localStorage.getItem(RECENT_SEARCHES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setRecentQueries(
            parsed.filter((s): s is string => typeof s === "string").slice(0, MAX_RECENT)
          );
        }
      }
    } catch {}
  }, []);

  const openSearch = useCallback(() => {
    loadRecentQueries();
    setIsOpen(true);
  }, [loadRecentQueries]);

  const persistRecentQuery = useCallback((rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (trimmed.length < 2) return;
    setRecentQueries((prev) => {
      const next = [
        trimmed,
        ...prev.filter((q) => q.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, MAX_RECENT);
      try {
        window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const clearRecentQueries = () => {
    setRecentQueries([]);
    try {
      window.localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {}
  };

  const searchItems = useMemo<SearchItem[]>(() => {
    const regionBySlug = new Map(
      (taxonomy?.regions ?? []).map((region) => [region.slug, region.name])
    );
    const countryBySlug = new Map(
      (taxonomy?.countries ?? []).map((country) => [country.slug, country.name])
    );
    const categoryBySlug = new Map(
      (taxonomy?.categories ?? []).map((category) => [category.slug, category.name])
    );

    const trips: SearchItem[] = navTrips.map((trip) => {
      const regionName = trip.region
        ? regionBySlug.get(trip.region) ?? trip.region
        : "";
      const countryName = countryBySlug.get(trip.country) ?? trip.country;
      const categoryNames = trip.categories
        .map((category) => categoryBySlug.get(category) ?? category)
        .join(" ");
      const aliases = TREK_ALIASES.filter(([name]) =>
        normalize(trip.name).includes(normalize(name))
      )
        .map(([, alias]) => alias)
        .join(" ");
      const altitudeKeywords =
        trip.maxAltitude >= 5000 ? "high altitude high-altitude summit" : "";
      const usdPrice = trip.priceOnRequest
        ? undefined
        : nprToUsd(trip.price, trip.priceUsd, usdExchangeRate);
      const priceText = formatTripTariffLabel(trip, {
        prefix: "From ",
        exchangeRate: usdExchangeRate,
      });

      return {
        id: `trip-${trip.slug}`,
        title: trip.name,
        subtitle: [
          trip.area || regionName || countryName,
          trip.difficulty,
          `${trip.days} ${trip.days === 1 ? "day" : "days"}`,
          trip.maxAltitude > 0
            ? `${trip.maxAltitude.toLocaleString("en-US")} m`
            : "",
          priceText,
        ]
          .filter(Boolean)
          .join(" · "),
        href: `/destinations/${trip.slug}`,
        type: trip.categories.some((category) =>
          ["trekking", "short-trek"].includes(category)
        )
          ? "Trek"
          : "Trip",
        tab: "trips",
        image: trip.image,
        days: trip.days,
        usdPrice,
        maxAltitude: trip.maxAltitude,
        difficulty: trip.difficulty,
        keywords: `${trip.slug} ${trip.country} ${trip.region ?? ""} ${regionName} ${countryName} ${trip.area} ${categoryNames} ${trip.difficulty} ${trip.days} day days ${trip.maxAltitude} ${trip.price} ${usdPrice ?? "price on request"} usd ${altitudeKeywords} ${aliases}`,
      };
    });

    const destinations: SearchItem[] = [
      ...(taxonomy?.regions ?? []).map((region) => ({
        id: `region-${region.slug}`,
        title: region.name,
        subtitle: [
          countryBySlug.get(region.countrySlug) ?? region.countrySlug,
          region.blurb,
        ]
          .filter(Boolean)
          .join(" · "),
        href: `/destinations/region/${encodeURIComponent(region.slug)}`,
        type: "Region" as const,
        tab: "places" as const,
        keywords: `${region.slug} ${region.countrySlug} ${region.blurb}`,
      })),
      ...(taxonomy?.countries ?? []).map((country) => ({
        id: `country-${country.slug}`,
        title: country.name,
        subtitle: country.blurb || "Explore treks and tours in this country",
        href: `/destinations/country/${encodeURIComponent(country.slug)}`,
        type: "Country" as const,
        tab: "places" as const,
        keywords: `${country.slug} ${country.blurb}`,
      })),
      ...(taxonomy?.categories ?? []).map((category) => ({
        id: `category-${category.slug}`,
        title: category.name,
        subtitle: category.blurb || "Browse adventures by activity",
        href: `/destinations/category/${encodeURIComponent(category.slug)}`,
        type: "Activity" as const,
        tab: "places" as const,
        keywords: `${category.slug} ${category.blurb}`,
      })),
    ];

    const reading: SearchItem[] = [
      ...(searchDocs?.guides ?? []).map((guide) => ({
        id: `guide-${guide.slug}`,
        title: guide.title,
        subtitle: [guide.location, guide.subtitle || "Essential Trekking Guide"]
          .filter(Boolean)
          .join(" · "),
        href: `/guides/${encodeURIComponent(guide.slug)}`,
        type: "Guide" as const,
        tab: "reading" as const,
        keywords: `${guide.slug} ${guide.location} ${guide.focusKeyword ?? ""} ${guide.subtitle} travel guide permit packing`,
      })),
      ...(searchDocs?.journal ?? []).map((post) => ({
        id: `journal-${post.slug}`,
        title: post.title,
        subtitle: `${post.category} · ${post.readingTimeMin} min read`,
        href: `/journal/${encodeURIComponent(post.slug)}`,
        type: "Journal" as const,
        tab: "reading" as const,
        keywords: `${post.slug} ${post.category} blog journal article story`,
      })),
    ];

    const pages: SearchItem[] = SITE_PAGES.map((page) => ({
      ...page,
      tab: "pages" as const,
      keywords: `${page.title} ${page.subtitle} ${page.href.replace(/\//g, " ")}`,
    }));

    return [...trips, ...destinations, ...reading, ...pages];
  }, [navTrips, taxonomy, searchDocs, usdExchangeRate]);

  const intent = useMemo(() => parseSearchIntent(query), [query]);
  const hasQuery = Boolean(query.trim());

  const allScoredMatches = useMemo(() => {
    if (!hasQuery) {
      const popularSlugs = [
        "everest-base-camp-trek",
        "annapurna-base-camp-trek",
        "annapurna-circuit-trek",
        "manaslu-circuit-trek",
        "langtang-valley-trek",
        "tamang-heritage-trail-trek",
      ];
      const bySlug = popularSlugs
        .map((slug) => searchItems.find((item) => item.id === `trip-${slug}`))
        .filter((item): item is SearchItem => Boolean(item));
      if (bySlug.length >= 4) return bySlug;

      const tripFallback = searchItems
        .filter((item) => item.tab === "trips")
        .slice(0, 6);
      return tripFallback.length > 0 ? tripFallback : searchItems.slice(0, 6);
    }

    return searchItems
      .map((item) => ({ item, score: scoreItem(item, intent) }))
      .filter((match) => match.score >= 0)
      .sort(
        (a, b) =>
          b.score - a.score || a.item.title.localeCompare(b.item.title)
      )
      .map(({ item }) => item);
  }, [hasQuery, intent, searchItems]);

  const tabCounts = useMemo(() => {
    const counts: Record<FilterTab, number> = {
      all: allScoredMatches.length,
      trips: 0,
      places: 0,
      reading: 0,
      pages: 0,
    };
    for (const item of allScoredMatches) {
      counts[item.tab] += 1;
    }
    return counts;
  }, [allScoredMatches]);

  const visibleItems = useMemo(() => {
    const filtered =
      activeTab === "all"
        ? allScoredMatches
        : allScoredMatches.filter((item) => item.tab === activeTab);
    return filtered.slice(0, hasQuery ? 12 : 6);
  }, [allScoredMatches, activeTab, hasQuery]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsOpen((prev) => {
          if (!prev) loadRecentQueries();
          return !prev;
        });
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [loadRecentQueries]);

  useEffect(() => {
    if (!isOpen) return;
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (activeIndex >= 0 && optionRefs.current[activeIndex]) {
      optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex]);

  const handleSelectItem = () => {
    if (query.trim()) persistRecentQuery(query);
    closeSearch();
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && visibleItems.length > 0) {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % visibleItems.length);
    } else if (event.key === "ArrowUp" && visibleItems.length > 0) {
      event.preventDefault();
      setActiveIndex((index) =>
        index <= 0 ? visibleItems.length - 1 : index - 1
      );
    } else if (event.key === "Enter" && visibleItems.length > 0) {
      event.preventDefault();
      const target = visibleItems[activeIndex] ?? visibleItems[0];
      if (query.trim()) persistRecentQuery(query);
      router.push(target.href);
      closeSearch();
    }
  };

  const applyQuickQuery = (chip: string) => {
    setQuery(chip);
    setActiveTab("all");
    setActiveIndex(0);
    inputRef.current?.focus();
  };

  return (
    <>
      {/* Responsive Trigger: Pill search bar on desktop, crisp bordered icon on mobile/tablet */}
      <button
        type="button"
        onClick={openSearch}
        aria-label="Search treks, destinations, and guides"
        title="Search (Ctrl / Cmd + K)"
        className={`group inline-flex h-9 shrink-0 items-center justify-center rounded-md border transition-all duration-150 cursor-pointer w-9 lg:w-auto lg:rounded-full lg:px-3.5 lg:gap-2.5 ${
          lightOnDark
            ? "border-white/25 bg-white/12 text-white hover:bg-white/22 hover:border-white/40"
            : "border-[#e3ddd3] bg-[#faf8f4] text-[#374151] hover:border-[#f7841e]/60 hover:bg-white hover:text-[#102019]"
        }`}
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="hidden lg:inline text-[12.5px] font-medium opacity-85 group-hover:opacity-100 whitespace-nowrap">
          Search treks…
        </span>
        <kbd
          className={`hidden xl:inline-flex items-center rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-tight ${
            lightOnDark
              ? "bg-white/15 text-white/85 border border-white/20"
              : "bg-white text-[#6b665f] border border-[#e3ddd3]"
          }`}
        >
          Ctrl K
        </kbd>
      </button>

      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-start justify-center overflow-y-auto bg-[#091e15]/60 px-3 pt-4 pb-6 sm:px-6 sm:py-[9vh] backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeSearch();
            }}
          >
          <section
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="site-search-title"
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#e3ddd3] bg-white shadow-[0_28px_90px_-20px_rgba(9,30,21,0.55)] focus:outline-none"
          >
            {/* Header + Input */}
            <div className="border-b border-[#e3ddd3] p-4 sm:p-5 space-y-3.5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2
                    id="site-search-title"
                    className="font-heading text-lg sm:text-xl font-bold text-[#102019]"
                  >
                    Find your next Himalayan journey
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#6b665f]">
                    Search treks, regions, travel guides, duration (e.g. “under 7 days”), or difficulty.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e3ddd3] text-[#57534e] hover:border-[#102019] hover:text-[#102019] transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#f7841e]"
                  aria-hidden="true"
                />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActiveIndex(-1);
                  }}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Try “Everest”, “Langtang”, “Under 7 days”, “Moderate”..."
                  aria-label="Search treks, destinations, and guides"
                  aria-controls="site-search-results"
                  aria-activedescendant={
                    visibleItems[activeIndex]
                      ? `site-search-option-${visibleItems[activeIndex].id}`
                      : undefined
                  }
                  role="combobox"
                  aria-expanded="true"
                  aria-autocomplete="list"
                  className="h-12 w-full rounded-xl border border-[#dcd7cc] bg-[#faf8f4] pl-10.5 pr-10 text-[14.5px] text-[#102019] placeholder:text-[#8c857b] outline-none transition focus:border-[#f7841e] focus:bg-white focus:ring-2 focus:ring-[#f7841e]/20"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setActiveTab("all");
                      setActiveIndex(-1);
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#6b665f] hover:bg-[#efece6] hover:text-[#102019] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Filter Tabs when searching */}
              {hasQuery && (
                <div
                  className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5"
                  role="tablist"
                  aria-label="Filter search results"
                >
                  {FILTER_TABS.map((tab) => {
                    const count = tabCounts[tab.id];
                    if (tab.id !== "all" && count === 0) return null;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setActiveTab(tab.id);
                          setActiveIndex(0);
                        }}
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[12px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? "bg-[#102019] text-white"
                            : "bg-[#faf8f4] text-[#57534e] border border-[#e3ddd3] hover:border-[#f7841e]/50 hover:text-[#102019]"
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={`text-[10.5px] tabular-nums ${
                            active ? "text-white/75" : "text-[#8c857b]"
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Results & Discovery Body */}
            <div
              id="site-search-results"
              role="listbox"
              aria-label="Search results"
              className="max-h-[54vh] overflow-y-auto p-3 sm:p-4 space-y-4"
            >
              {!hasQuery && (
                <div className="space-y-3">
                  {recentQueries.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between px-1">
                        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#888176]">
                          <History className="h-3 w-3" aria-hidden="true" />
                          Recent Searches
                        </span>
                        <button
                          type="button"
                          onClick={clearRecentQueries}
                          className="text-[11px] font-medium text-[#6b665f] hover:text-[#f7841e] cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {recentQueries.map((recent) => (
                          <button
                            key={recent}
                            type="button"
                            onClick={() => applyQuickQuery(recent)}
                            className="rounded-full border border-[#e3ddd3] bg-[#faf8f4] px-3 py-1 text-[12px] font-medium text-[#102019] hover:border-[#f7841e] hover:text-[#d4660c] transition-colors cursor-pointer"
                          >
                            {recent}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 px-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#888176]">
                      <Sparkles className="h-3 w-3 text-[#f7841e]" aria-hidden="true" />
                      Quick Filters
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_CHIPS.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => applyQuickQuery(chip)}
                          className="rounded-full border border-[#e3ddd3] bg-white px-3 py-1 text-[12px] font-medium text-[#374151] hover:border-[#f7841e] hover:bg-[#fff8f2] hover:text-[#d4660c] transition-colors cursor-pointer"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {visibleItems.length > 0 ? (
                <div>
                  <p className="px-2 pb-1.5 text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#888176]">
                    {hasQuery
                      ? `${allScoredMatches.length} matching ${allScoredMatches.length === 1 ? "result" : "results"}`
                      : "Popular Himalayan Treks"}
                  </p>
                  <div className="space-y-1">
                    {visibleItems.map((item, index) => (
                      <Link
                        key={item.id}
                        ref={(el) => {
                          optionRefs.current[index] = el;
                        }}
                        id={`site-search-option-${item.id}`}
                        href={item.href}
                        role="option"
                        aria-selected={activeIndex === index}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={handleSelectItem}
                        className={`group flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors ${
                          activeIndex === index
                            ? "bg-[#faf8f4] ring-1 ring-[#f7841e]/35"
                            : "hover:bg-[#faf8f4]"
                        }`}
                      >
                        <SearchItemBadge item={item} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-[14px] font-semibold text-[#102019] group-hover:text-[#d4660c]">
                              {hasQuery ? (
                                <HighlightMatch text={item.title} query={query} />
                              ) : (
                                item.title
                              )}
                            </span>
                            <span className="shrink-0 rounded-full border border-[#e7e3dc] bg-[#faf8f4] px-2 py-0.5 text-[10px] font-semibold text-[#57534e]">
                              {item.type}
                            </span>
                          </span>
                          <span className="mt-0.5 block truncate text-[12px] text-[#6b665f]">
                            {item.subtitle}
                          </span>
                        </span>
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0 text-[#9ca8a1] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#f7841e]"
                          aria-hidden="true"
                        />
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="px-4 py-8 text-center">
                  <Compass
                    className="mx-auto h-8 w-8 text-[#9ca8a1]"
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-[15px] font-semibold text-[#102019]">
                    No matches for “{query.trim()}”
                  </p>
                  <p className="mt-1 text-[13px] text-[#6b665f]">
                    Try another region, activity, or browse all expeditions.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    <Link
                      href="/destinations"
                      onClick={closeSearch}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#113224] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#1d4d38]"
                    >
                      Browse All Trips
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/contact"
                      onClick={closeSearch}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#e3ddd3] bg-white px-4 py-2 text-[13px] font-semibold text-[#102019] hover:border-[#f7841e]"
                    >
                      Ask a Trek Specialist
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e3ddd3] bg-[#faf8f4] px-4 py-2.5 text-[11px] text-[#6b665f] sm:px-5">
              <span className="hidden sm:inline">
                ↑ ↓ to navigate · Enter to open · Esc to close
              </span>
              {hasQuery ? (
                <Link
                  href={`/destinations?q=${encodeURIComponent(query.trim())}`}
                  onClick={() => {
                    persistRecentQuery(query);
                    closeSearch();
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-[#f7841e] hover:text-[#de7110] ml-auto"
                >
                  <span>Filter all trips for “{query.trim()}”</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ) : (
                <span className="inline-flex items-center gap-1.5 ml-auto">
                  <kbd className="rounded border border-[#dcd7cc] bg-white px-1.5 py-0.5 font-mono text-[10px]">
                    Ctrl
                  </kbd>
                  <span>+</span>
                  <kbd className="rounded border border-[#dcd7cc] bg-white px-1.5 py-0.5 font-mono text-[10px]">
                    K
                  </kbd>
                  <span>anytime</span>
                </span>
              )}
            </div>
          </section>
        </div>,
          document.body
        )}
    </>
  );
}
