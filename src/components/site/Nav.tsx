"use client";

import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Mail,
  Menu,
  User,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { SafeImage } from "@/components/ui/SafeImage";
import { CATEGORIES, REGIONS } from "@/data/trips";
import type {
  DestinationRegionDTO,
  DestinationTaxonomyDTO,
  NavTripDTO,
  TripCategoryDTO,
} from "@/lib/types";

type ActiveDesktopMenu = "treks" | "activities" | "destinations" | "company" | null;
type MobileSection = "treks" | "activities" | "destinations" | "company" | null;

const PRIORITY_TREK_ORDER: readonly string[] = [
  "everest-base-camp-trek",
  "annapurna-base-camp-trek",
  "annapurna-circuit-trek",
  "manaslu-circuit-trek",
  "upper-mustang-trek",
  "mardi-himal-trek",
  "ghorepani-poon-hill-trek",
  "langtang-valley-trek",
  "gokyo-valley-trek",
  "everest-three-high-passes-trek",
  "everest-base-camp-via-gokyo-trek",
  "tilicho-lake-trek",
  "tsum-valley-trek",
  "kanchenjunga-base-camp-trek",
  "everest-view-trek",
];

const PRIORITY_TREK_INDEX = new Map(
  PRIORITY_TREK_ORDER.map((slug, idx) => [slug, idx])
);

const FALLBACK_CATEGORIES: TripCategoryDTO[] = CATEGORIES.map((c, i) => ({
  id: c.id,
  slug: c.id,
  name: c.label,
  blurb: c.blurb,
  heroImage: c.image,
  groupByRegion: c.id === "trekking",
  sortOrder: i + 1,
  isActive: true,
}));

const FALLBACK_REGIONS: DestinationRegionDTO[] = REGIONS.map((r, i) => ({
  id: r.id,
  slug: r.id,
  name: r.label,
  countryId: "nepal",
  countrySlug: "nepal",
  blurb: "",
  heroImage: r.image,
  sortOrder: i + 1,
  isActive: true,
}));

const COMPANY_SUB_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Our Team", href: "/our-team" },
  { label: "Our Vision", href: "/our-vision" },
  { label: "Legal Documents", href: "/legal-documents" },
  { label: "Why Nepal Frontier Trek", href: "/why-nepal-frontier-trek" },
  { label: "Responsible Travel", href: "/responsible-travel" },
  { label: "Terms and Conditions", href: "/terms-and-conditions" },
  { label: "Payment Procedure & Details", href: "/payment-procedure" },
  { label: "Privacy Policy", href: "/privacy-policy" },
];

export function Nav({
  navTrips,
  taxonomy,
}: {
  navTrips?: NavTripDTO[];
  taxonomy?: DestinationTaxonomyDTO;
  contactPhone?: string;
  contactEmail?: string;
  officeAddress?: string;
}) {
  const categories =
    taxonomy && taxonomy.categories.length > 0
      ? taxonomy.categories
      : FALLBACK_CATEGORIES;
  const countries = useMemo(
    () => taxonomy?.countries ?? [],
    [taxonomy]
  );
  const otherCountries = useMemo(
    () => countries.filter((c) => c.slug !== "nepal"),
    [countries]
  );
  const regions = taxonomy ? taxonomy.regions : FALLBACK_REGIONS;
  const nepalRegions = useMemo(
    () => regions.filter((r) => r.countrySlug === "nepal"),
    [regions]
  );

  const tripsSource = useMemo<NavTripDTO[]>(() => {
    if (navTrips && navTrips.length > 0) return navTrips;
    return [];
  }, [navTrips]);

  const nepalTreks = useMemo(() => {
    const filtered = tripsSource.filter(
      (t) =>
        t.country === "nepal" &&
        (t.categories.includes("trekking") ||
          t.categories.includes("short-trek"))
    );
    return [...filtered].sort((a, b) => {
      const rankA = PRIORITY_TREK_INDEX.get(a.slug);
      const rankB = PRIORITY_TREK_INDEX.get(b.slug);
      if (rankA !== undefined && rankB !== undefined) return rankA - rankB;
      if (rankA !== undefined) return -1;
      if (rankB !== undefined) return 1;
      return a.name.localeCompare(b.name);
    });
  }, [tripsSource]);

  const [open, setOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<ActiveDesktopMenu>(null);
  const [selectedTrekRegion, setSelectedTrekRegion] =
    useState<string>("popular");
  const [selectedActivitySlug, setSelectedActivitySlug] = useState<
    string | null
  >(null);
  const [hoveredTrip, setHoveredTrip] = useState<NavTripDTO | null>(null);
  const [mobileSection, setMobileSection] = useState<MobileSection>("treks");
  const [mobileRegionSlug, setMobileRegionSlug] = useState<string | null>(
    "everest"
  );
  const [scrolled, setScrolled] = useState(false);
  const [customerName, setCustomerName] = useState<string | null>(null);
  const closeTimer = useRef<number | null>(null);

  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const isSolid =
    !isHomePage || scrolled || activeMenu !== null || open;
  const useLightOnDarkNav = isHomePage && !isSolid;

  const openMenu = (menu: ActiveDesktopMenu) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setActiveMenu(menu);
  };

  const scheduleCloseMenu = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setActiveMenu(null), 180);
  };

  const closeAllMenus = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setActiveMenu(null);
    setOpen(false);
  };

  useEffect(() => {
    const updateScroll = () => {
      const next = window.scrollY > 30;
      setScrolled((prev) => (prev === next ? prev : next));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveMenu(null);
        setOpen(false);
      }
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("keydown", onKeyDown);
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    let activeFetch = true;
    const checkSession = () => {
      fetch("/api/auth/me", { cache: "no-store", credentials: "same-origin" })
        .then((r) => (r.ok ? r.json() : null))
        .then(
          (
            data: {
              authenticated?: boolean;
              customer?: { fullName?: string } | null;
            } | null
          ) => {
            if (!activeFetch) return;
            if (data?.authenticated && data.customer?.fullName) {
              setCustomerName(
                data.customer.fullName.trim().split(/\s+/)[0] || "Account"
              );
            } else {
              setCustomerName(null);
            }
          }
        )
        .catch(() => {
          if (activeFetch) setCustomerName(null);
        });
    };
    checkSession();
    window.addEventListener("bha-auth-changed", checkSession);
    return () => {
      activeFetch = false;
      window.removeEventListener("bha-auth-changed", checkSession);
    };
  }, []);

  const activeRegion =
    selectedTrekRegion === "popular"
      ? null
      : nepalRegions.find((r) => r.slug === selectedTrekRegion) ?? null;

  const displayedTreks = useMemo(() => {
    if (!activeRegion) {
      return nepalTreks.slice(0, 12);
    }
    return nepalTreks.filter((t) => t.region === activeRegion.slug);
  }, [activeRegion, nepalTreks]);

  const previewTrip = hoveredTrip ?? displayedTreks[0] ?? nepalTreks[0] ?? null;

  const activeActivity =
    categories.find((c) => c.slug === selectedActivitySlug) ?? categories[0];
  const activityTrips = useMemo(() => {
    if (!activeActivity) return [];
    return tripsSource.filter((t) =>
      t.categories.includes(activeActivity.slug)
    );
  }, [activeActivity, tripsSource]);

  const activityPreviewTrip =
    hoveredTrip ?? activityTrips[0] ?? tripsSource[0] ?? null;

  const isTreksActive =
    pathname.startsWith("/treks") ||
    pathname.startsWith("/destinations/region/") ||
    pathname.startsWith("/destinations/country/");
  const isDestinationsActive =
    pathname === "/destinations" ||
    pathname.startsWith("/destinations/category/") ||
    (pathname.startsWith("/destinations/") &&
      !pathname.startsWith("/destinations/region/") &&
      !pathname.startsWith("/destinations/country/") &&
      !pathname.startsWith("/destinations/category/"));
  const isBlogActive = pathname.startsWith("/journal");
  const isCompanyActive =
    pathname === "/about" ||
    pathname === "/our-team" ||
    pathname === "/our-vision" ||
    pathname === "/legal-documents" ||
    pathname === "/why-nepal-frontier-trek" ||
    pathname === "/why-brothers-holidays" ||
    pathname === "/responsible-travel" ||
    pathname === "/terms-and-conditions" ||
    pathname === "/payment-procedure" ||
    pathname === "/privacy-policy";

  const navLinkClass = (isOpen: boolean, isRouteActive = false) =>
    `inline-flex items-center gap-1 py-2 text-[12.5px] font-semibold uppercase tracking-[0.07em] whitespace-nowrap transition-colors duration-150 cursor-pointer ${
      useLightOnDarkNav
        ? isOpen || isRouteActive
          ? "text-[#f08a1d]"
          : "text-white/95 hover:text-[#f08a1d]"
        : isOpen || isRouteActive
        ? "text-[#f7841e]"
        : "text-[#0f2e21] hover:text-[#f7841e]"
    }`;

  return (
    <header
      onMouseLeave={scheduleCloseMenu}
      className={`fixed inset-x-0 top-0 z-50 w-full transition-[background-color,border-color,box-shadow] duration-200 ${
        isSolid
          ? "bg-white/95 backdrop-blur-md border-b border-[#e2dfd7] shadow-[0_2px_16px_-8px_rgba(15,46,33,0.14)]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto relative">
        <nav
          aria-label="Primary Navigation"
          className="w-full px-4 sm:px-6 lg:px-8 h-[72px] lg:h-[78px] flex items-center justify-between gap-4"
        >
          {/* Left: Nepal Frontier Trek Logo */}
          <Link
            href="/"
            onClick={closeAllMenus}
            onMouseEnter={scheduleCloseMenu}
            className="flex items-center shrink-0 cursor-pointer"
            aria-label="Nepal Frontier Trek Home"
          >
            <Image
              src={
                useLightOnDarkNav
                  ? "/images/nepal-frontier-trek-logo-light.png"
                  : "/images/nepal-frontier-trek-logo.png"
              }
              alt="Nepal Frontier Trek"
              width={180}
              height={52}
              priority
              className="h-9 xl:h-11 w-auto object-contain"
            />
          </Link>

          {/* Center: Clean Editorial Sky Navigation */}
          <div className="hidden lg:flex items-center gap-4 xl:gap-6">
            {/* 1. Treks */}
            <button
              type="button"
              onMouseEnter={() => {
                setHoveredTrip(null);
                openMenu("treks");
              }}
              onFocus={() => openMenu("treks")}
              onClick={() =>
                setActiveMenu((m) => (m === "treks" ? null : "treks"))
              }
              aria-expanded={activeMenu === "treks"}
              className={navLinkClass(activeMenu === "treks", isTreksActive)}
            >
              <span>Treks</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-75 transition-transform duration-150 ${
                  activeMenu === "treks" ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* 3. Activities */}
            <button
              type="button"
              onMouseEnter={() => {
                setHoveredTrip(null);
                openMenu("activities");
              }}
              onFocus={() => openMenu("activities")}
              onClick={() =>
                setActiveMenu((m) =>
                  m === "activities" ? null : "activities"
                )
              }
              aria-expanded={activeMenu === "activities"}
              className={navLinkClass(activeMenu === "activities")}
            >
              <span>Activities</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-75 transition-transform duration-150 ${
                  activeMenu === "activities" ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* 4. Destinations */}
            <div className="relative flex items-center">
              <button
                type="button"
                onMouseEnter={() => openMenu("destinations")}
                onFocus={() => openMenu("destinations")}
                onClick={() =>
                  setActiveMenu((m) =>
                    m === "destinations" ? null : "destinations"
                  )
                }
                aria-expanded={activeMenu === "destinations"}
                className={navLinkClass(
                  activeMenu === "destinations",
                  isDestinationsActive
                )}
              >
                <span>Destinations</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-75 transition-transform duration-150 ${
                    activeMenu === "destinations" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {activeMenu === "destinations" && (
                <div
                  onMouseEnter={() => openMenu("destinations")}
                  className="absolute left-0 top-full pt-2 w-80 z-50"
                >
                  <div className="rounded-[12px] border border-[#e3ddd3] bg-white p-2 shadow-lg">
                    {countries.length > 0 ? (
                      <div className="space-y-0.5">
                        {countries.map((country) => (
                          <Link
                            key={country.id}
                            href={`/destinations/country/${encodeURIComponent(
                              country.slug
                            )}`}
                            onClick={closeAllMenus}
                            className="group flex items-center justify-between gap-3 rounded-[8px] px-3.5 py-2.5 hover:bg-[#faf8f4] transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="text-[13.5px] font-semibold text-[#102019] group-hover:text-[#f7841e] transition-colors">
                                {country.name}
                              </div>
                              {country.blurb && (
                                <p className="mt-0.5 truncate text-[12px] text-[#57534e]">
                                  {country.blurb}
                                </p>
                              )}
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-[#9ca8a1] group-hover:text-[#f7841e] shrink-0" />
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="px-3.5 py-2.5 text-[12.5px] text-[#57534e]">
                        No active destination countries configured yet.
                      </p>
                    )}
                    <div className="mt-1.5 border-t border-[#e3ddd3] pt-1.5">
                      <Link
                        href="/destinations"
                        onClick={closeAllMenus}
                        className="flex items-center justify-between rounded-[8px] px-3.5 py-2 text-[13px] font-semibold text-[#113224] hover:bg-[#faf8f4] hover:text-[#f7841e] transition-colors"
                      >
                        <span>Explore All Destinations</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 5. Blog */}
            <Link
              href="/journal"
              onClick={closeAllMenus}
              onMouseEnter={scheduleCloseMenu}
              className={navLinkClass(false, isBlogActive)}
            >
              <span>Blog</span>
            </Link>

            {/* 6. Company */}
            <div className="relative flex items-center">
              <button
                type="button"
                onMouseEnter={() => openMenu("company")}
                onFocus={() => openMenu("company")}
                onClick={() =>
                  setActiveMenu((m) => (m === "company" ? null : "company"))
                }
                aria-expanded={activeMenu === "company"}
                className={navLinkClass(activeMenu === "company", isCompanyActive)}
              >
                <span>Company</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-75 transition-transform duration-150 ${
                    activeMenu === "company" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {activeMenu === "company" && (
                <div
                  onMouseEnter={() => openMenu("company")}
                  className="absolute right-0 xl:left-0 xl:right-auto top-full pt-2 w-72 z-50"
                >
                  <div className="rounded-[12px] border border-[#e3ddd3] bg-white p-2 shadow-lg">
                    <div className="space-y-0.5">
                      {COMPANY_SUB_LINKS.map((item) => (
                        <Link
                          key={item.href + item.label}
                          href={item.href}
                          onClick={closeAllMenus}
                          className="group flex items-center justify-between gap-2 rounded-[8px] px-3.5 py-2 text-[13.5px] font-medium text-[#102019] hover:bg-[#faf8f4] hover:text-[#f7841e] transition-colors"
                        >
                          <span>{item.label}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#9ca8a1] group-hover:text-[#f7841e] shrink-0" />
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Desktop Actions: Clean Text Sign in + Primary Orange Contact */}
          <div className="hidden lg:flex items-center gap-4 shrink-0">
            <Link
              href={customerName ? "/account" : "/login"}
              onClick={closeAllMenus}
              onMouseEnter={scheduleCloseMenu}
              className={`inline-flex items-center gap-1.5 py-2 text-[13px] font-semibold whitespace-nowrap transition-colors ${
                useLightOnDarkNav
                  ? "text-white/90 hover:text-[#f7841e]"
                  : "text-[#0f2e21] hover:text-[#f7841e]"
              }`}
            >
              {customerName ? (
                <span className="h-2 w-2 rounded-full bg-[#f7841e] shrink-0" />
              ) : (
                <User className="h-3.5 w-3.5 stroke-[2] shrink-0" />
              )}
              <span>{customerName ?? "Sign in"}</span>
            </Link>

            <Link
              href="/contact"
              onClick={closeAllMenus}
              onMouseEnter={scheduleCloseMenu}
              className="bg-[#f7841e] hover:bg-[#de7110] text-white shadow-sm rounded-md px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              <Mail className="h-3.5 w-3.5 stroke-[2] shrink-0" />
              <span>Contact</span>
            </Link>
          </div>

          {/* Mobile Actions */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              href={customerName ? "/account" : "/login"}
              onClick={closeAllMenus}
              aria-label={customerName ? "Account" : "Sign in"}
              className="w-9 h-9 rounded-md border border-[#0f2e21]/15 bg-white text-[#0f2e21] hover:bg-[#f7f6f2] shadow-sm flex items-center justify-center"
            >
              <User className="h-4 w-4 stroke-[1.8]" />
            </Link>

            <Link
              href="/contact"
              onClick={closeAllMenus}
              className="inline-flex items-center justify-center rounded-md bg-[#f7841e] hover:bg-[#de7110] px-3.5 py-2 text-[13px] font-semibold text-white shadow-sm"
            >
              <span>Contact</span>
            </Link>

            <button
              type="button"
              className="w-9 h-9 rounded-md border border-[#0f2e21]/15 bg-white text-[#0f2e21] hover:bg-[#f7f6f2] shadow-sm flex items-center justify-center cursor-pointer"
              onClick={() => setOpen((v) => !v)}
              aria-label={
                open ? "Close navigation menu" : "Open navigation menu"
              }
            >
              {open ? (
                <X className="h-4 w-4 text-[#0f2e21]" />
              ) : (
                <Menu className="h-4 w-4 text-[#0f2e21]" />
              )}
            </button>
          </div>
        </nav>

        {/* MEGA PANEL 1: TREKS IN NEPAL */}
        {activeMenu === "treks" && (
          <div
            onMouseEnter={() => openMenu("treks")}
            className="hidden lg:block mx-4 sm:mx-6 lg:mx-8 pb-2"
          >
            <div className="rounded-[16px] border border-[#e3ddd3] bg-white shadow-[0_24px_60px_-20px_rgba(9,30,21,0.35)] overflow-hidden">
              <div className="grid grid-cols-[300px_1fr]">
                {/* Left: Full-bleed Featured Route (follows hover) */}
                <div className="relative min-h-[420px] bg-[#091e15] text-white overflow-hidden">
                  {previewTrip && (
                    <>
                      <SafeImage
                        src={previewTrip.image}
                        alt={previewTrip.name}
                        fill
                        sizes="300px"
                        className="object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#091e15] via-[#091e15]/55 to-[#091e15]/10"
                      />
                      <div className="relative z-10 flex h-full min-h-[420px] flex-col justify-between p-5">
                        <span className="self-start rounded-[6px] bg-[#f7841e] px-2.5 py-1 text-[11px] font-semibold text-white">
                          Featured route
                        </span>
                        <div className="space-y-2.5">
                          <p className="text-xs font-medium text-white/75">
                            {previewTrip.area}
                          </p>
                          <p className="font-heading text-[24px] font-bold leading-[1.15]">
                            {previewTrip.name}
                          </p>
                          <p className="text-[13px] text-white/80 tabular-nums">
                            {previewTrip.days}{" "}
                            {previewTrip.days === 1 ? "day" : "days"}
                            {previewTrip.maxAltitude > 0
                              ? ` · ${previewTrip.maxAltitude.toLocaleString("en-US")} m`
                              : ""}
                          </p>
                          <Link
                            href={`/destinations/${previewTrip.slug}`}
                            onClick={closeAllMenus}
                            className="inline-flex items-center gap-1.5 rounded-[8px] bg-white/15 hover:bg-[#f7841e] border border-white/25 hover:border-[#f7841e] px-3.5 py-2 text-[13px] font-semibold text-white transition-colors"
                          >
                            <span>View itinerary</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Right: Region pills + trek cards */}
                <div className="p-6 flex flex-col">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="font-heading text-[22px] font-bold text-[#102019] leading-tight">
                        {activeRegion
                          ? activeRegion.name
                          : "Popular treks in Nepal"}
                      </p>
                      <p className="text-[12.5px] text-[#57534e] mt-1">
                        {activeRegion
                          ? `${displayedTreks.length} guided ${displayedTreks.length === 1 ? "route" : "routes"} led by our Kathmandu mountain crew`
                          : "Handpicked Himalayan routes ranked by seasonal demand"}
                      </p>
                    </div>
                    <Link
                      href={
                        activeRegion
                          ? `/destinations/region/${encodeURIComponent(activeRegion.slug)}`
                          : "/destinations/country/nepal"
                      }
                      onClick={closeAllMenus}
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#f7841e] hover:text-[#de7110] shrink-0"
                    >
                      <span>
                        {activeRegion ? "Explore region" : "All Nepal treks"}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {/* Region pills */}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onMouseEnter={() => {
                        setSelectedTrekRegion("popular");
                        setHoveredTrip(null);
                      }}
                      onFocus={() => setSelectedTrekRegion("popular")}
                      onClick={() => setSelectedTrekRegion("popular")}
                      className={`rounded-[8px] border px-3 py-1.5 text-[12.5px] font-semibold cursor-pointer transition-colors ${
                        selectedTrekRegion === "popular"
                          ? "border-[#102019] bg-[#102019] text-white"
                          : "border-[#e3ddd3] bg-white text-[#57534e] hover:border-[#102019] hover:text-[#102019]"
                      }`}
                    >
                      Popular
                      <span className="ml-1.5 tabular-nums opacity-70">
                        {Math.min(nepalTreks.length, 15)}
                      </span>
                    </button>
                    {nepalRegions.map((reg) => {
                      const isSelected = selectedTrekRegion === reg.slug;
                      const regionCount = nepalTreks.filter(
                        (t) => t.region === reg.slug
                      ).length;
                      return (
                        <button
                          key={reg.slug}
                          type="button"
                          onMouseEnter={() => {
                            setSelectedTrekRegion(reg.slug);
                            setHoveredTrip(null);
                          }}
                          onFocus={() => setSelectedTrekRegion(reg.slug)}
                          onClick={() => setSelectedTrekRegion(reg.slug)}
                          className={`rounded-[8px] border px-3 py-1.5 text-[12.5px] font-semibold cursor-pointer transition-colors ${
                            isSelected
                              ? "border-[#102019] bg-[#102019] text-white"
                              : "border-[#e3ddd3] bg-white text-[#57534e] hover:border-[#102019] hover:text-[#102019]"
                          }`}
                        >
                          {reg.name}
                          <span className="ml-1.5 tabular-nums opacity-70">
                            {regionCount}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Trek cards */}
                  {displayedTreks.length > 0 ? (
                    <div className="mt-5 grid grid-cols-2 gap-3 max-h-[290px] overflow-y-auto pr-1">
                      {displayedTreks.map((trip) => (
                        <Link
                          key={trip.slug}
                          href={`/destinations/${trip.slug}`}
                          onClick={closeAllMenus}
                          onMouseEnter={() => setHoveredTrip(trip)}
                          className="group flex items-center gap-3 rounded-[12px] border border-[#ece6db] bg-[#faf8f4] hover:bg-white hover:border-[#f7841e]/60 p-2 transition-colors"
                        >
                          <SafeImage
                            src={trip.image}
                            alt=""
                            width={48}
                            height={48}
                            sizes="48px"
                            className="h-12 w-12 shrink-0 rounded-[8px] object-cover"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13.5px] font-semibold text-[#102019] group-hover:text-[#f7841e]">
                              {trip.name}
                            </span>
                            <span className="mt-0.5 block text-[12px] text-[#6b665f] tabular-nums">
                              {trip.days}d
                              {trip.maxAltitude > 0
                                ? ` · ${trip.maxAltitude.toLocaleString("en-US")} m`
                                : ""}
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-5 rounded-[12px] border border-[#e3ddd3] bg-[#faf8f4] p-5 space-y-2">
                      <p className="text-[13px] text-[#57534e]">
                        Private customized treks across Nepal arranged with
                        licensed guides and full permit handling.
                      </p>
                      <Link
                        href="/contact"
                        onClick={closeAllMenus}
                        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#f7841e] hover:text-[#de7110]"
                      >
                        <span>Request a custom itinerary</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#e3ddd3] text-[12.5px] text-[#57534e]">
                    <div className="flex items-center gap-3 font-medium">
                      <span className="text-[#6b665f]">Also explore</span>
                      {otherCountries.map((country) => (
                        <Link
                          key={country.id}
                          href={`/destinations/country/${encodeURIComponent(
                            country.slug
                          )}`}
                          onClick={closeAllMenus}
                          className="hover:text-[#f7841e]"
                        >
                          {country.name}
                        </Link>
                      ))}
                      <Link
                        href="/destinations"
                        onClick={closeAllMenus}
                        className="hover:text-[#f7841e]"
                      >
                        All trips
                      </Link>
                    </div>
                    <Link
                      href="/treks"
                      onClick={closeAllMenus}
                      className="inline-flex items-center gap-1 font-semibold text-[#102019] hover:text-[#f7841e]"
                    >
                      <span>Compare all Nepal routes</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MEGA PANEL 2: ACTIVITIES */}
        {activeMenu === "activities" && (
          <div
            onMouseEnter={() => openMenu("activities")}
            className="hidden lg:block mx-4 sm:mx-6 lg:mx-8 pb-2"
          >
            <div className="rounded-[16px] border border-[#e3ddd3] bg-white shadow-[0_24px_60px_-20px_rgba(9,30,21,0.35)] overflow-hidden">
              <div className="grid grid-cols-[1fr_300px]">
                {/* Left Column: Header, Activity Pills, Thumbnail Route Cards, Footer */}
                <div className="p-6 flex flex-col">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="font-heading text-[22px] font-bold text-[#102019] leading-tight">
                        {activeActivity?.name ?? "Activities"}
                      </p>
                      {activeActivity?.blurb && (
                        <p className="text-[12.5px] text-[#57534e] mt-1">
                          {activeActivity.blurb}
                        </p>
                      )}
                    </div>
                    {activeActivity && (
                      <Link
                        href={`/destinations/category/${encodeURIComponent(
                          activeActivity.slug
                        )}`}
                        onClick={closeAllMenus}
                        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#f7841e] hover:text-[#de7110] shrink-0"
                      >
                        <span>Explore {activeActivity.name}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>

                  {/* Horizontal Activity Category Pills */}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {categories.map((cat) => {
                      const isSelected = activeActivity?.slug === cat.slug;
                      const catCount = tripsSource.filter((t) =>
                        t.categories.includes(cat.slug)
                      ).length;
                      return (
                        <button
                          key={cat.slug}
                          type="button"
                          onMouseEnter={() => {
                            setSelectedActivitySlug(cat.slug);
                            setHoveredTrip(null);
                          }}
                          onFocus={() => setSelectedActivitySlug(cat.slug)}
                          onClick={() => {
                            setSelectedActivitySlug(cat.slug);
                            setHoveredTrip(null);
                          }}
                          className={`rounded-[8px] border px-3 py-1.5 text-[12.5px] font-semibold cursor-pointer transition-colors ${
                            isSelected
                              ? "border-[#102019] bg-[#102019] text-white"
                              : "border-[#e3ddd3] bg-white text-[#57534e] hover:border-[#102019] hover:text-[#102019]"
                          }`}
                        >
                          {cat.name}
                          <span className="ml-1.5 tabular-nums opacity-70">
                            {catCount}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* 2-Column Thumbnail Route Cards */}
                  {activityTrips.length > 0 ? (
                    <div className="mt-5 grid grid-cols-2 gap-3 max-h-[290px] overflow-y-auto pr-1">
                      {activityTrips.map((trip) => (
                        <Link
                          key={trip.slug}
                          href={`/destinations/${trip.slug}`}
                          onClick={closeAllMenus}
                          onMouseEnter={() => setHoveredTrip(trip)}
                          className="group flex items-center gap-3 rounded-[12px] border border-[#ece6db] bg-[#faf8f4] hover:bg-white hover:border-[#f7841e]/60 p-2 transition-colors"
                        >
                          <SafeImage
                            src={trip.image}
                            alt=""
                            width={48}
                            height={48}
                            sizes="48px"
                            className="h-12 w-12 shrink-0 rounded-[8px] object-cover"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13.5px] font-semibold text-[#102019] group-hover:text-[#f7841e]">
                              {trip.name}
                            </span>
                            <span className="mt-0.5 block text-[12px] text-[#6b665f] tabular-nums">
                              {trip.days}d
                              {trip.maxAltitude > 0
                                ? ` · ${trip.maxAltitude.toLocaleString("en-US")} m`
                                : ""}
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-5 rounded-[12px] border border-[#e3ddd3] bg-[#faf8f4] p-5 space-y-2">
                      <p className="text-[13px] text-[#57534e]">
                        Custom departures for {activeActivity?.name} are
                        arranged daily from our Thamel, Kathmandu head office.
                      </p>
                      <Link
                        href="/contact"
                        onClick={closeAllMenus}
                        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#f7841e] hover:text-[#de7110]"
                      >
                        <span>Customize {activeActivity?.name}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  )}

                  {/* Footer row */}
                  <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#e3ddd3] text-[12.5px] text-[#57534e]">
                    <span className="tabular-nums">
                      Showing {activityTrips.length}{" "}
                      {activityTrips.length === 1 ? "route" : "routes"} in{" "}
                      {activeActivity?.name}
                    </span>
                    <Link
                      href="/destinations?view=all"
                      onClick={closeAllMenus}
                      className="inline-flex items-center gap-1 font-semibold text-[#102019] hover:text-[#f7841e]"
                    >
                      <span>All trips &amp; filters</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Right Column: Full-bleed Dark Photo Spotlight */}
                <div className="relative min-h-[420px] bg-[#091e15] text-white overflow-hidden">
                  {activityPreviewTrip && (
                    <>
                      <SafeImage
                        src={activityPreviewTrip.image}
                        alt={activityPreviewTrip.name}
                        fill
                        sizes="300px"
                        className="object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#091e15] via-[#091e15]/55 to-[#091e15]/10"
                      />
                      <div className="relative z-10 flex h-full min-h-[420px] flex-col justify-between p-5">
                        <span className="self-start rounded-[6px] bg-[#f7841e] px-2.5 py-1 text-[11px] font-semibold text-white">
                          {activeActivity?.name ?? "Featured"}
                        </span>
                        <div className="space-y-2.5">
                          <p className="text-xs font-medium text-white/75">
                            {activityPreviewTrip.area}
                          </p>
                          <p className="font-heading text-[24px] font-bold leading-[1.15]">
                            {activityPreviewTrip.name}
                          </p>
                          <p className="text-[13px] text-white/80 tabular-nums">
                            {activityPreviewTrip.days}{" "}
                            {activityPreviewTrip.days === 1 ? "day" : "days"}
                            {activityPreviewTrip.maxAltitude > 0
                              ? ` · ${activityPreviewTrip.maxAltitude.toLocaleString("en-US")} m`
                              : ""}
                          </p>
                          <Link
                            href={`/destinations/${activityPreviewTrip.slug}`}
                            onClick={closeAllMenus}
                            className="inline-flex items-center gap-1.5 rounded-[8px] bg-white/15 hover:bg-[#f7841e] border border-white/25 hover:border-[#f7841e] px-3.5 py-2 text-[13px] font-semibold text-white transition-colors"
                          >
                            <span>View itinerary</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MOBILE DRAWER */}
        {open && (
          <div className="border-t border-[#e2dfd7] bg-white text-[#102019] px-4 sm:px-6 py-4 lg:hidden shadow-xl max-h-[82vh] overflow-y-auto">
            <div className="divide-y divide-[#e2dfd7]">
              {/* Mobile Accordion 1: Treks in Nepal */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setMobileSection((s) => (s === "treks" ? null : "treks"))
                  }
                  className="flex w-full min-h-[44px] items-center justify-between py-2.5 text-left text-[14px] font-semibold text-[#102019]"
                >
                  <span>Treks in Nepal</span>
                  <ChevronDown
                    className={`w-4 h-4 ${
                      mobileSection === "treks"
                        ? "rotate-180 text-[#f7841e]"
                        : "text-[#4e5e56]"
                    }`}
                  />
                </button>
                {mobileSection === "treks" && (
                  <div className="pb-3 space-y-2">
                    <Link
                      href="/destinations/country/nepal"
                      onClick={closeAllMenus}
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#113224] hover:text-[#f7841e]"
                    >
                      <span>All Nepal treks</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    {nepalRegions.map((reg) => {
                      const rTrips = nepalTreks.filter(
                        (t) => t.region === reg.slug
                      );
                      const isRegionOpen = mobileRegionSlug === reg.slug;
                      return (
                        <div
                          key={reg.slug}
                          className="rounded-lg border border-[#e2dfd7] bg-[#f7f6f2]"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setMobileRegionSlug((prev) =>
                                prev === reg.slug ? null : reg.slug
                              )
                            }
                            className="flex w-full min-h-[40px] items-center justify-between px-3 py-2 text-left text-[13px] font-semibold text-[#102019]"
                          >
                            <span>{reg.name}</span>
                            <ChevronDown
                              className={`w-3.5 h-3.5 ${
                                isRegionOpen
                                  ? "rotate-180 text-[#f7841e]"
                                  : "text-[#4e5e56]"
                              }`}
                            />
                          </button>
                          {isRegionOpen && (
                            <div className="px-3 pb-2.5 space-y-1.5 border-t border-[#e2dfd7] pt-2 bg-white rounded-b-lg">
                              <Link
                                href={`/destinations/region/${encodeURIComponent(
                                  reg.slug
                                )}`}
                                onClick={closeAllMenus}
                                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#113224]"
                              >
                                <span>View {reg.name}</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                              <ul className="space-y-0.5">
                                {rTrips.map((t) => (
                                  <li key={t.slug}>
                                    <Link
                                      href={`/destinations/${t.slug}`}
                                      onClick={closeAllMenus}
                                      className="flex items-center justify-between py-1.5 text-[13px] text-[#37463e] hover:text-[#113224]"
                                    >
                                      <span className="truncate">{t.name}</span>
                                      <span className="ml-2 text-[11.5px] text-[#247ba0] font-medium tabular-nums shrink-0">
                                        {t.days}d
                                      </span>
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {otherCountries.length > 0 && (
                      <div className="flex flex-wrap items-center gap-3 pt-1 text-[12.5px] text-[#4e5e56]">
                        <span>Also explore:</span>
                        {otherCountries.map((country) => (
                          <Link
                            key={country.id}
                            href={`/destinations/country/${encodeURIComponent(
                              country.slug
                            )}`}
                            onClick={closeAllMenus}
                            className="font-semibold text-[#113224]"
                          >
                            {country.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Mobile Accordion 2: Activities */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setMobileSection((s) =>
                      s === "activities" ? null : "activities"
                    )
                  }
                  className="flex w-full min-h-[44px] items-center justify-between py-2.5 text-left text-[14px] font-semibold text-[#102019]"
                >
                  <span>Activities</span>
                  <ChevronDown
                    className={`w-4 h-4 ${
                      mobileSection === "activities"
                        ? "rotate-180 text-[#f7841e]"
                        : "text-[#4e5e56]"
                    }`}
                  />
                </button>
                {mobileSection === "activities" && (
                  <div className="pb-3 space-y-0.5">
                    {categories.map((cat) => (
                      <Link
                        key={cat.slug}
                        href={`/destinations/category/${encodeURIComponent(
                          cat.slug
                        )}`}
                        onClick={closeAllMenus}
                        className="flex items-center justify-between rounded-md px-3 py-2 text-[13.5px] font-medium text-[#37463e] hover:bg-[#f7f6f2] hover:text-[#113224]"
                      >
                        <span>{cat.name}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#9ca8a1]" />
                      </Link>
                    ))}
                    <Link
                      href="/destinations?view=all"
                      onClick={closeAllMenus}
                      className="mt-1 inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-semibold text-[#113224]"
                    >
                      <span>Browse all trips</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Mobile Accordion 3: Destinations */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setMobileSection((s) =>
                      s === "destinations" ? null : "destinations"
                    )
                  }
                  className="flex w-full min-h-[44px] items-center justify-between py-2.5 text-left text-[14px] font-semibold text-[#102019]"
                >
                  <span>Destinations</span>
                  <ChevronDown
                    className={`w-4 h-4 ${
                      mobileSection === "destinations"
                        ? "rotate-180 text-[#f7841e]"
                        : "text-[#4e5e56]"
                    }`}
                  />
                </button>
                {mobileSection === "destinations" && (
                  <div className="pb-3 space-y-0.5">
                    {countries.map((country) => (
                      <Link
                        key={country.id}
                        href={`/destinations/country/${encodeURIComponent(
                          country.slug
                        )}`}
                        onClick={closeAllMenus}
                        className="flex items-center justify-between rounded-md px-3 py-2 text-[13.5px] font-medium text-[#37463e] hover:bg-[#f7f6f2] hover:text-[#113224]"
                      >
                        <span>{country.name}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#9ca8a1]" />
                      </Link>
                    ))}
                    <Link
                      href="/destinations"
                      onClick={closeAllMenus}
                      className="mt-1 inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-semibold text-[#113224]"
                    >
                      <span>Explore All Destinations</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Mobile Direct Blog Link */}
              <div>
                <Link
                  href="/journal"
                  onClick={closeAllMenus}
                  className="flex w-full min-h-[44px] items-center justify-between py-2.5 text-left text-[14px] font-semibold text-[#102019] hover:text-[#f7841e]"
                >
                  <span>Blog</span>
                  <ChevronRight className="w-4 h-4 text-[#4e5e56]" />
                </Link>
              </div>

              {/* Mobile Accordion 3: Company */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setMobileSection((s) =>
                      s === "company" ? null : "company"
                    )
                  }
                  className="flex w-full min-h-[44px] items-center justify-between py-2.5 text-left text-[14px] font-semibold text-[#102019]"
                >
                  <span>Company</span>
                  <ChevronDown
                    className={`w-4 h-4 ${
                      mobileSection === "company"
                        ? "rotate-180 text-[#f7841e]"
                        : "text-[#4e5e56]"
                    }`}
                  />
                </button>
                {mobileSection === "company" && (
                  <div className="pb-3 space-y-0.5">
                    {COMPANY_SUB_LINKS.map((item) => (
                      <Link
                        key={item.href + item.label}
                        href={item.href}
                        onClick={closeAllMenus}
                        className="flex items-center justify-between rounded-[8px] px-3 py-2 text-[13.5px] font-medium text-[#37463e] hover:bg-[#faf8f4] hover:text-[#f7841e]"
                      >
                        <span>{item.label}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#9ca8a1] shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#e2dfd7] grid grid-cols-2 gap-2.5">
              <Link
                href={customerName ? "/account" : "/login"}
                onClick={closeAllMenus}
                className="flex items-center justify-center gap-2 rounded-md border border-[#0f2e21]/15 bg-[#f7f6f2] text-[#0f2e21] py-2.5 text-[13.5px] font-semibold hover:border-[#0f2e21]/40"
              >
                <User className="w-4 h-4" />
                <span>{customerName ?? "Sign in"}</span>
              </Link>
              <Link
                href="/contact"
                onClick={closeAllMenus}
                className="flex items-center justify-center gap-2 rounded-md bg-[#f7841e] hover:bg-[#de7110] text-white py-2.5 text-[13.5px] font-semibold"
              >
                <Mail className="w-4 h-4" />
                <span>Contact</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export default Nav;
