"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  Lock,
  MapPin,
  Star,
  X,
} from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import { useModalFocusTrap } from "@/lib/use-modal-focus-trap";

export interface ReviewTripChoice {
  id: string;
  name: string;
}

interface WriteReviewModalProps {
  open: boolean;
  onClose: () => void;
  trips?: ReviewTripChoice[];
  fixedTrip?: ReviewTripChoice;
}

interface MeCustomerPayload {
  authenticated?: boolean;
  customer?: {
    id: string;
    fullName: string;
    country?: string | null;
    nationality?: string | null;
  } | null;
}

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Exceptional",
};

function WriteReviewDialog({
  onClose,
  trips,
  fixedTrip,
}: Omit<WriteReviewModalProps, "open">) {
  const pathname = usePathname();
  const loginHref = `/login?next=${encodeURIComponent(pathname || "/")}`;
  const signupHref = "/signup";

  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [authorName, setAuthorName] = useState("");
  const [authorCountry, setAuthorCountry] = useState("");
  const [selectedTripId, setSelectedTripId] = useState(fixedTrip?.id ?? "");
  const [tripDate, setTripDate] = useState("");
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/auth/me", { cache: "no-store", credentials: "same-origin" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: MeCustomerPayload | null) => {
        if (cancelled) return;
        const isAuthed = Boolean(data?.authenticated && data?.customer);
        setAuthenticated(isAuthed);
        if (isAuthed && data?.customer) {
          setAuthorName(data.customer.fullName || "");
          setAuthorCountry(
            data.customer.country || data.customer.nationality || ""
          );
        }
        setCheckingSession(false);
      })
      .catch(() => {
        if (cancelled) return;
        setAuthenticated(false);
        setCheckingSession(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const dialogRef = useRef<HTMLDivElement>(null);
  useModalFocusTrap(true, dialogRef, onClose);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const activeStar = hoverRating || rating;
  const activeTripId = fixedTrip ? fixedTrip.id : selectedTripId;
  const matchedTrip = fixedTrip
    ? fixedTrip
    : trips?.find((t) => t.id === activeTripId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    const trimmedComment = comment.trim();
    if (trimmedComment.length < 10) {
      setError("Please write at least 10 characters about your trek.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await authFetch("/api/reviews", {
        method: "POST",
        body: JSON.stringify({
          rating,
          authorName: authorName.trim() || null,
          authorCountry: authorCountry.trim() || null,
          title: title.trim() || null,
          comment: trimmedComment,
          tripId: activeTripId || null,
          tripName: matchedTrip?.name || null,
          tripDate: tripDate.trim() || null,
        }),
      });

      if (res.status === 401) {
        setAuthenticated(false);
        setError("Your session expired. Please sign in again to post a review.");
        return;
      }

      const json = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok || !json.ok) {
        setError(json.error || "Could not submit review. Please check your details.");
        return;
      }

      setSubmittedMessage(
        json.message ||
          "Thank you! Your review has been submitted and is awaiting admin approval."
      );
    } catch {
      setError("Network error while submitting review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="write-review-title"
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-[#071526]/70 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[16px] border border-[#e7e3dc] bg-white shadow-2xl focus:outline-none"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#e7e3dc] bg-white px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#3f6e15]">
              Share Your Experience
            </p>
            <h3
              id="write-review-title"
              className="mt-0.5 font-serif text-2xl font-bold text-[#111827]"
            >
              Write a Traveller Review
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review dialog"
            className="mt-0.5 rounded-full border border-[#e7e3dc] p-2 text-[#374151] hover:border-[#111827] hover:text-[#111827] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {checkingSession ? (
            <div className="flex flex-col items-center justify-center py-12 text-center space-y-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#3f6e15]" />
              <p className="text-sm text-[#374151]">
                Checking your traveler account...
              </p>
            </div>
          ) : !authenticated ? (
            <div className="rounded-[14px] border border-[#e7e3dc] bg-[#faf9f6] p-6 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#3f6e15]/10 text-[#3f6e15]">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h4 className="font-sans text-lg font-bold text-[#111827]">
                  Sign in required to write a review
                </h4>
                <p className="text-sm text-[#374151] leading-relaxed">
                  To keep feedback authentic, only signed-in travelers can
                  submit ratings and comments. New reviews go live once approved
                  by our Kathmandu team.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Link
                  href={loginHref}
                  onClick={onClose}
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-[#3f6e15] hover:bg-[#315710] px-6 py-2.5 text-sm font-semibold text-white transition-colors"
                >
                  Sign In to Review
                </Link>
                <Link
                  href={signupHref}
                  onClick={onClose}
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-[#e7e3dc] bg-white hover:border-[#111827] px-6 py-2.5 text-sm font-semibold text-[#111827] transition-colors"
                >
                  Create Account
                </Link>
              </div>
            </div>
          ) : submittedMessage ? (
            <div className="rounded-[14px] border border-emerald-200 bg-emerald-50/70 p-6 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#3f6e15] text-white">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h4 className="font-sans text-lg font-bold text-[#111827]">
                  Review Submitted
                </h4>
                <p className="text-sm text-[#374151] leading-relaxed">
                  {submittedMessage}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-full bg-[#3f6e15] hover:bg-[#315710] px-7 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              {/* Clickable 1-5 Star Picker */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#374151] mb-2">
                  Your Rating <span className="text-[#3f6e15]">*</span>
                </label>
                <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[#e7e3dc] bg-[#faf9f6] px-4 py-3">
                  <div
                    className="flex items-center gap-1.5"
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    {[1, 2, 3, 4, 5].map((value) => {
                      const filled = value <= activeStar;
                      return (
                        <button
                          key={value}
                          type="button"
                          onMouseEnter={() => setHoverRating(value)}
                          onClick={() => setRating(value)}
                          aria-label={`Rate ${value} out of 5 stars`}
                          className="p-0.5 transition-transform hover:scale-110 cursor-pointer"
                        >
                          <Star
                            className={`w-7 h-7 transition-colors ${
                              filled
                                ? "fill-amber-400 text-amber-400"
                                : "text-stone-300"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-xs font-semibold text-[#111827] tabular-nums">
                    {activeStar} / 5 · {RATING_LABELS[activeStar]}
                  </span>
                </div>
              </div>

              {/* Fixed Trip Pill or Select Dropdown */}
              {fixedTrip ? (
                <div className="inline-flex items-center gap-2 rounded-full border border-[#3f6e15]/25 bg-[#3f6e15]/8 px-3.5 py-1.5 text-xs font-semibold text-[#3f6e15]">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{fixedTrip.name}</span>
                </div>
              ) : trips && trips.length > 0 ? (
                <div>
                  <label
                    htmlFor="review-trip-select"
                    className="block text-xs font-semibold text-[#111827] mb-1"
                  >
                    Which trek or tour did you take? (Optional)
                  </label>
                  <select
                    id="review-trip-select"
                    value={selectedTripId}
                    onChange={(e) => setSelectedTripId(e.target.value)}
                    className="w-full rounded-[10px] border border-[#e7e3dc] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#3f6e15]"
                  >
                    <option value="">General Experience / Any Trip</option>
                    {trips.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              {/* Name & Country */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="review-author-name"
                    className="block text-xs font-semibold text-[#111827] mb-1"
                  >
                    Your Name <span className="text-[#3f6e15]">*</span>
                  </label>
                  <input
                    id="review-author-name"
                    type="text"
                    required
                    minLength={2}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Your display name"
                    className="w-full rounded-[10px] border border-[#e7e3dc] bg-white px-3.5 py-2 text-sm text-[#111827] focus:outline-none focus:border-[#3f6e15]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="review-author-country"
                    className="block text-xs font-semibold text-[#111827] mb-1"
                  >
                    Country (Optional)
                  </label>
                  <input
                    id="review-author-country"
                    type="text"
                    value={authorCountry}
                    onChange={(e) => setAuthorCountry(e.target.value)}
                    placeholder="e.g. United States"
                    className="w-full rounded-[10px] border border-[#e7e3dc] bg-white px-3.5 py-2 text-sm text-[#111827] focus:outline-none focus:border-[#3f6e15]"
                  />
                </div>
              </div>

              {/* Headline & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="review-title"
                    className="block text-xs font-semibold text-[#111827] mb-1"
                  >
                    Review Headline (Optional)
                  </label>
                  <input
                    id="review-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Unforgettable Sherpa team"
                    className="w-full rounded-[10px] border border-[#e7e3dc] bg-white px-3.5 py-2 text-sm text-[#111827] focus:outline-none focus:border-[#3f6e15]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="review-trip-date"
                    className="block text-xs font-semibold text-[#111827] mb-1"
                  >
                    Trip Date (Optional)
                  </label>
                  <input
                    id="review-trip-date"
                    type="date"
                    value={tripDate}
                    onChange={(e) => setTripDate(e.target.value)}
                    className="w-full rounded-[10px] border border-[#e7e3dc] bg-white px-3.5 py-2 text-sm text-[#111827] focus:outline-none focus:border-[#3f6e15]"
                  />
                </div>
              </div>

              {/* Comment */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="review-comment"
                    className="text-xs font-semibold text-[#111827]"
                  >
                    Your Comment <span className="text-[#3f6e15]">*</span>
                  </label>
                  <span className="text-[11px] text-[#374151] tabular-nums">
                    {comment.length} chars
                  </span>
                </div>
                <textarea
                  id="review-comment"
                  required
                  minLength={10}
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share highlights from your trek, guide leadership, logistics, or summit day..."
                  className="w-full rounded-[10px] border border-[#e7e3dc] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#111827] focus:outline-none focus:border-[#3f6e15]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="rounded-full border border-[#e7e3dc] px-5 py-2.5 text-sm font-semibold text-[#374151] hover:border-[#111827] hover:text-[#111827] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-[#3f6e15] hover:bg-[#315710] px-6 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Submit Review</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function WriteReviewModal(props: WriteReviewModalProps) {
  if (!props.open) return null;
  return (
    <WriteReviewDialog
      onClose={props.onClose}
      trips={props.trips}
      fixedTrip={props.fixedTrip}
    />
  );
}
