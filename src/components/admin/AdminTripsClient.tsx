"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Copy,
  Edit3,
  Globe2,
  Layers,
  Mountain,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import { formatTripTariffLabel } from "@/lib/booking";
import type { TripPriceTierDTO } from "@/lib/types";
import AdminShell, { type AdminIdentityDTO } from "./AdminShell";

export interface AdminTripRowDTO {
  id: string;
  slug: string;
  name: string;
  country: string;
  categories: string[];
  region: string | null;
  area: string;
  image: string;
  days: number;
  maxAltitude: number;
  difficulty: string;
  price: number;
  priceUsd: number | null;
  priceOnRequest?: boolean;
  priceTiers?: TripPriceTierDTO[];
  groupMax: number;
  isPublished: boolean;
  isFeatured: boolean;
  isTopTrek?: boolean;
  featuredOrder: number;
  updatedAt: string;
  _count: {
    itinerary: number;
    departures: number;
    bookings: number;
    faqs?: number;
    reviews?: number;
  };
}

interface CountryOption {
  id: string;
  slug: string;
  name: string;
  isActive: boolean;
}

interface CategoryOption {
  id: string;
  slug: string;
  name: string;
  groupByRegion: boolean;
  isActive: boolean;
}

interface RegionOption {
  id: string;
  slug: string;
  name: string;
  countrySlug: string;
  isActive: boolean;
}

export default function AdminTripsClient({
  admin,
  permissions,
  canWrite,
  initialTrips,
  countries,
  categories,
  regions,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  canWrite: boolean;
  initialTrips: AdminTripRowDTO[];
  countries: CountryOption[];
  categories: CategoryOption[];
  regions: RegionOption[];
}) {
  const router = useRouter();
  const [trips, setTrips] = useState(initialTrips);
  const [q, setQ] = useState("");
  const [countryFilter, setCountryFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "published" | "draft" | "bestsellers"
  >("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
    editId?: string;
  } | null>(null);

  const filteredTrips = useMemo(() => {
    const query = q.trim().toLowerCase();
    const list = trips.filter((t) => {
      if (countryFilter !== "all" && t.country !== countryFilter) return false;
      if (categoryFilter !== "all" && !t.categories.includes(categoryFilter)) {
        return false;
      }
      if (statusFilter === "published" && !t.isPublished) return false;
      if (statusFilter === "draft" && t.isPublished) return false;
      if (statusFilter === "bestsellers" && !t.isTopTrek && !t.isFeatured) {
        return false;
      }
      if (
        query &&
        !`${t.name} ${t.slug} ${t.area} ${t.country}`.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });

    if (statusFilter === "bestsellers") {
      return [...list].sort((a, b) => {
        if (Boolean(a.isTopTrek) !== Boolean(b.isTopTrek)) {
          return a.isTopTrek ? -1 : 1;
        }
        if (a.isFeatured !== b.isFeatured) {
          return a.isFeatured ? -1 : 1;
        }
        const rankA = a.featuredOrder > 0 ? a.featuredOrder : 999;
        const rankB = b.featuredOrder > 0 ? b.featuredOrder : 999;
        if (rankA !== rankB) return rankA - rankB;
        return a.name.localeCompare(b.name);
      });
    }

    return list;
  }, [trips, q, countryFilter, categoryFilter, statusFilter]);

  const countryNameMap = useMemo(
    () => new Map(countries.map((c) => [c.slug, c.name])),
    [countries]
  );
  const categoryNameMap = useMemo(
    () => new Map(categories.map((c) => [c.slug, c.name])),
    [categories]
  );
  const regionNameMap = useMemo(
    () => new Map(regions.map((r) => [r.slug, r.name])),
    [regions]
  );

  async function reloadTrips() {
    const res = await authFetch("/api/admin/trips", { cache: "no-store" });
    const json = (await res.json()) as {
      ok: boolean;
      trips?: AdminTripRowDTO[];
    };
    if (res.ok && json.ok && json.trips) {
      setTrips(json.trips);
    }
    router.refresh();
  }

  async function handleQuickPatch(
    id: string,
    patch: {
      isPublished?: boolean;
      isFeatured?: boolean;
      isTopTrek?: boolean;
      featuredOrder?: number;
    }
  ) {
    if (!canWrite) return;
    setBusyId(id);
    setStatusMsg(null);
    try {
      const res = await authFetch(`/api/admin/trips/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg({
          type: "err",
          text: json.error || "Unable to update trip flags.",
        });
        return;
      }
      await reloadTrips();
    } catch {
      setStatusMsg({ type: "err", text: "Network error updating trip." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDuplicateTrip(id: string, name: string) {
    if (!canWrite) return;
    setBusyId(id);
    setStatusMsg(null);
    try {
      const res = await authFetch(`/api/admin/trips/${id}/duplicate`, {
        method: "POST",
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        trip?: { id: string; name: string };
      };
      if (!res.ok || !json.ok || !json.trip) {
        setStatusMsg({
          type: "err",
          text: json.error || `Unable to duplicate "${name}".`,
        });
        return;
      }
      await reloadTrips();
      setStatusMsg({
        type: "ok",
        text: `Created draft copy "${json.trip.name}".`,
        editId: json.trip.id,
      });
    } catch {
      setStatusMsg({ type: "err", text: "Network error duplicating trip." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteTrip(id: string, name: string) {
    if (!canWrite) return;
    if (!window.confirm(`Delete "${name}" permanently?`)) return;
    setBusyId(id);
    setStatusMsg(null);
    try {
      const res = await authFetch(`/api/admin/trips/${id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg({
          type: "err",
          text: json.error || "Unable to delete trip.",
        });
        return;
      }
      await reloadTrips();
      setStatusMsg({ type: "ok", text: `Deleted "${name}".` });
    } catch {
      setStatusMsg({ type: "err", text: "Network error deleting trip." });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Trips & Packages"
      subtitle="Publish expeditions, manage photos & route maps, edit itineraries, inclusions, fixed dates, FAQs, and guest reviews."
      actions={
        <>
          <Link
            href="/admin/taxonomy"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2dfd7] bg-white px-4 py-2 text-sm font-medium text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e] transition-colors"
          >
            <Globe2 className="h-4 w-4 text-[#f7841e]" />
            <span>Countries &amp; Regions</span>
          </Link>
          <Link
            href="/admin/categories"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2dfd7] bg-white px-4 py-2 text-sm font-medium text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e] transition-colors"
          >
            <Layers className="h-4 w-4 text-[#f7841e]" />
            <span>Categories</span>
          </Link>
          {canWrite && (
            <>
              <Link
                href="/admin/bot"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#f7841e]/40 bg-[#fff7ef] hover:bg-[#fde9d4] px-4 py-2 text-sm font-semibold text-[#d4660c] transition-colors"
              >
                <Sparkles className="h-4 w-4" />
                <span>KUSHAL&apos;S BOT</span>
              </Link>
              <Link
                href="/admin/trips/new"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#f7841e] hover:bg-[#de7110] px-4 py-2 text-sm font-semibold text-white transition-colors shadow-xs"
              >
                <Plus className="h-4 w-4" />
                <span>New Trip</span>
              </Link>
            </>
          )}
        </>
      }
    >
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#e2dfd7] bg-white p-4 shadow-xs">
        <label className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4e5e56]/75" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search trip name, slug, or area..."
            className="w-full rounded-none border border-[#d2cec4] bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#102019] placeholder:text-[#4e5e56]/75 focus:border-[#f7841e] focus:outline-none focus:ring-2 focus:ring-[#f7841e]/15"
          />
        </label>

        <select
          aria-label="Filter by country"
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          className="rounded-none border border-[#d2cec4] bg-white px-3.5 py-2.5 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
        >
          <option value="all">All Countries ({trips.length})</option>
          {countries.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-none border border-[#d2cec4] bg-white px-3.5 py-2.5 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(
              e.target.value as "all" | "published" | "draft" | "bestsellers"
            )
          }
          className="rounded-none border border-[#d2cec4] bg-white px-3.5 py-2.5 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published Only</option>
          <option value="draft">Drafts Only</option>
          <option value="bestsellers">Best Sellers (Homepage Order)</option>
        </select>
      </div>

      {statusMsg && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-3 ${
            statusMsg.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span>{statusMsg.text}</span>
            {statusMsg.editId && (
              <Link
                href={`/admin/trips/${statusMsg.editId}`}
                className="font-semibold text-[#f7841e] underline hover:text-[#de7110]"
              >
                Edit Copy →
              </Link>
            )}
          </div>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="text-[#4e5e56] hover:text-slate-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Trips Table */}
      <section className="rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#e2dfd7] text-xs font-semibold uppercase tracking-wider text-[#4e5e56]">
                <th className="pb-3 pr-4">Trip</th>
                <th className="pb-3 pr-4">Country / Region</th>
                <th className="pb-3 pr-4">Categories</th>
                <th className="pb-3 pr-4">Specs &amp; Content</th>
                <th className="pb-3 pr-4">Tariff</th>
                <th className="pb-3 pr-4">Visibility</th>
                <th className="pb-3 pr-4">Homepage &amp; Order</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eae6dd]">
              {filteredTrips.map((t) => (
                <tr key={t.id} className="hover:bg-[#f7f6f2]/70">
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={t.image}
                        alt={t.name}
                        className="h-11 w-16 rounded-lg object-cover border border-[#e2dfd7] shrink-0"
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/admin/trips/${t.id}`}
                          className="font-semibold text-[#102019] hover:text-[#f7841e] truncate max-w-[230px] block"
                        >
                          {t.name}
                        </Link>
                        <Link
                          href={`/destinations/${t.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 font-mono text-xs text-[#f7841e] hover:underline"
                        >
                          <span>/{t.slug}</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 pr-4">
                    <p className="text-[#102019] font-medium">
                      {countryNameMap.get(t.country) ?? t.country}
                    </p>
                    <p className="text-xs text-[#4e5e56]">
                      {t.region
                        ? regionNameMap.get(t.region) ?? t.region
                        : t.area}
                    </p>
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="flex flex-wrap gap-1.5 max-w-[210px]">
                      {t.categories.length > 0 ? (
                        t.categories.map((catSlug) => (
                          <span
                            key={catSlug}
                            className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-[#f7841e] whitespace-nowrap"
                          >
                            {categoryNameMap.get(catSlug) ?? catSlug}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-[#4e5e56]/75 italic">
                          None
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-[#102019] tabular-nums whitespace-nowrap">
                    <span className="font-semibold">
                      {t.days}d · {t.maxAltitude.toLocaleString("en-US")}m
                    </span>
                    <span className="block text-xs text-[#4e5e56] mt-0.5">
                      {t._count.itinerary} days · {t._count.faqs ?? 0} FAQs ·{" "}
                      {t._count.reviews ?? 0} reviews
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 font-semibold text-[#f7841e] tabular-nums whitespace-nowrap">
                    {formatTripTariffLabel({
                      price: t.price,
                      priceUsd: t.priceUsd,
                      priceOnRequest: t.priceOnRequest,
                      priceTiers: t.priceTiers,
                    })}
                  </td>
                  <td className="py-3.5 pr-4">
                    <button
                      type="button"
                      disabled={!canWrite || busyId === t.id}
                      onClick={() =>
                        handleQuickPatch(t.id, { isPublished: !t.isPublished })
                      }
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                        t.isPublished
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-[#e2dfd7] bg-[#f2efe9] text-[#4e5e56]"
                      }`}
                    >
                      {t.isPublished ? "PUBLISHED" : "DRAFT"}
                    </button>
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!canWrite || busyId === t.id}
                        onClick={() =>
                          handleQuickPatch(t.id, { isFeatured: !t.isFeatured })
                        }
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                          t.isFeatured
                            ? "border-[#f7841e]/25 bg-[#fff4ea] text-[#de7110]"
                            : "border-[#e2dfd7] bg-[#f7f6f2] text-[#4e5e56]"
                        }`}
                      >
                        <Star className="h-3 w-3" />
                        <span>{t.isFeatured ? "FEATURED" : "Standard"}</span>
                      </button>

                      <button
                        type="button"
                        disabled={!canWrite || busyId === t.id}
                        onClick={() =>
                          handleQuickPatch(t.id, { isTopTrek: !t.isTopTrek })
                        }
                        title="Prioritize in Our Best-Selling Packages on homepage"
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                          t.isTopTrek
                            ? "border-emerald-200 bg-emerald-50 text-[#f7841e]"
                            : "border-[#e2dfd7] bg-[#f7f6f2] text-[#4e5e56]"
                        }`}
                      >
                        <Mountain className="h-3 w-3" />
                        <span>Best Seller</span>
                      </button>

                      <label
                        title="Homepage display order (1, 2, 3…; 0 = auto)"
                        className="inline-flex items-center gap-1 rounded-full border border-[#e2dfd7] bg-white px-2 py-0.5 text-[11px] font-medium text-[#4e5e56]"
                      >
                        <span>#</span>
                        <input
                          key={`${t.id}-${t.featuredOrder}`}
                          type="number"
                          min={0}
                          max={999}
                          disabled={!canWrite || busyId === t.id}
                          defaultValue={t.featuredOrder}
                          onBlur={(e) => {
                            const parsed = Number.parseInt(e.target.value, 10);
                            if (Number.isNaN(parsed)) return;
                            const clamped = Math.max(0, Math.min(999, parsed));
                            if (clamped !== t.featuredOrder) {
                              void handleQuickPatch(t.id, {
                                featuredOrder: clamped,
                              });
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.currentTarget.blur();
                            }
                          }}
                          aria-label={`Homepage display order for ${t.name}`}
                          className="rounded-none w-10 bg-transparent font-mono text-xs font-semibold text-[#102019] focus:outline-none text-center tabular-nums"
                        />
                      </label>
                    </div>
                  </td>
                  <td className="py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/admin/trips/${t.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#e2dfd7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>{canWrite ? "Edit" : "View"}</span>
                      </Link>
                      {canWrite && (
                        <>
                          <button
                            type="button"
                            disabled={busyId === t.id}
                            onClick={() => void handleDuplicateTrip(t.id, t.name)}
                            title="Duplicate trip as draft"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#e2dfd7] bg-white px-2.5 py-1.5 text-xs text-[#f7841e] hover:border-[#f7841e] cursor-pointer disabled:opacity-50"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={busyId === t.id}
                            onClick={() => void handleDeleteTrip(t.id, t.name)}
                            title="Delete trip"
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredTrips.length === 0 && (
            <p className="py-12 text-center text-sm text-[#4e5e56]">
              No trips match the active search or filters.
            </p>
          )}
        </div>
      </section>
    </AdminShell>
  );
}
