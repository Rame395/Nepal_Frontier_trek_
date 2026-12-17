"use client";

import Link from "next/link";
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Mail,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { TripDTO } from "@/lib/types";
import { bookingTotal, clampTravellers, formatUsd, nprToUsd } from "@/lib/booking";
import { resolveTierPrice } from "@/lib/weather-locations";
import {
  getStoredUtmParams,
  trackBeginBooking,
  trackGenerateLead,
  trackWhatsAppClick,
} from "@/lib/analytics";
import { authFetch } from "@/lib/auth/client";
import { HoneypotField } from "@/components/auth/HoneypotField";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

const emptySubscribe = () => () => {};
let cachedClientDay: string | null = null;

function getClientDaySnapshot(): string {
  if (!cachedClientDay) {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    cachedClientDay = `${y}-${m}-${d}`;
  }
  return cachedClientDay;
}

function getServerDaySnapshot(): string | null {
  return null;
}

function toIsoDate(year: number, month0: number, day: number): string {
  return `${year}-${String(month0 + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function parseIsoParts(iso: string): { year: number; month0: number; day: number } {
  const [y, m, d] = iso.split("-").map(Number);
  return {
    year: y || 2026,
    month0: (m || 1) - 1,
    day: d || 1,
  };
}

function fmtDisplayDate(iso: string): string {
  const { year, month0, day } = parseIsoParts(iso);
  return new Date(year, month0, day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function toUtcDate(iso: string): Date {
  const { year, month0, day } = parseIsoParts(iso);
  return new Date(Date.UTC(year, month0, day));
}

export function BookingPanel({
  trip,
  whatsappNumber,
  contactEmail,
  usdExchangeRate,
}: {
  trip: TripDTO;
  whatsappNumber?: string;
  contactEmail?: string;
  usdExchangeRate?: number;
}) {
  return (
    <BookingPanelInner
      key={trip.slug}
      trip={trip}
      whatsappNumber={whatsappNumber}
      contactEmail={contactEmail}
      usdExchangeRate={usdExchangeRate}
    />
  );
}

function BookingPanelInner({
  trip,
  whatsappNumber,
  contactEmail,
  usdExchangeRate,
}: {
  trip: TripDTO;
  whatsappNumber?: string;
  contactEmail?: string;
  usdExchangeRate?: number;
}) {
  const clientDay = useSyncExternalStore(
    emptySubscribe,
    getClientDaySnapshot,
    getServerDaySnapshot
  );

  const todayIso = clientDay ?? "2026-01-01";
  const todayParts = useMemo(() => parseIsoParts(todayIso), [todayIso]);

  const dbDepartures = useMemo(() => {
    return (trip.departures || [])
      .filter((d) => d.status !== "CANCELLED" && d.status !== "SOLD_OUT")
      .map((d) => ({
        isoDate: d.startDate.slice(0, 10),
        priceOverride: d.priceOverride ?? null,
      }));
  }, [trip.departures]);

  const [selectedDateIso, setSelectedDateIso] = useState<string | null>(null);
  const activeDateIso = selectedDateIso ?? clientDay;

  const [calendarOpen, setCalendarOpen] = useState(false);
  const [viewYear, setViewYear] = useState<number>(() => todayParts.year);
  const [viewMonth, setViewMonth] = useState<number>(() => todayParts.month0);
  const calendarContainerRef = useRef<HTMLDivElement>(null);

  const maxGroupCapacity = useMemo(
    () =>
      Math.max(
        trip.groupMax,
        ...(trip.priceTiers || []).map((t) => t.maxGroup)
      ),
    [trip.groupMax, trip.priceTiers]
  );

  const [travellers, setTravellers] = useState(() =>
    clampTravellers(1, maxGroupCapacity)
  );
  const [step, setStep] = useState<"quote" | "inquiry" | "inquiry_done">(
    "quote"
  );
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    notes: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState("");
  const [website, setWebsite] = useState("");

  useEffect(() => {
    function handleBookingAction(e: Event) {
      const detail = (
        e as CustomEvent<{ isoDate?: string; openCalendar?: boolean }>
      ).detail;
      if (!detail) return;
      setStep("quote");
      if (detail.isoDate) {
        setSelectedDateIso(detail.isoDate);
        const parts = parseIsoParts(detail.isoDate);
        setViewYear(parts.year);
        setViewMonth(parts.month0);
      }
      if (detail.openCalendar !== undefined) {
        setCalendarOpen(detail.openCalendar);
      }
    }
    window.addEventListener("nft:booking-action", handleBookingAction);
    return () =>
      window.removeEventListener("nft:booking-action", handleBookingAction);
  }, []);

  useEffect(() => {
    if (!calendarOpen) return;
    function handleOutside(e: MouseEvent) {
      if (
        calendarContainerRef.current &&
        !calendarContainerRef.current.contains(e.target as Node)
      ) {
        setCalendarOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setCalendarOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [calendarOpen]);

  const matchedDeparture = activeDateIso
    ? dbDepartures.find((d) => d.isoDate === activeDateIso) ?? null
    : null;
  const tierResult = useMemo(
    () => resolveTierPrice(trip.price, trip.priceTiers || [], travellers),
    [trip.price, trip.priceTiers, travellers]
  );
  const activeUnitPrice = matchedDeparture?.priceOverride
    ? nprToUsd(matchedDeparture.priceOverride, null, usdExchangeRate)
    : nprToUsd(
        tierResult.price,
        tierResult.priceUsd ?? (tierResult.matchedTier ? null : trip.priceUsd),
        usdExchangeRate
      );
  const hasGroupDiscount =
    !matchedDeparture?.priceOverride &&
    Boolean(tierResult.matchedTier) &&
    tierResult.price < trip.price;
  const total = bookingTotal(activeUnitPrice, travellers, maxGroupCapacity);

  const minYear = todayParts.year;
  const maxYear = todayParts.year + 3;
  const yearOptions = useMemo(
    () => [minYear, minYear + 1, minYear + 2, maxYear],
    [minYear, maxYear]
  );

  const isPrevMonthDisabled =
    viewYear < minYear ||
    (viewYear === minYear && viewMonth <= todayParts.month0);
  const isNextMonthDisabled = viewYear > maxYear || (viewYear === maxYear && viewMonth >= 11);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number; iso: string } | null> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({ day, iso: toIsoDate(viewYear, viewMonth, day) });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const cleanEmail = useMemo(() => {
    const raw = (contactEmail || "").trim();
    if (
      !raw ||
      raw === "info@nepalfrontiertrek.com" ||
      /brothersholidays/i.test(raw)
    ) {
      return "info@nepalfrontiertreks.com";
    }
    return raw;
  }, [contactEmail]);

  const cleanWhatsapp = useMemo(() => {
    const raw = (whatsappNumber || "").replace(/[^0-9]/g, "");
    if (!raw || raw === "9779800000000") return "9779849762294";
    return raw;
  }, [whatsappNumber]);

  const whatsappHref = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    `Hi Nepal Frontier Treks, I have a question about ${trip.name}.`
  )}`;

  const handleToggleCalendar = () => {
    if (!calendarOpen) {
      const targetIso = activeDateIso ?? todayIso;
      const parts = parseIsoParts(targetIso);
      setViewYear(parts.year);
      setViewMonth(parts.month0);
    }
    setCalendarOpen((prev) => !prev);
  };

  const handlePrevMonth = () => {
    if (isPrevMonthDisabled) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (isNextMonthDisabled) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleYearChange = (nextYear: number) => {
    setViewYear(nextYear);
    if (nextYear === minYear && viewMonth < todayParts.month0) {
      setViewMonth(todayParts.month0);
    }
  };

  const isPriceOnRequest = Boolean(trip.priceOnRequest);
  const formattedSelectedDate = activeDateIso
    ? fmtDisplayDate(activeDateIso)
    : "Flexible Dates";

  const whatsappBookingHref = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    isPriceOnRequest
      ? `Hi Nepal Frontier Treks, I would like to request a quote for ${trip.name} (${trip.days} ${
          trip.days === 1 ? "Day" : "Days"
        }).\n• Departure Date: ${formattedSelectedDate}\n• Travellers: ${travellers}\n• Tariff: Price on request\nPlease share available options and pricing.`
      : `Hi Nepal Frontier Treks, I would like to book ${trip.name} (${trip.days} ${
          trip.days === 1 ? "Day" : "Days"
        }).\n• Departure Date: ${formattedSelectedDate}\n• Travellers: ${travellers}\n• Rate: ${formatUsd(
          activeUnitPrice
        )}/person\n• Total Quote: ${formatUsd(
          total
        )}\nPlease confirm availability and booking steps.`
  )}`;

  const emailEnquiryHref = `mailto:${cleanEmail}?subject=${encodeURIComponent(
    `Trip enquiry: ${trip.name} (${formattedSelectedDate})`
  )}&body=${encodeURIComponent(
    isPriceOnRequest
      ? `Hi Nepal Frontier Treks Team,\n\nI would like to request a quote for ${
          trip.name
        } (${trip.days} ${
          trip.days === 1 ? "Day" : "Days"
        }).\n\n• Preferred departure: ${formattedSelectedDate}\n• Travellers: ${travellers}\n• Tariff: Price on request\n\nPlease share pricing and next steps.`
      : `Hi Nepal Frontier Treks Team,\n\nI would like to learn more about ${
          trip.name
        } (${trip.days} ${
          trip.days === 1 ? "Day" : "Days"
        }).\n\n• Preferred departure: ${formattedSelectedDate}\n• Travellers: ${travellers}\n• Estimated total: ${formatUsd(
          total
        )} (${formatUsd(
          activeUnitPrice
        )}/person)\n\nPlease confirm availability and next steps.`
  )}`;

  const handleOpenInquiry = () => {
    setCalendarOpen(false);
    setErrors({});
    setSubmitError("");
    setStep("inquiry");
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.name || form.name.trim().length < 2) {
      errs.name = "Please enter your full name";
    }
    if (
      !form.email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      errs.email = "Please enter a valid email address";
    }
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    setSubmitError("");
    setSubmitting(true);

    try {
      const utm = getStoredUtmParams();
      const res = await authFetch("/api/inquiries", {
        method: "POST",
        body: JSON.stringify({
          type: "TRIP_INQUIRY",
          fullName: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || null,
          whatsapp: form.phone.trim() || null,
          routeName: trip.name,
          tripSlug: trip.slug,
          preferredDate: activeDateIso
            ? toUtcDate(activeDateIso).toISOString()
            : null,
          groupSize: travellers,
          message: form.notes.trim() || null,
          sourcePage: `/destinations/${trip.slug}`,
          website,
          ...utm,
        }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        reference?: string;
        error?: string;
      };

      if (!res.ok || !json.ok || !json.reference) {
        setSubmitError(
          json.error || "Unable to send your enquiry right now."
        );
        return;
      }

      setReference(json.reference);
      trackGenerateLead({
        leadType: "trip_inquiry",
        interest: trip.name,
        sourcePage: `/destinations/${trip.slug}`,
      });
      setStep("inquiry_done");
    } catch {
      setSubmitError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      id="book"
      className="scroll-mt-24 rounded-[16px] border border-[#e3ddd3] bg-white shadow-[0_10px_30px_-10px_rgba(16,32,25,0.12)] text-[#102019] font-sans"
    >
      {/* Top Header */}
      <div className="rounded-t-[16px] bg-[#091e15] px-6 py-5 flex items-center justify-between gap-3 text-white">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-white">
            Start Booking
          </h2>
          <p className="mt-1 text-xs text-white/70">
            Choose your date and group size. Our team will confirm availability
            on WhatsApp.
          </p>
        </div>
        <span className="rounded-[8px] bg-[#f7841e]/20 border border-[#f7841e]/40 px-2.5 py-1 text-xs font-semibold text-[#f7841e] tabular-nums shrink-0">
          {trip.days} {trip.days === 1 ? "Day" : "Days"}
        </span>
      </div>

      {step === "quote" && (
        <div className="p-6 space-y-5">
          {/* Departure Date Calendar Picker */}
          <div ref={calendarContainerRef} className="relative">
            <label
              htmlFor="booking-departure-trigger"
              className="block text-sm font-medium text-[#57534e] mb-2"
            >
              Departure Date
            </label>
            <button
              id="booking-departure-trigger"
              type="button"
              aria-expanded={calendarOpen}
              aria-haspopup="dialog"
              onClick={handleToggleCalendar}
              className={`w-full rounded-[10px] border bg-white px-4 py-3 text-[15px] font-medium text-[#102019] flex items-center justify-between transition-colors cursor-pointer ${
                calendarOpen
                  ? "border-[#f7841e] ring-2 ring-[#f7841e]/15"
                  : "border-slate-300 hover:border-[#f7841e]/60"
              }`}
            >
              <span>
                {activeDateIso ? fmtDisplayDate(activeDateIso) : "Select date"}
              </span>
              <Calendar className="h-4 w-4 text-[#f7841e] shrink-0" />
            </button>

            {calendarOpen && (
              <div
                role="dialog"
                aria-label="Choose departure date"
                className="absolute left-0 top-full mt-2 z-50 w-[296px] max-w-full rounded-[14px] border border-[#e3ddd3] bg-white p-4 shadow-[0_16px_40px_-10px_rgba(16,75,135,0.2)]"
              >
                {/* Calendar Month / Year Header */}
                <div className="flex items-center justify-between gap-1.5 mb-3">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    disabled={isPrevMonthDisabled}
                    aria-label="Previous month"
                    className="grid h-8 w-8 place-items-center rounded-full text-[#57534e] hover:bg-slate-100 hover:text-[#f7841e] disabled:opacity-30 cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <div className="flex items-center gap-1">
                    <select
                      aria-label="Month"
                      value={viewMonth}
                      onChange={(e) => setViewMonth(Number(e.target.value))}
                      className="rounded-[8px] border border-transparent bg-transparent px-1.5 py-1 text-sm font-semibold text-[#102019] hover:bg-slate-100 focus:border-[#f7841e] focus:outline-none cursor-pointer"
                    >
                      {MONTH_NAMES.map((name, idx) => {
                        const isPastMonth =
                          viewYear === minYear && idx < todayParts.month0;
                        return (
                          <option
                            key={name}
                            value={idx}
                            disabled={isPastMonth}
                          >
                            {name}
                          </option>
                        );
                      })}
                    </select>

                    <select
                      aria-label="Year"
                      value={viewYear}
                      onChange={(e) => handleYearChange(Number(e.target.value))}
                      className="rounded-[8px] border border-transparent bg-transparent px-1.5 py-1 text-sm font-semibold text-[#102019] hover:bg-slate-100 focus:border-[#f7841e] focus:outline-none cursor-pointer tabular-nums"
                    >
                      {yearOptions.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextMonth}
                    disabled={isNextMonthDisabled}
                    aria-label="Next month"
                    className="grid h-8 w-8 place-items-center rounded-full text-[#57534e] hover:bg-slate-100 hover:text-[#f7841e] disabled:opacity-30 cursor-pointer transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Weekday Row */}
                <div className="grid grid-cols-7 gap-y-1 text-center mb-1.5">
                  {WEEKDAYS.map((wd) => (
                    <span
                      key={wd}
                      className="text-xs font-medium text-[#57534e] py-1"
                    >
                      {wd}
                    </span>
                  ))}
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7 gap-y-1 text-center">
                  {calendarCells.map((cell, idx) => {
                    if (!cell) {
                      return <span key={`empty-${idx}`} className="h-9" />;
                    }
                    const isPast = Boolean(clientDay && cell.iso < todayIso);
                    const isSelected = cell.iso === activeDateIso;
                    const isToday = Boolean(clientDay && cell.iso === todayIso);

                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        disabled={isPast}
                        onClick={() => {
                          setSelectedDateIso(cell.iso);
                          setCalendarOpen(false);
                        }}
                        aria-label={fmtDisplayDate(cell.iso)}
                        aria-pressed={isSelected}
                        className={`h-9 w-9 mx-auto rounded-full text-sm tabular-nums transition-colors ${
                          isPast
                            ? "text-slate-300 cursor-not-allowed"
                            : isSelected
                            ? "bg-[#f7841e] text-white font-semibold shadow-xs cursor-pointer"
                            : isToday
                            ? "border border-[#f7841e]/40 text-[#f7841e] font-semibold hover:bg-[#f7841e]/10 cursor-pointer"
                            : "text-[#102019] font-medium hover:bg-[#f7841e]/10 hover:text-[#f7841e] cursor-pointer"
                        }`}
                      >
                        {cell.day}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Travellers Stepper + Price Per Person */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="mb-1.5 text-xs font-medium text-[#57534e]">
                Travellers
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Fewer travellers"
                  onClick={() =>
                    setTravellers((t) =>
                      clampTravellers(t - 1, maxGroupCapacity)
                    )
                  }
                  disabled={travellers <= 1}
                  className="grid h-10 w-10 place-items-center rounded-full border border-[#e3ddd3] bg-white text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e] disabled:opacity-35 cursor-pointer transition-colors"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span
                  className="grid h-10 w-10 place-items-center rounded-full border border-[#e3ddd3] bg-white text-sm font-semibold text-[#102019] tabular-nums"
                  aria-live="polite"
                >
                  {travellers}
                </span>
                <button
                  type="button"
                  aria-label="More travellers"
                  onClick={() =>
                    setTravellers((t) =>
                      clampTravellers(t + 1, maxGroupCapacity)
                    )
                  }
                  disabled={travellers >= maxGroupCapacity}
                  className="grid h-10 w-10 place-items-center rounded-full border border-[#e3ddd3] bg-white text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e] disabled:opacity-35 cursor-pointer transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="text-right">
              {isPriceOnRequest ? (
                <>
                  <p className="text-base font-bold text-[#102019] leading-tight">
                    Price on request
                  </p>
                  <p className="mt-0.5 text-xs text-[#57534e]">Custom quote</p>
                </>
              ) : (
                <>
                  <p className="text-xl font-bold text-[#102019] tabular-nums leading-tight">
                    {formatUsd(activeUnitPrice)}
                  </p>
                  <div className="mt-0.5 flex items-center justify-end gap-1.5">
                    {hasGroupDiscount && (
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        Group rate
                      </span>
                    )}
                    <p className="text-xs text-[#57534e]">Per person</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Total Row */}
          <div className="border-t border-[#e3ddd3] pt-4 space-y-1">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[15px] font-medium text-[#57534e]">
                {isPriceOnRequest ? "Tariff" : "Total Quote"}
              </span>
              <span className="text-xl sm:text-2xl font-bold text-[#f7841e] tabular-nums">
                {isPriceOnRequest ? "Price on request" : formatUsd(total)}
              </span>
            </div>
            <p className="flex items-center gap-1.5 text-[11px] text-[#6b665f]">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>Local Kathmandu team · No payment required to enquire</span>
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-1">
            <a
              href={whatsappBookingHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackBeginBooking({
                  slug: trip.slug,
                  name: trip.name,
                  totalAmount: isPriceOnRequest ? 0 : total,
                  travellers,
                });
                trackWhatsAppClick(`booking_panel_${trip.slug}`);
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1ebe57] px-5 py-3.5 text-sm font-semibold text-white transition-colors shadow-sm"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span>
                {isPriceOnRequest ? "Request Quote via WhatsApp" : "Book via WhatsApp"}
              </span>
            </a>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleOpenInquiry}
                className="rounded-full border border-[#f7841e]/40 bg-white hover:bg-[#f7841e]/8 px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#f7841e] transition-colors cursor-pointer"
              >
                Trip Enquiry
              </button>
              <a
                href={emailEnquiryHref}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#e3ddd3] bg-[#faf8f4] hover:border-[#102019]/40 px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#102019] transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-[#f7841e] shrink-0" />
                <span>Email the team</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {step === "inquiry" && (
        <form onSubmit={submitForm} className="p-6 space-y-4" noValidate>
          <HoneypotField value={website} onChange={setWebsite} />
          <div className="rounded-[10px] bg-[#f8fafc] border border-[#e3ddd3] px-3.5 py-2.5 text-xs text-[#57534e] flex items-center justify-between gap-2">
            <span className="truncate font-medium">
              {activeDateIso ? fmtDisplayDate(activeDateIso) : "Flexible date"}{" "}
              · {travellers} {travellers === 1 ? "guest" : "guests"}
            </span>
            <span className="font-bold text-[#f7841e] tabular-nums shrink-0">
              {isPriceOnRequest ? "Price on request" : formatUsd(total)}
            </span>
          </div>

          <p className="text-sm font-semibold text-[#102019]">
            Ask a question about this trip
          </p>

          {(
            [
              ["name", "Full name", "text"],
              ["email", "Email address", "email"],
              ["phone", "Phone / WhatsApp (optional)", "tel"],
            ] as const
          ).map(([key, label, type]) => (
            <div key={key}>
              <input
                type={type}
                placeholder={label}
                aria-label={label}
                value={form[key]}
                onChange={(e) =>
                  setForm((f) => ({ ...f, [key]: e.target.value }))
                }
                className={`w-full rounded-[10px] border bg-white px-3.5 py-2.5 text-sm text-[#102019] placeholder:text-[#57534e] focus:border-[#f7841e] focus:outline-none focus:ring-2 focus:ring-[#f7841e]/15 ${
                  errors[key] ? "border-[#ba1a1a]" : "border-slate-300"
                }`}
              />
              {errors[key] && (
                <p className="mt-1 text-xs text-[#ba1a1a]">{errors[key]}</p>
              )}
            </div>
          ))}

          <textarea
            placeholder="What would you like to know? (dates, custom itinerary, fitness, permits…)"
            aria-label="Notes"
            rows={2}
            value={form.notes}
            onChange={(e) =>
              setForm((f) => ({ ...f, notes: e.target.value }))
            }
            className="w-full resize-none rounded-[10px] border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102019] placeholder:text-[#57534e] focus:border-[#f7841e] focus:outline-none focus:ring-2 focus:ring-[#f7841e]/15"
          />

          {submitError && (
            <p className="text-xs text-[#ba1a1a] font-medium">{submitError}</p>
          )}

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setSubmitError("");
                setStep("quote");
              }}
              className="rounded-full border border-slate-300 px-4 py-2.5 text-sm font-medium text-[#57534e] hover:bg-slate-50 cursor-pointer transition-colors"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-full bg-[#f7841e] hover:bg-[#de7110] py-2.5 text-sm font-semibold text-white shadow-xs cursor-pointer transition-colors disabled:opacity-60"
            >
              {submitting ? "Sending..." : "Send Enquiry"}
            </button>
          </div>
        </form>
      )}

      {step === "inquiry_done" && (
        <div className="p-6 text-center space-y-3">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-600 text-white shadow-xs">
            <Check className="h-6 w-6" />
          </div>
          <h3 className="font-heading text-2xl font-bold text-[#102019]">
            Enquiry Received
          </h3>
          <p className="text-sm text-[#57534e] leading-relaxed">
            Thank you, {form.name.split(" ")[0]}. Our Kathmandu team has
            received your{" "}
            question about{" "}
            <strong className="text-[#102019]">{trip.name}</strong>
            {activeDateIso ? ` (${fmtDisplayDate(activeDateIso)})` : ""} and
            will reply shortly.
          </p>
          <div className="pt-1">
            <span className="inline-block rounded-[8px] bg-[#f8fafc] border border-[#e3ddd3] px-3 py-1 text-xs font-semibold text-[#f7841e] tabular-nums">
              Ref: {reference}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setStep("quote")}
            className="mt-2 inline-block text-xs font-semibold text-[#f7841e] hover:underline cursor-pointer"
          >
            Back to booking options
          </button>
        </div>
      )}

      {/* Bottom Official Contact Strip */}
      <div className="rounded-b-[16px] border-t border-slate-100 bg-[#f8fafc] px-5 py-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6b665f] leading-tight">
            Official Booking Desk
          </p>
          <a
            href={`mailto:${cleanEmail}`}
            className="mt-0.5 text-xs sm:text-[13px] font-semibold text-[#102019] hover:text-[#f7841e] transition-colors truncate block"
          >
            {cleanEmail}
          </a>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/contact"
            aria-label="Send us an inquiry"
            className="h-9 px-3 rounded-full border border-[#e3ddd3] bg-white hover:border-[#f7841e] text-xs font-semibold text-[#102019] hover:text-[#f7841e] inline-flex items-center transition-colors"
          >
            Contact
          </Link>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppClick(`booking_panel_help_${trip.slug}`)}
            aria-label="Chat with a trek expert on WhatsApp"
            className="h-9 w-9 rounded-full bg-[#25D366]/12 text-[#16a34a] hover:bg-[#25D366] hover:text-white grid place-items-center transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
