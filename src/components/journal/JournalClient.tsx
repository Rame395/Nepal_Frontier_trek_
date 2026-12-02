"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Eye,
  Mountain,
  Search,
  X,
} from "lucide-react";
import type { JournalPostDTO } from "@/lib/types";

function formatPublishedDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return "";
  }
}

function getAuthorInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "NFT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function BlogCoverInner({
  src,
  alt,
  category,
  readingTimeMin,
  priority = false,
}: {
  src: string;
  alt: string;
  category: string;
  readingTimeMin: number;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!src.trim() || failed) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#091e15] to-[#102019] flex flex-col items-center justify-center p-6 text-center select-none">
        <Mountain
          className="h-9 w-9 text-[#f7841e]/60 mb-2.5 transition-transform duration-700 group-hover:scale-110"
          aria-hidden="true"
        />
        <span className="font-heading text-lg font-bold uppercase tracking-wider text-white/85">
          {category}
        </span>
        <span className="mt-1 text-xs font-medium text-white/55">
          {readingTimeMin} min read
        </span>
      </div>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
    />
  );
}

function BlogCoverMedia(props: {
  src: string;
  alt: string;
  category: string;
  readingTimeMin: number;
  priority?: boolean;
}) {
  return <BlogCoverInner key={props.src} {...props} />;
}

function RevealCard({
  children,
  delayMs = 0,
  className = "",
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${Math.min(delayMs, 240)}ms` }}
      className={`blog-reveal ${visible ? "blog-reveal-visible" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

export function JournalClient({ stories }: { stories: JournalPostDTO[] }) {
  const [activeStory, setActiveStory] = useState<JournalPostDTO | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    if (!activeStory) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveStory(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeStory]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const story of stories) {
      const cat = story.category.trim() || "Field Dispatch";
      map.set(cat, (map.get(cat) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [stories]);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stories.filter((story) => {
      if (
        selectedCategory !== "All" &&
        (story.category.trim() || "Field Dispatch") !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      return (
        story.title.toLowerCase().includes(q) ||
        story.subtitle.toLowerCase().includes(q) ||
        story.excerpt.toLowerCase().includes(q) ||
        story.category.toLowerCase().includes(q) ||
        story.authorName.toLowerCase().includes(q) ||
        story.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [stories, selectedCategory, searchQuery]);

  const showSpotlight =
    selectedCategory === "All" && !searchQuery.trim() && stories.length > 0;

  const featuredStory = useMemo(() => {
    if (!showSpotlight) return null;
    return stories.find((s) => s.isFeatured) ?? stories[0] ?? null;
  }, [showSpotlight, stories]);

  const sideStories = useMemo(() => {
    if (!featuredStory) return [];
    return filteredStories
      .filter((s) => s.id !== featuredStory.id)
      .slice(0, 3);
  }, [featuredStory, filteredStories]);

  const gridStories = useMemo(() => {
    if (!featuredStory) return filteredStories;
    const excluded = new Set([
      featuredStory.id,
      ...sideStories.map((s) => s.id),
    ]);
    return filteredStories.filter((s) => !excluded.has(s.id));
  }, [filteredStories, featuredStory, sideStories]);

  return (
    <div className="min-h-screen bg-[#fcfbf9] text-[#102019] flex flex-col w-full">
      {/* 1. EDITORIAL MASTHEAD + FILTER TOOLBAR */}
      <header className="w-full bg-[#f4f0e8] border-b border-[#e3ddd3] pt-28 pb-8 sm:pt-32 sm:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-3xl space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="h-[2px] w-7 bg-[#f7841e] shrink-0" />
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f7841e]">
                  Nepal Frontier Trek · Blog
                </p>
              </div>

              <h1 className="font-heading text-4xl sm:text-5xl lg:text-[54px] font-bold uppercase tracking-tight text-[#102019] leading-[1.04]">
                Field Journal &amp; Trail Stories
              </h1>

              <p className="text-sm sm:text-base text-[#57534e] max-w-2xl leading-relaxed">
                Practical Himalayan route dispatches, seasonal pass conditions,
                and acclimatization guidance written directly by our Kathmandu
                guides.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 self-start lg:self-end rounded-[8px] border border-[#e3ddd3] bg-white px-3.5 py-2 text-xs font-semibold text-[#57534e] tabular-nums shrink-0">
              <BookOpen className="h-3.5 w-3.5 text-[#f7841e]" aria-hidden="true" />
              <span>
                {stories.length}{" "}
                {stories.length === 1 ? "Published Story" : "Published Stories"}
              </span>
            </div>
          </div>

          {/* Integrated Filter Pills & Search */}
          <div className="mt-7 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("All")}
                className={`rounded-[8px] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCategory === "All"
                    ? "bg-[#102019] text-white"
                    : "border border-[#e3ddd3] bg-white text-[#57534e] hover:border-[#102019] hover:text-[#102019]"
                }`}
              >
                All ({stories.length})
              </button>
              {categoryCounts.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`rounded-[8px] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategory === cat.name
                      ? "bg-[#102019] text-white"
                      : "border border-[#e3ddd3] bg-white text-[#57534e] hover:border-[#102019] hover:text-[#102019]"
                  }`}
                >
                  {cat.name} ({cat.count})
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search
                className="h-4 w-4 text-[#6b665f] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles, trails, tags..."
                className="w-full rounded-[8px] border border-[#e3ddd3] bg-white pl-10 pr-9 py-2 text-xs sm:text-sm text-[#102019] placeholder:text-[#6b665f] focus:border-[#f7841e] focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear article search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b665f] hover:text-[#102019] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* 2. MAIN MAGAZINE CONTENT */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
        {/* Magazine Lead Story + Side Dispatches */}
        {featuredStory && (
          <section aria-label="Featured Article">
            <RevealCard>
              {sideStories.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  {/* Left: Lead Featured Story */}
                  <article className="lg:col-span-7 group rounded-[14px] overflow-hidden bg-white border border-[#e7e3dc] shadow-[0_1px_3px_rgba(28,25,23,0.04)] flex flex-col justify-between">
                    <div>
                      <Link
                        href={`/journal/${featuredStory.slug}`}
                        className="block relative aspect-[16/10] w-full overflow-hidden bg-[#f4f0e8]"
                      >
                        <BlogCoverMedia
                          src={featuredStory.image}
                          alt={featuredStory.title}
                          category={featuredStory.category}
                          readingTimeMin={featuredStory.readingTimeMin}
                          priority
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />

                        <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                          <span className="rounded-[6px] bg-[#f7841e] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                            Featured
                          </span>
                          <span className="rounded-[6px] bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#102019]">
                            {featuredStory.category}
                          </span>
                        </div>
                      </Link>

                      <div className="p-6 sm:p-7 space-y-3">
                        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#6b665f]">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar
                              className="h-3.5 w-3.5 text-[#f7841e]"
                              aria-hidden="true"
                            />
                            {formatPublishedDate(featuredStory.publishedAt)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock
                              className="h-3.5 w-3.5 text-[#f7841e]"
                              aria-hidden="true"
                            />
                            {featuredStory.readingTimeMin} min read
                          </span>
                        </div>

                        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#102019] group-hover:text-[#f7841e] transition-colors leading-[1.1]">
                          <Link href={`/journal/${featuredStory.slug}`}>
                            {featuredStory.title}
                          </Link>
                        </h2>

                        <p className="text-sm text-[#57534e] leading-relaxed line-clamp-3">
                          {featuredStory.excerpt ||
                            featuredStory.subtitle ||
                            featuredStory.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 sm:px-7 pb-6 pt-4 border-t border-[#efece6] flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-8 w-8 shrink-0 rounded-full bg-[#fdf4ec] text-[#f7841e] font-heading font-bold text-xs grid place-items-center">
                          {getAuthorInitials(featuredStory.authorName)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#102019] truncate">
                            {featuredStory.authorName}
                          </p>
                          <p className="text-[11px] text-[#6b665f] truncate">
                            {featuredStory.authorRole}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveStory(featuredStory)}
                          className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#e3ddd3] bg-[#faf8f4] hover:border-[#f7841e] hover:text-[#f7841e] px-3.5 py-2 text-xs font-semibold text-[#102019] transition-colors cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Preview</span>
                        </button>
                        <Link
                          href={`/journal/${featuredStory.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#f7841e] hover:bg-[#de7110] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors"
                        >
                          <span>Read Story</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>

                  {/* Right: Stacked Recent Dispatches */}
                  <div className="lg:col-span-5 rounded-[14px] border border-[#e7e3dc] bg-white p-5 sm:p-6 flex flex-col justify-between shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-[#efece6] pb-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f7841e]">
                          Recent Dispatches
                        </p>
                        <span className="text-xs font-medium text-[#6b665f] tabular-nums">
                          {sideStories.length} Latest
                        </span>
                      </div>

                      <div className="divide-y divide-[#efece6]">
                        {sideStories.map((story) => (
                          <div key={story.id} className="py-4 first:pt-1 last:pb-1">
                            <Link
                              href={`/journal/${story.slug}`}
                              className="group flex items-start gap-3.5"
                            >
                              <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-[8px] bg-[#f4f0e8] border border-[#efece6]">
                                <BlogCoverMedia
                                  src={story.image}
                                  alt={story.title}
                                  category={story.category}
                                  readingTimeMin={story.readingTimeMin}
                                />
                              </div>

                              <div className="min-w-0 flex-1 space-y-1">
                                <span className="inline-block text-[10.5px] font-semibold uppercase tracking-wider text-[#f7841e]">
                                  {story.category}
                                </span>
                                <h3 className="font-heading text-base font-bold text-[#102019] group-hover:text-[#f7841e] transition-colors leading-snug line-clamp-2">
                                  {story.title}
                                </h3>
                                <p className="text-[11px] text-[#6b665f] tabular-nums">
                                  {formatPublishedDate(story.publishedAt)} ·{" "}
                                  {story.readingTimeMin} min read
                                </p>
                              </div>
                            </Link>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-[#efece6] flex items-center justify-between text-xs">
                      <span className="text-[#6b665f]">
                        Explore by mountain category above
                      </span>
                      <Link
                        href="/destinations"
                        className="inline-flex items-center gap-1 font-semibold text-[#102019] hover:text-[#f7841e]"
                      >
                        <span>View Treks</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                /* Single-story fallback layout */
                <article className="group rounded-[14px] overflow-hidden bg-white border border-[#e7e3dc] shadow-[0_1px_3px_rgba(28,25,23,0.04)] grid grid-cols-1 lg:grid-cols-12">
                  <Link
                    href={`/journal/${featuredStory.slug}`}
                    className="lg:col-span-7 relative min-h-[260px] sm:min-h-[340px] overflow-hidden bg-[#f4f0e8]"
                  >
                    <BlogCoverMedia
                      src={featuredStory.image}
                      alt={featuredStory.title}
                      category={featuredStory.category}
                      readingTimeMin={featuredStory.readingTimeMin}
                      priority
                    />
                  </Link>
                  <div className="lg:col-span-5 p-7 sm:p-8 flex flex-col justify-between gap-6">
                    <div className="space-y-3">
                      <span className="inline-block rounded-[6px] bg-[#fdf4ec] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#de7110]">
                        {featuredStory.category}
                      </span>
                      <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#102019] group-hover:text-[#f7841e] transition-colors leading-[1.1]">
                        <Link href={`/journal/${featuredStory.slug}`}>
                          {featuredStory.title}
                        </Link>
                      </h2>
                      <p className="text-sm text-[#57534e] leading-relaxed line-clamp-3">
                        {featuredStory.excerpt || featuredStory.description}
                      </p>
                    </div>
                    <Link
                      href={`/journal/${featuredStory.slug}`}
                      className="inline-flex self-start items-center gap-1.5 rounded-[8px] bg-[#f7841e] hover:bg-[#de7110] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors"
                    >
                      <span>Read Full Story</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              )}
            </RevealCard>
          </section>
        )}

        {/* 3. REMAINING OR FILTERED ARTICLES GRID */}
        {(filteredStories.length === 0 || gridStories.length > 0) && (
          <section aria-label="Field Journal Articles" className="space-y-7">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e7e3dc] pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f7841e]">
                  {showSpotlight ? "More Dispatches" : "Filtered Articles"}
                </p>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#102019] mt-0.5">
                  {selectedCategory === "All"
                    ? "All Field Notes & Trail Guides"
                    : `${selectedCategory} Articles`}
                </h2>
              </div>
              <p className="text-xs font-medium text-[#6b665f] tabular-nums">
                Showing{" "}
                {showSpotlight ? gridStories.length : filteredStories.length}{" "}
                {(showSpotlight
                  ? gridStories.length
                  : filteredStories.length) === 1
                  ? "article"
                  : "articles"}
              </p>
            </div>

            {filteredStories.length === 0 ? (
              <div className="rounded-[12px] border border-dashed border-[#d8d0c3] bg-white p-12 text-center space-y-4">
                <p className="font-heading text-2xl font-bold text-[#102019]">
                  No articles match your search
                </p>
                <p className="text-sm text-[#57534e] max-w-md mx-auto">
                  Try another keyword or clear your category filter to view all
                  Himalayan expedition journals.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("All");
                    setSearchQuery("");
                  }}
                  className="inline-flex items-center gap-2 rounded-[8px] bg-[#f7841e] hover:bg-[#de7110] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors cursor-pointer"
                >
                  Clear Search &amp; Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {gridStories.map((story, idx) => (
                  <RevealCard
                    key={story.id}
                    delayMs={(idx % 3) * 70}
                    className="h-full"
                  >
                    <article
                      id={story.slug}
                      className="group h-full rounded-[12px] bg-white border border-[#e7e3dc] shadow-[0_1px_3px_rgba(28,25,23,0.04)] hover:border-[#f7841e]/50 transition-colors flex flex-col justify-between overflow-hidden"
                    >
                      <div>
                        <Link
                          href={`/journal/${story.slug}`}
                          className="block relative aspect-[16/10] w-full overflow-hidden bg-[#f4f0e8]"
                        >
                          <BlogCoverMedia
                            src={story.image}
                            alt={story.title}
                            category={story.category}
                            readingTimeMin={story.readingTimeMin}
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-70 group-hover:opacity-50 transition-opacity" />

                          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                            <span className="rounded-[6px] bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#102019]">
                              {story.category}
                            </span>
                            <span className="rounded-[6px] bg-[#091e15]/80 px-2.5 py-1 text-[10px] font-semibold text-white tabular-nums">
                              {story.readingTimeMin} min
                            </span>
                          </div>
                        </Link>

                        <div className="p-5 sm:p-6 space-y-2">
                          <div className="flex items-center gap-2 text-[11px] font-medium text-[#6b665f]">
                            <span>{formatPublishedDate(story.publishedAt)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{story.authorName}</span>
                          </div>

                          <h3 className="font-heading text-xl font-bold text-[#102019] group-hover:text-[#f7841e] transition-colors leading-snug line-clamp-2">
                            <Link href={`/journal/${story.slug}`}>
                              {story.title}
                            </Link>
                          </h3>

                          <p className="text-xs sm:text-sm text-[#57534e] leading-relaxed line-clamp-2">
                            {story.excerpt || story.subtitle || story.description}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-[#efece6] flex items-center justify-between gap-3">
                        <Link
                          href={`/journal/${story.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f7841e] hover:text-[#de7110] transition-colors"
                        >
                          <span>Read Article</span>
                          <ArrowRight
                            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </Link>

                        <button
                          type="button"
                          onClick={() => setActiveStory(story)}
                          className="inline-flex items-center gap-1 rounded-[6px] bg-[#faf8f4] hover:border-[#f7841e] hover:text-[#f7841e] border border-[#e3ddd3] px-2.5 py-1 text-[11px] font-semibold text-[#57534e] transition-colors cursor-pointer"
                        >
                          <Eye className="h-3 w-3" aria-hidden="true" />
                          <span>Preview</span>
                        </button>
                      </div>
                    </article>
                  </RevealCard>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {/* 4. QUICK-PREVIEW MODAL */}
      {activeStory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeStory.title}
          onClick={() => setActiveStory(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-blog-scale-in bg-white rounded-[16px] max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-5 relative max-h-[90vh] overflow-y-auto border border-[#e7e3dc]"
          >
            <button
              onClick={() => setActiveStory(null)}
              type="button"
              aria-label="Close article preview"
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#faf8f4] border border-[#e3ddd3] hover:border-[#f7841e] hover:text-[#f7841e] flex items-center justify-center text-[#102019] transition-colors cursor-pointer"
            >
              <X className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            </button>

            <div className="pr-10 space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-[6px] bg-[#fdf4ec] px-2.5 py-0.5 text-[#de7110]">
                  {activeStory.category}
                </span>
                <span className="text-[#6b665f]">
                  {formatPublishedDate(activeStory.publishedAt)}
                </span>
                <span aria-hidden="true" className="text-[#d8d0c3]">
                  ·
                </span>
                <span className="text-[#6b665f]">
                  {activeStory.readingTimeMin} min read
                </span>
              </div>

              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#102019] leading-tight">
                {activeStory.title}
              </h2>

              {activeStory.subtitle && (
                <p className="text-sm sm:text-base italic text-[#57534e]">
                  {activeStory.subtitle}
                </p>
              )}
            </div>

            {activeStory.image?.trim() && (
              <div className="h-56 sm:h-64 rounded-[12px] overflow-hidden border border-[#e7e3dc]">
                <BlogCoverMedia
                  src={activeStory.image}
                  alt={activeStory.title}
                  category={activeStory.category}
                  readingTimeMin={activeStory.readingTimeMin}
                />
              </div>
            )}

            <p className="text-sm sm:text-base text-[#57534e] leading-relaxed">
              {activeStory.excerpt || activeStory.description}
            </p>

            <div className="flex items-center justify-between gap-4 rounded-[10px] bg-[#faf8f4] border border-[#efece6] p-3.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-8 w-8 shrink-0 rounded-full bg-[#fdf4ec] text-[#f7841e] font-heading text-xs font-bold grid place-items-center">
                  {getAuthorInitials(activeStory.authorName)}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#102019] truncate">
                    {activeStory.authorName}
                  </p>
                  <p className="text-[11px] text-[#6b665f] truncate">
                    {activeStory.authorRole}
                  </p>
                </div>
              </div>

              {activeStory.tags.length > 0 && (
                <div className="hidden sm:flex items-center gap-1.5">
                  {activeStory.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-[6px] bg-white border border-[#e3ddd3] px-2.5 py-0.5 text-[10px] font-medium text-[#57534e]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#efece6]">
              <Link
                href={`/journal/${activeStory.slug}`}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-[8px] bg-[#f7841e] hover:bg-[#de7110] py-3 px-6 text-xs font-semibold uppercase tracking-wider text-white transition-colors"
              >
                <span>Open Full Article</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <button
                onClick={() => setActiveStory(null)}
                type="button"
                className="rounded-[8px] border border-[#e3ddd3] bg-white hover:border-[#102019] px-5 py-3 text-xs font-semibold text-[#102019] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
