"use client";

import { ArrowUpRight, Heart, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SafeImage } from "@/components/ui/SafeImage";
import { formatTripTariffLabel } from "@/lib/booking";
import {
  SAVED_TRIPS_EVENT,
  SAVED_TRIPS_STORAGE_KEY,
  toggleSavedTripSlug,
  useSavedTripSlugs,
} from "@/lib/trip-client-store";
import type { NavTripDTO } from "@/lib/types";
import { useModalFocusTrap } from "@/lib/use-modal-focus-trap";

export default function SavedTripsDrawer({
  navTrips = [],
  usdExchangeRate,
  lightOnDark = false,
}: {
  navTrips?: NavTripDTO[];
  usdExchangeRate?: number;
  lightOnDark?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const savedSlugs = useSavedTripSlugs();

  const closeDrawer = useCallback(() => setIsOpen(false), []);
  useModalFocusTrap(isOpen, drawerRef, closeDrawer);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener("nft:open-saved-trips", handleOpen);
    return () => window.removeEventListener("nft:open-saved-trips", handleOpen);
  }, []);

  const savedTrips = useMemo(() => {
    const bySlug = new Map(navTrips.map((t) => [t.slug, t]));
    return savedSlugs
      .map((slug) => bySlug.get(slug))
      .filter((t): t is NavTripDTO => Boolean(t));
  }, [navTrips, savedSlugs]);

  const clearAllSaved = () => {
    try {
      window.localStorage.setItem(SAVED_TRIPS_STORAGE_KEY, "[]");
      window.dispatchEvent(new Event(SAVED_TRIPS_EVENT));
    } catch {}
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`Saved trips (${savedTrips.length})`}
        title="View saved trips"
        className={`relative hidden lg:inline-flex h-9 shrink-0 items-center justify-center rounded-md border px-2.5 gap-1.5 transition-colors cursor-pointer ${
          lightOnDark
            ? "border-white/25 bg-white/12 text-white hover:bg-white/22 hover:border-white/40"
            : "border-[#e3ddd3] bg-[#faf8f4] text-[#374151] hover:border-[#f7841e]/60 hover:bg-white hover:text-[#102019]"
        }`}
      >
        <Heart
          className={`h-4 w-4 shrink-0 ${
            savedTrips.length > 0 ? "fill-[#f7841e] text-[#f7841e]" : ""
          }`}
          aria-hidden="true"
        />
        {savedTrips.length > 0 && (
          <span className="text-[11.5px] font-bold tabular-nums leading-none">
            {savedTrips.length}
          </span>
        )}
      </button>

      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex justify-end bg-[#091e15]/60 backdrop-blur-xs"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeDrawer();
            }}
          >
            <aside
              ref={drawerRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-labelledby="saved-trips-title"
              className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-[#e3ddd3] focus:outline-none"
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-3 border-b border-[#e3ddd3] px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#fff7ef] text-[#f7841e]">
                    <Heart className="h-4.5 w-4.5 fill-[#f7841e]" aria-hidden="true" />
                  </span>
                  <div>
                    <h2
                      id="saved-trips-title"
                      className="font-heading text-lg font-bold text-[#102019]"
                    >
                      Saved Trips ({savedTrips.length})
                    </h2>
                    <p className="text-xs text-[#6b665f]">
                      Shortlisted routes saved on this device
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close saved trips"
                  className="grid h-8 w-8 place-items-center rounded-full border border-[#e3ddd3] text-[#57534e] hover:border-[#102019] hover:text-[#102019] transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                {savedTrips.length > 0 ? (
                  savedTrips.map((trip) => (
                    <div
                      key={trip.slug}
                      className="flex items-center gap-3 rounded-xl border border-[#e7e3dc] bg-[#faf9f6] p-2.5 hover:border-[#f7841e]/50 transition-colors"
                    >
                      <Link
                        href={`/destinations/${trip.slug}`}
                        onClick={closeDrawer}
                        className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[#e3ddd3] bg-white"
                      >
                        <SafeImage
                          src={trip.image}
                          alt={trip.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/destinations/${trip.slug}`}
                          onClick={closeDrawer}
                          className="block truncate text-sm font-semibold text-[#102019] hover:text-[#f7841e]"
                        >
                          {trip.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#6b665f] truncate">
                          {trip.days} {trip.days === 1 ? "day" : "days"}
                          {trip.maxAltitude > 0
                            ? ` · ${trip.maxAltitude.toLocaleString("en-US")} m`
                            : ""}
                          {` · ${formatTripTariffLabel(trip, {
                            prefix: "From ",
                            exchangeRate: usdExchangeRate,
                          })}`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSavedTripSlug(trip.slug)}
                        aria-label={`Remove ${trip.name} from saved trips`}
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[#6b665f] hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="py-16 px-4 text-center">
                    <Heart
                      className="mx-auto h-9 w-9 text-[#d6d0c4]"
                      aria-hidden="true"
                    />
                    <p className="mt-3 text-sm font-semibold text-[#102019]">
                      No saved trips yet
                    </p>
                    <p className="mt-1 text-xs text-[#6b665f] max-w-xs mx-auto">
                      Tap the heart icon on any trek or tour card to shortlist it here for easy comparison.
                    </p>
                    <Link
                      href="/destinations"
                      onClick={closeDrawer}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#f7841e] hover:bg-[#de7110] px-4 py-2 text-xs font-semibold text-white"
                    >
                      <span>Explore Destinations</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Footer */}
              {savedTrips.length > 0 && (
                <div className="flex items-center justify-between gap-3 border-t border-[#e3ddd3] bg-[#faf8f4] px-5 py-3.5">
                  <button
                    type="button"
                    onClick={clearAllSaved}
                    className="text-xs font-medium text-[#6b665f] hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    Clear all
                  </button>
                  <Link
                    href="/destinations?saved=1"
                    onClick={closeDrawer}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#102019] hover:bg-[#1d3a2d] px-4 py-2 text-xs font-semibold text-white transition-colors"
                  >
                    <span>Filter in Destinations</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </aside>
          </div>,
          document.body
        )}
    </>
  );
}
