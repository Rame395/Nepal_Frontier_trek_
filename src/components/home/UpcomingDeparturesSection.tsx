"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, CalendarDays, Users } from "lucide-react";
import { formatPriceUsd, formatTripTariffLabel } from "@/lib/booking";
import type { TripDTO } from "@/lib/types";

type DepartureMode = "group" | "private";
type DurationFilter = "all" | "short" | "medium" | "long";

interface ScheduleRow {
  key: string;
  tripSlug: string;
  tripName: string;
  area: string;
  region: string;
  days: number;
  maxAltitude: number;
  difficulty: string;
  dateLabel: string;
  availabilityLabel: string;
  priceLabel: string;
}

const REGION_OPTIONS = [
  { value: "all", label: "All regions" },
  { value: "everest", label: "Everest" },
  { value: "annapurna", label: "Annapurna" },
  { value: "manaslu", label: "Manaslu" },
  { value: "langtang", label: "Langtang" },
  { value: "mustang", label: "Mustang" },
];

const DIFFICULTY_OPTIONS = [
  "All",
  "Easy",
  "Moderate",
  "Challenging",
  "Strenuous",
];

function formatDateRange(startIso: string, endIso?: string | null): string {
  const start = new Date(startIso);
  if (Number.isNaN(start.getTime())) return "Spring / Autumn";
  const fmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  if (!endIso) return fmt.format(start);
  const end = new Date(endIso);
  if (Number.isNaN(end.getTime())) return fmt.format(start);
  const startShort = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(start);
  return `${startShort} – ${fmt.format(end)}`;
}

function matchesDuration(days: number, filter: DurationFilter): boolean {
  if (filter === "all") return true;
  if (filter === "short") return days <= 8;
  if (filter === "medium") return days >= 9 && days <= 14;
  return days >= 15;
}

export default function UpcomingDeparturesSection({
  trips,
}: {
  trips: TripDTO[];
}) {
  const [mode, setMode] = useState<DepartureMode>("group");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [durationFilter, setDurationFilter] = useState<DurationFilter>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("All");

  const filteredTrips = useMemo(() => {
    return trips.filter((t) => {
      if (regionFilter !== "all" && t.region !== regionFilter) return false;
      if (!matchesDuration(t.days, durationFilter)) return false;
      if (
        difficultyFilter !== "All" &&
        t.difficulty.toLowerCase() !== difficultyFilter.toLowerCase()
      ) {
        return false;
      }
      return true;
    });
  }, [difficultyFilter, durationFilter, regionFilter, trips]);

  const rows = useMemo<ScheduleRow[]>(() => {
    if (mode === "private") {
      return filteredTrips.slice(0, 8).map((trip) => ({
        key: `private-${trip.id}`,
        tripSlug: trip.slug,
        tripName: trip.name,
        area: trip.area,
        region: trip.region ?? "",
        days: trip.days,
        maxAltitude: trip.maxAltitude,
        difficulty: trip.difficulty,
        dateLabel: "Daily flexible departures",
        availabilityLabel: "Private guide & porter",
        priceLabel: formatTripTariffLabel(trip),
      }));
    }

    const scheduled: Array<ScheduleRow & { sortTs: number }> = [];
    for (const trip of filteredTrips) {
      for (const dep of trip.departures) {
        if (dep.status.toUpperCase() === "CANCELLED") continue;
        const ts = new Date(dep.startDate).getTime();
        const remaining = Math.max(0, dep.seatsTotal - dep.seatsBooked);
        scheduled.push({
          key: dep.id,
          tripSlug: trip.slug,
          tripName: trip.name,
          area: trip.area,
          region: trip.region ?? "",
          days: trip.days,
          maxAltitude: trip.maxAltitude,
          difficulty: trip.difficulty,
          dateLabel: formatDateRange(dep.startDate, dep.endDate),
          availabilityLabel:
            remaining > 0 ? `${remaining} seats left` : "Waitlist",
          priceLabel: trip.priceOnRequest
            ? "Price on request"
            : formatPriceUsd(
                dep.priceOverride ?? trip.price,
                dep.priceOverride ? null : trip.priceUsd
              ),
          sortTs: Number.isNaN(ts) ? Number.MAX_SAFE_INTEGER : ts,
        });
      }
    }

    scheduled.sort((a, b) => a.sortTs - b.sortTs);

    if (scheduled.length >= 6) {
      return scheduled.slice(0, 8);
    }

    // Supplement with seasonal fixed-window departures if DB has fewer than 6 dated rows
    const usedSlugs = new Set(scheduled.map((s) => s.tripSlug));
    const supplements: ScheduleRow[] = [];
    for (const trip of filteredTrips) {
      if (usedSlugs.has(trip.slug)) continue;
      supplements.push({
        key: `window-${trip.id}`,
        tripSlug: trip.slug,
        tripName: trip.name,
        area: trip.area,
        region: trip.region ?? "",
        days: trip.days,
        maxAltitude: trip.maxAltitude,
        difficulty: trip.difficulty,
        dateLabel: "Spring / Autumn 2026–2027",
        availabilityLabel: `Small group (max ${trip.groupMax})`,
        priceLabel: formatTripTariffLabel(trip),
      });
      if (scheduled.length + supplements.length >= 7) break;
    }

    return [...scheduled, ...supplements];
  }, [filteredTrips, mode]);

  if (trips.length === 0) return null;

  return (
    <section
      id="upcoming-departures"
      aria-label="Upcoming departures and quick filters"
      className="w-full bg-[#f8f6f2] border-y border-[#e3ddd3] py-16 lg:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Mode Segmented Control */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-[34px] font-semibold tracking-tight text-[#0f2e21]">
              Upcoming departures &amp; quick filters
            </h2>
            <p className="text-[15px] text-[#3c4d45] leading-relaxed">
              Join a scheduled small-group departure from Kathmandu or arrange a
              private trek tailored to your dates.
            </p>
          </div>

          <div
            role="group"
            aria-label="Departure type"
            className="inline-flex rounded-lg border border-[#e3ddd3] bg-white p-1 self-start lg:self-auto"
          >
            <button
              type="button"
              onClick={() => setMode("group")}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                mode === "group"
                  ? "bg-[#0f2e21] text-white"
                  : "text-[#3c4d45] hover:text-[#0f2e21]"
              }`}
            >
              <CalendarDays className="w-4 h-4" strokeWidth={1.6} />
              <span>Group departures</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("private")}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                mode === "private"
                  ? "bg-[#0f2e21] text-white"
                  : "text-[#3c4d45] hover:text-[#0f2e21]"
              }`}
            >
              <Users className="w-4 h-4" strokeWidth={1.6} />
              <span>Private trek</span>
            </button>
          </div>
        </div>

        {/* Quick Filters Strip */}
        <div className="rounded-xl border border-[#e3ddd3] bg-white p-4 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#64746c] block">
              Region
            </span>
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="w-full rounded-lg border border-[#e3ddd3] bg-[#f8f6f2] px-3 py-2 text-sm text-[#0f2e21] focus:outline-none focus:border-[#0f2e21]"
            >
              {REGION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#64746c] block">
              Duration
            </span>
            <select
              value={durationFilter}
              onChange={(e) =>
                setDurationFilter(e.target.value as DurationFilter)
              }
              className="w-full rounded-lg border border-[#e3ddd3] bg-[#f8f6f2] px-3 py-2 text-sm text-[#0f2e21] focus:outline-none focus:border-[#0f2e21]"
            >
              <option value="all">Any duration</option>
              <option value="short">Up to 8 days</option>
              <option value="medium">9 to 14 days</option>
              <option value="long">15+ days</option>
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#64746c] block">
              Difficulty
            </span>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="w-full rounded-lg border border-[#e3ddd3] bg-[#f8f6f2] px-3 py-2 text-sm text-[#0f2e21] focus:outline-none focus:border-[#0f2e21]"
            >
              {DIFFICULTY_OPTIONS.map((diff) => (
                <option key={diff} value={diff}>
                  {diff === "All" ? "Any difficulty" : diff}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Departures Table */}
        <div className="rounded-xl border border-[#e3ddd3] bg-white overflow-hidden">
          {rows.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[720px]">
                <thead>
                  <tr className="border-b border-[#e3ddd3] bg-[#f8f6f2]/60 text-xs font-medium text-[#64746c]">
                    <th className="py-3.5 px-5">Route</th>
                    <th className="py-3.5 px-4">
                      {mode === "group" ? "Departure window" : "Schedule"}
                    </th>
                    <th className="py-3.5 px-4">Duration &amp; altitude</th>
                    <th className="py-3.5 px-4">Difficulty</th>
                    <th className="py-3.5 px-4">Price</th>
                    <th className="py-3.5 px-5 text-right">Booking</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efeae0] text-sm">
                  {rows.map((row) => (
                    <tr
                      key={row.key}
                      className="hover:bg-[#f8f6f2]/70 transition-colors"
                    >
                      <td className="py-4 px-5">
                        <Link
                          href={`/destinations/${row.tripSlug}`}
                          className="font-medium text-[#0f2e21] hover:text-[#b85006] transition-colors block"
                        >
                          {row.tripName}
                        </Link>
                        <span className="text-xs text-[#64746c]">
                          {row.area}
                        </span>
                      </td>

                      <td className="py-4 px-4 text-[#0f2e21] tabular-nums">
                        <div className="font-medium">{row.dateLabel}</div>
                        <div className="text-xs text-[#1f6e91]">
                          {row.availabilityLabel}
                        </div>
                      </td>

                      <td className="py-4 px-4 text-[#3c4d45] tabular-nums">
                        {row.days} days
                        {row.maxAltitude > 0
                          ? ` · ${row.maxAltitude.toLocaleString("en-US")} m`
                          : ""}
                      </td>

                      <td className="py-4 px-4 text-[#3c4d45]">
                        {row.difficulty}
                      </td>

                      <td className="py-4 px-4 font-semibold text-[#0f2e21] tabular-nums">
                        {row.priceLabel}
                      </td>

                      <td className="py-4 px-5 text-right">
                        <Link
                          href={`/destinations/${row.tripSlug}#book`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#b85006] hover:bg-[#9a4104] text-white px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap"
                        >
                          <span>
                            {mode === "group" ? "Book seat" : "Request dates"}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm text-[#3c4d45]">
                No routes matched the selected filters. Reset filters or request
                a custom itinerary for your dates.
              </p>
              <button
                type="button"
                onClick={() => {
                  setRegionFilter("all");
                  setDurationFilter("all");
                  setDifficultyFilter("All");
                }}
                className="inline-flex items-center justify-center rounded-lg border border-[#e3ddd3] px-4 py-2 text-xs font-medium text-[#0f2e21] hover:border-[#0f2e21] cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
