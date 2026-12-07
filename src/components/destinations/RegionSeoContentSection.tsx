import { BookOpen } from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { sanitizeRichHtml } from "@/lib/html-sanitize";

export function RegionSeoContentSection({
  regionName,
  seoContent,
}: {
  regionName: string;
  seoContent?: string | null;
}) {
  const sanitized = seoContent ? sanitizeRichHtml(seoContent) : "";
  if (!sanitized || !sanitized.replace(/<[^>]+>/g, "").trim()) {
    return null;
  }

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
      <ScrollReveal distance={40} duration={780}>
        <article className="rounded-[16px] border border-[#e7e3dc] bg-white p-6 sm:p-10 lg:p-12 shadow-[0_2px_12px_rgba(16,32,25,0.04)]">
          <div className="mb-6 pb-4 border-b border-[#e7e3dc] flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7841e]">
                <BookOpen className="h-3.5 w-3.5" />
                <span>Regional Trail Guide</span>
              </p>
              <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#102019] uppercase tracking-tight">
                Complete {regionName} Overview
              </h2>
            </div>
          </div>

          <div
            className="region-seo-prose max-w-none"
            dangerouslySetInnerHTML={{ __html: sanitized }}
          />
        </article>
      </ScrollReveal>
    </section>
  );
}
