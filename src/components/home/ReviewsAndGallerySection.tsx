"use client";

import { SafeImage } from "@/components/ui/SafeImage";
import { useMemo, useState } from "react";
import { Check, MessageSquarePlus, Star } from "lucide-react";
import WriteReviewModal from "@/components/reviews/WriteReviewModal";
import type { ReviewSource, TripReviewDTO } from "@/lib/types";

interface TrailPhoto {
  src: string;
  alt: string;
  location: string;
  elevation: string;
}

const TRAIL_GALLERY: TrailPhoto[] = [
  {
    src: "/images/trips/foothills.jpg",
    alt: "Trekker walking along terraced mountain trail toward Himalayan snow peaks",
    location: "Annapurna Foothills",
    elevation: "2,650 m",
  },
  {
    src: "/images/trips/manaslu.jpg",
    alt: "Stone stupa and prayer wall on the trail below Mount Manaslu",
    location: "Manaslu Circuit",
    elevation: "3,530 m",
  },
  {
    src: "/images/trips/everest.jpg",
    alt: "Prayer flags overlooking Everest and Nuptse at sunrise",
    location: "Khumbu · Kala Patthar",
    elevation: "5,545 m",
  },
  {
    src: "/images/trips/gokyo.jpg",
    alt: "Turquoise glacial lake in Gokyo Valley below Cho Oyu",
    location: "Gokyo Lakes",
    elevation: "4,790 m",
  },
  {
    src: "/images/trips/mustang.jpg",
    alt: "Walled settlement and eroded red cliffs of Upper Mustang",
    location: "Upper Mustang",
    elevation: "3,840 m",
  },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "T";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

function TripadvisorMark({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="11" fill="#102019" />
      <path
        d="M5.5 10.2C7.4 8.7 9.6 8 12 8s4.6.7 6.5 2.2"
        stroke="#ffffff"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle
        cx="8.6"
        cy="13"
        r="2.7"
        stroke="#ffffff"
        strokeWidth="1.35"
      />
      <circle
        cx="15.4"
        cy="13"
        r="2.7"
        stroke="#ffffff"
        strokeWidth="1.35"
      />
      <circle cx="8.6" cy="13" r="1.05" fill="#f7841e" />
      <circle cx="15.4" cy="13" r="1.05" fill="#f7841e" />
      <path
        d="m11.1 14.3.9 1.6.9-1.6Z"
        fill="#ffffff"
      />
    </svg>
  );
}

function GoogleMark({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.71-.06-1.4-.18-2.06H12v3.9h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.23c1.89-1.74 2.99-4.3 2.99-7.37Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.96-.9 6.61-2.4l-3.23-2.51c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.07v2.59A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.41 13.93A6.01 6.01 0 0 1 6.1 12c0-.67.11-1.32.31-1.93V7.48H3.07A10 10 0 0 0 2 12c0 1.61.39 3.14 1.07 4.52l3.34-2.59Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.95c1.47 0 2.79.5 3.83 1.5l2.87-2.87C16.95 2.95 14.7 2 12 2a10 10 0 0 0-8.93 5.48l3.34 2.59c.79-2.36 2.99-4.12 5.59-4.12Z"
      />
    </svg>
  );
}

function DirectCrestMark({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10.5" fill="#faf8f4" stroke="#d8d0c2" />
      <path
        d="m6.5 15.5 4.2-6.5 2.7 4 1.9-2.4 2.2 4.9H6.5Z"
        fill="#f7841e"
      />
    </svg>
  );
}

function ReviewPlatformBadge({ source }: { source?: ReviewSource }) {
  if (source === "tripadvisor") {
    return <TripadvisorMark className="w-5 h-5 shrink-0" />;
  }
  if (source === "google") {
    return <GoogleMark className="w-5 h-5 shrink-0" />;
  }
  return <DirectCrestMark className="w-5 h-5 shrink-0" />;
}

export default function ReviewsAndGallerySection({
  reviews,
  tripOptions,
}: {
  reviews: TripReviewDTO[];
  tripOptions: { id: string; name: string }[];
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [sourceFilter, setSourceFilter] = useState<
    "all" | "tripadvisor" | "google"
  >("all");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const tripadvisorCount = useMemo(
    () => reviews.filter((r) => r.source === "tripadvisor").length,
    [reviews]
  );

  const googleCount = useMemo(
    () => reviews.filter((r) => r.source === "google").length,
    [reviews]
  );

  const filteredReviews = useMemo(() => {
    const pool =
      sourceFilter === "all"
        ? reviews
        : reviews.filter((r) => r.source === sourceFilter);
    return pool.slice(0, 3);
  }, [reviews, sourceFilter]);

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return "5.0";
    const sum = reviews.reduce((acc, r) => acc + (r.rating || 5), 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="reviews-gallery"
      aria-label="Trekker reviews and trail gallery"
      className="w-full bg-white border-b border-[#e3ddd3] py-16 sm:py-20 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#f7841e]">
              <span className="h-[2px] w-7 bg-[#f7841e]" aria-hidden="true" />
              <span>Trekker Stories</span>
            </p>

            <h2 className="font-heading text-3xl sm:text-4xl lg:text-[40px] font-semibold tracking-tight leading-[1.12]">
              <span className="text-[#102019]">What our </span>
              <span className="text-[#f7841e]">trekkers say</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="rounded-[10px] border border-[#e5dfd5] bg-[#faf8f4] px-3.5 py-2 flex items-center gap-2.5">
              <div className="flex items-center gap-0.5 text-[#f7841e]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 fill-[#f7841e] text-[#f7841e]"
                    strokeWidth={1.5}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-[#102019] tabular-nums">
                {avgRating} / 5
              </span>
            </div>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#102019]/20 bg-white hover:border-[#f7841e] hover:text-[#f7841e] px-4 py-2 text-sm font-semibold text-[#102019] transition-colors cursor-pointer"
            >
              <MessageSquarePlus
                className="w-4 h-4 text-[#f7841e]"
                strokeWidth={1.7}
              />
              <span>Write a review</span>
            </button>
          </div>
        </div>

        {/* Warm-Stone Source Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter trekker reviews by platform"
          className="mt-8 rounded-[12px] bg-[#f4f0e8] border border-[#e3ddd3] px-4 sm:px-6 flex items-center justify-start sm:justify-center gap-4 sm:gap-8 overflow-x-auto no-scrollbar"
        >
          <button
            type="button"
            role="tab"
            aria-selected={sourceFilter === "all"}
            onClick={() => setSourceFilter("all")}
            className={`py-3.5 text-sm border-b-2 transition-colors cursor-pointer inline-flex items-center gap-2 shrink-0 ${
              sourceFilter === "all"
                ? "border-[#f7841e] text-[#102019] font-semibold"
                : "border-transparent text-[#6b665f] hover:text-[#102019] font-medium"
            }`}
          >
            <DirectCrestMark className="w-4 h-4 shrink-0" />
            <span>All reviews</span>
            <span className="text-xs text-[#6b665f] tabular-nums">
              ({reviews.length} reviews)
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={sourceFilter === "tripadvisor"}
            onClick={() => setSourceFilter("tripadvisor")}
            className={`py-3.5 text-sm border-b-2 transition-colors cursor-pointer inline-flex items-center gap-2 shrink-0 ${
              sourceFilter === "tripadvisor"
                ? "border-[#f7841e] text-[#102019] font-semibold"
                : "border-transparent text-[#6b665f] hover:text-[#102019] font-medium"
            }`}
          >
            <TripadvisorMark className="w-4 h-4 shrink-0" />
            <span>Tripadvisor</span>
            <span className="text-xs text-[#6b665f] tabular-nums">
              ({tripadvisorCount} reviews)
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={sourceFilter === "google"}
            onClick={() => setSourceFilter("google")}
            className={`py-3.5 text-sm border-b-2 transition-colors cursor-pointer inline-flex items-center gap-2 shrink-0 ${
              sourceFilter === "google"
                ? "border-[#f7841e] text-[#102019] font-semibold"
                : "border-transparent text-[#6b665f] hover:text-[#102019] font-medium"
            }`}
          >
            <GoogleMark className="w-4 h-4 shrink-0" />
            <span>Google</span>
            <span className="text-xs text-[#6b665f] tabular-nums">
              ({googleCount} reviews)
            </span>
          </button>
        </div>

        {/* Verified Reviews 3-Column Grid or Empty Filter State */}
        {filteredReviews.length > 0 ? (
          <div className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReviews.map((review) => {
              const isExpanded = Boolean(expandedIds[review.id]);
              const isLong = review.comment.length > 155;
              const headingText =
                review.title || review.tripName || "Himalayan Trek Review";
              return (
                <article
                  key={review.id}
                  className="rounded-[14px] border border-[#e5dfd5] bg-white p-6 shadow-[0_2px_10px_rgba(16,32,25,0.03)] hover:border-[#f7841e]/35 transition-colors flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex items-center gap-0.5"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-4 h-4 ${
                              idx < review.rating
                                ? "fill-[#f7841e] text-[#f7841e]"
                                : "text-[#e3ddd3]"
                            }`}
                            strokeWidth={1.5}
                          />
                        ))}
                      </div>

                      <ReviewPlatformBadge source={review.source} />
                    </div>

                    <h3 className="font-heading text-[17.5px] font-semibold text-[#102019] leading-snug">
                      {headingText}
                    </h3>

                    <p
                      className={`text-[14px] text-[#57534e] leading-[1.68] ${
                        isExpanded ? "" : "line-clamp-4"
                      }`}
                    >
                      {review.comment}
                    </p>

                    {isLong && (
                      <button
                        type="button"
                        onClick={() => toggleExpand(review.id)}
                        className="text-[13px] font-semibold text-[#f7841e] hover:text-[#de7110] transition-colors cursor-pointer"
                      >
                        {isExpanded ? "show less −" : "read more +"}
                      </button>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#efeae0] flex items-center gap-3.5">
                    <div className="relative w-10 h-10 rounded-full bg-[#102019] text-white font-heading text-sm font-semibold flex items-center justify-center shrink-0">
                      <span>{getInitials(review.authorName)}</span>
                      {review.verified && (
                        <span
                          title="Verified trekker"
                          className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#f7841e] text-white ring-2 ring-white flex items-center justify-center"
                        >
                          <Check className="w-2.5 h-2.5" strokeWidth={3} />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-[13.5px] font-semibold text-[#102019] truncate">
                        {review.authorName}
                        {review.authorCountry
                          ? ` – ${review.authorCountry}`
                          : ""}
                      </p>
                      <p className="text-[12px] text-[#6b665f] truncate">
                        {[review.tripDate, review.tripName]
                          .filter(Boolean)
                          .join(" · ") || "Verified Kathmandu Departure"}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-7 rounded-[12px] border border-[#e5dfd5] bg-[#faf8f4] p-8 text-center text-sm text-[#57534e] space-y-3">
            <p>
              No{" "}
              {sourceFilter === "tripadvisor" ? "Tripadvisor" : "Google"}{" "}
              reviews are published yet.
            </p>
            <button
              type="button"
              onClick={() => setSourceFilter("all")}
              className="inline-flex items-center rounded-[10px] border border-[#102019]/20 bg-white hover:border-[#f7841e] hover:text-[#f7841e] px-4 py-2 text-xs font-semibold text-[#102019] transition-colors cursor-pointer"
            >
              Show all reviews
            </button>
          </div>
        )}

        {/* Authentic Trail Photo Gallery */}
        <div className="mt-16 pt-14 border-t border-[#e8e3da] space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <div
              className="inline-flex items-center justify-center gap-1.5 mb-3.5"
              aria-hidden="true"
            >
              <span className="h-[3px] w-8 rounded-full bg-[#102019]" />
              <span className="h-[3px] w-8 rounded-full bg-[#f7841e]" />
            </div>

            <h3 className="font-heading text-2xl sm:text-3xl lg:text-[38px] font-semibold tracking-tight leading-[1.12]">
              <span className="text-[#102019]">On the trail across </span>
              <span className="text-[#f7841e]">Nepal</span>
            </h3>

            <p className="mt-3 text-[14.5px] sm:text-[15.5px] text-[#57534e] leading-relaxed">
              Field photography from Khumbu, Annapurna, Manaslu &amp; Mustang
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 auto-rows-[150px] sm:auto-rows-[210px]">
            {TRAIL_GALLERY.map((photo, idx) => (
              <div
                key={photo.src}
                className={`group relative rounded-[14px] overflow-hidden border border-[#e3ddd3] hover:border-[#f7841e]/55 bg-[#102019] shadow-[0_4px_14px_rgba(16,32,25,0.06)] transition-colors duration-300 ${
                  idx === 0 ? "col-span-2 row-span-2" : ""
                }`}
              >
                <SafeImage
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes={
                    idx === 0
                      ? "(max-width: 1024px) 100vw, 50vw"
                      : "(max-width: 1024px) 50vw, 25vw"
                  }
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-24 pointer-events-none bg-gradient-to-t from-[#091e15]/88 via-[#091e15]/35 to-transparent"
                />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-white">
                  <span className="text-xs sm:text-[13.5px] font-semibold tracking-tight truncate">
                    {photo.location}
                  </span>
                  <span className="rounded-[6px] border border-white/15 bg-[#091e15]/75 backdrop-blur-xs px-2 py-0.5 text-[11px] font-mono font-semibold text-[#f7841e] tabular-nums shrink-0">
                    {photo.elevation}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <WriteReviewModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        trips={tripOptions}
      />
    </section>
  );
}
