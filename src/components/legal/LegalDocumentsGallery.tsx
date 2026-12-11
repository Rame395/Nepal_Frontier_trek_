"use client";

import { ChevronLeft, ChevronRight, Expand, FileCheck2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SafeImage } from "@/components/ui/SafeImage";
import { useModalFocusTrap } from "@/lib/use-modal-focus-trap";
import type { LegalDocumentDTO } from "@/lib/types";

export function LegalDocumentsGallery({
  documents,
}: {
  documents: LegalDocumentDTO[];
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const closeLightbox = useCallback(() => setActiveIndex(null), []);
  useModalFocusTrap(activeIndex !== null, lightboxRef, closeLightbox);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (documents.length > 1 && e.key === "ArrowLeft") {
        setActiveIndex(
          (activeIndex - 1 + documents.length) % documents.length
        );
      } else if (documents.length > 1 && e.key === "ArrowRight") {
        setActiveIndex((activeIndex + 1) % documents.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, documents.length]);

  if (documents.length === 0) {
    return null;
  }

  const activeDoc =
    activeIndex !== null ? documents[activeIndex] ?? null : null;

  return (
    <section aria-label="Official Certificate Scans" className="space-y-6">
      <div className="space-y-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#3f6e15]">
          Verified Registration Copies
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold uppercase tracking-wide text-[#111827]">
          Official Certificates &amp; Registrations
        </h2>
      </div>

      {/* 2-Column Clean Document Certificate Grid matching reference */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {documents.map((doc, idx) => (
          <article
            key={doc.id}
            className="group rounded-[14px] border border-[#e7e3dc] bg-white overflow-hidden shadow-2xs transition-[border-color,box-shadow] duration-200 hover:border-[#cfc9be] hover:shadow-[0_12px_28px_-14px_rgba(17,24,39,0.14)] flex flex-col"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View full size scan of ${doc.title}`}
              className="relative aspect-[4/3] w-full bg-[#faf9f6] border-b border-[#e7e3dc] p-3 sm:p-4 flex items-center justify-center overflow-hidden cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f6e15]"
            >
              <SafeImage
                src={doc.imageUrl}
                alt={doc.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-contain rounded-[8px] p-3 sm:p-4 transition-transform duration-300 group-hover:scale-[1.015]"
              />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#111827] shadow-xs opacity-90 group-hover:opacity-100 group-hover:border-[#3f6e15] group-hover:text-[#3f6e15] transition-all">
                <Expand className="w-3 h-3" />
                <span>Zoom Scan</span>
              </span>
            </button>

            <div className="px-5 py-4 flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <h3 className="font-sans text-base sm:text-[17px] font-bold text-[#111827] leading-snug">
                  {doc.title}
                </h3>
                {(doc.authority || doc.regNumber) && (
                  <p className="text-xs font-medium text-[#374151]">
                    {[doc.authority, doc.regNumber].filter(Boolean).join(" · ")}
                  </p>
                )}
                {doc.description && (
                  <p className="text-xs text-[#374151] leading-relaxed pt-0.5">
                    {doc.description}
                  </p>
                )}
              </div>
              <FileCheck2
                className="w-4.5 h-4.5 text-[#3f6e15] shrink-0 mt-0.5"
                aria-hidden="true"
              />
            </div>
          </article>
        ))}
      </div>

      {/* Certificate Zoom Lightbox Modal */}
      {activeDoc && activeIndex !== null && (
        <div
          ref={lightboxRef}
          tabIndex={-1}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/92 p-4 backdrop-blur-md focus:outline-none"
          role="dialog"
          aria-modal="true"
          aria-label={activeDoc.title}
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Close document preview"
            className="absolute right-4 sm:right-6 top-4 sm:top-6 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#3f6e15] hover:border-[#3f6e15] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {documents.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex(
                    (activeIndex - 1 + documents.length) % documents.length
                  );
                }}
                aria-label="Previous document"
                className="absolute left-3 sm:left-6 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#3f6e15] hover:border-[#3f6e15] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex + 1) % documents.length);
                }}
                aria-label="Next document"
                className="absolute right-3 sm:right-6 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#3f6e15] hover:border-[#3f6e15] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div
            className="max-w-4xl w-full flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeDoc.imageUrl}
              alt={activeDoc.title}
              className="max-h-[78vh] w-auto max-w-full rounded-[12px] bg-white p-2 border border-white/15 object-contain shadow-2xl"
            />
            <div className="text-center space-y-0.5 text-white">
              <p className="text-sm sm:text-base font-bold">{activeDoc.title}</p>
              {(activeDoc.authority || activeDoc.regNumber) && (
                <p className="text-xs text-white/80">
                  {[activeDoc.authority, activeDoc.regNumber]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
