import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Mountain,
  Sparkles,
  Tag,
} from "lucide-react";
import { FieldIcon } from "@/components/site/FieldIcon";
import { sanitizeRichHtml } from "@/lib/html-sanitize";
import { JsonLd } from "@/components/seo/JsonLd";
import { SafeImage } from "@/components/ui/SafeImage";
import {
  ArticleReadingProgress,
  ShareArticleButton,
} from "@/components/journal/ArticleReadingTools";
import {
  getJournalPostBySlug,
  getPublishedJournalPosts,
  getSiteSettings,
} from "@/lib/data";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildJournalMetadata,
  extractFaqsFromContent,
} from "@/lib/seo";

function getAuthorInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "NFT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export async function generateStaticParams() {
  try {
    const posts = await getPublishedJournalPosts();
    if (posts.length === 0) return [{ slug: "__placeholder__" }];
    return posts.map((post) => ({ slug: post.slug }));
  } catch {
    return [{ slug: "__placeholder__" }];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getJournalPostBySlug(slug),
    getSiteSettings(),
  ]);

  if (!post) {
    return {
      title: "Dispatch Not Found",
      robots: { index: false, follow: false },
    };
  }

  return buildJournalMetadata(post, settings);
}

function renderArticleBlocks(content: string) {
  const blocks = content.split(/\n{2,}/).filter((b) => b.trim().length > 0);
  return blocks.map((block, idx) => {
    const trimmed = block.trim();
    if (trimmed.startsWith("## ")) {
      return (
        <h2
          key={idx}
          className="font-heading text-2xl sm:text-3xl font-bold text-[#102019] pt-5 pb-2 border-b border-[#e7e3dc]"
        >
          {trimmed.replace(/^##\s+/, "")}
        </h2>
      );
    }
    if (trimmed.startsWith("### ")) {
      return (
        <h3
          key={idx}
          className="font-heading text-xl text-[#f7841e] pt-3 font-semibold"
        >
          {trimmed.replace(/^###\s+/, "")}
        </h3>
      );
    }
    if (trimmed.startsWith("- ")) {
      const items = trimmed
        .split("\n")
        .map((line) => line.replace(/^-\s+/, "").trim());
      return (
        <ul
          key={idx}
          className="space-y-2 rounded-[12px] border border-[#e7e3dc] bg-[#faf8f4] p-5 sm:p-6 text-sm sm:text-base text-[#57534e]"
        >
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#f7841e] shrink-0" />
              <span>{item.replace(/\*\*/g, "")}</span>
            </li>
          ))}
        </ul>
      );
    }
    if (trimmed.startsWith("*") && trimmed.endsWith("*")) {
      return (
        <p
          key={idx}
          className="border-l-4 border-[#f7841e] bg-[#faf8f4] px-5 py-3.5 rounded-r-[10px] text-base sm:text-lg italic text-[#102019] leading-relaxed"
        >
          {trimmed.slice(1, -1)}
        </p>
      );
    }
    return (
      <p key={idx} className="text-base text-[#57534e] leading-relaxed">
        {trimmed}
      </p>
    );
  });
}

async function JournalArticleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, settings, allPosts] = await Promise.all([
    getJournalPostBySlug(slug),
    getSiteSettings(),
    getPublishedJournalPosts(),
  ]);

  if (!post) {
    return (
      <div className="min-h-[70vh] bg-[#fcfbf9] flex flex-col items-center justify-center px-6 text-center pt-24">
        <h1 className="font-heading text-4xl font-bold text-[#102019]">
          Article Not Found
        </h1>
        <p className="mt-3 text-sm text-[#57534e]">
          This field journal article could not be located.
        </p>
        <Link
          href="/journal"
          className="mt-6 rounded-[8px] bg-[#f7841e] hover:bg-[#de7110] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors"
        >
          Back to Blog
        </Link>
      </div>
    );
  }

  const relatedPosts = allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);
  const publishedDisplay = new Date(post.publishedAt).toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    }
  );
  const hasRichHtml = /<[a-z][\s\S]*>/i.test(post.content);
  const extractedFaqs = extractFaqsFromContent(post.content);

  const keyTakeaways = Array.from(
    new Set([
      ...(post.telemetryWarning ? [post.telemetryWarning] : []),
      ...(post.focusKeyword ? [`Topic: ${post.focusKeyword}`] : []),
      ...extractedFaqs.slice(0, 3).map((f) => f.question),
    ])
  ).slice(0, 4);

  return (
    <div className="min-h-screen bg-[#fcfbf9] text-[#102019] pb-20">
      <ArticleReadingProgress />
      <JsonLd data={buildArticleJsonLd(post, settings)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/journal" },
          { name: post.title, path: `/journal/${post.slug}` },
        ])}
      />
      {extractedFaqs.length > 0 && (
        <JsonLd data={buildFaqJsonLd(extractedFaqs)} />
      )}

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 space-y-10">
        {/* Top Navigation Row */}
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/journal"
            className="inline-flex items-center gap-2 rounded-[8px] border border-[#e3ddd3] bg-white hover:border-[#f7841e] hover:text-[#f7841e] px-4 py-1.5 text-xs font-semibold text-[#102019] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Blog</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-[6px] bg-[#fdf4ec] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#de7110]">
              {post.category}
            </span>
            {post.isFeatured && (
              <span className="rounded-[6px] bg-[#102019] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                Featured
              </span>
            )}
          </div>
        </div>

        {/* Article Header */}
        <header className="max-w-4xl mx-auto space-y-5 animate-blog-fade-up">
          <h1 className="font-heading text-3xl sm:text-5xl font-bold text-[#102019] leading-[1.08] tracking-tight">
            {post.title}
          </h1>

          {post.subtitle && (
            <p className="text-lg sm:text-xl text-[#57534e] leading-relaxed">
              {post.subtitle}
            </p>
          )}

          {/* Author & Reading Meta Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[#e7e3dc] py-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 shrink-0 rounded-full bg-[#fdf4ec] text-[#f7841e] font-heading font-bold grid place-items-center">
                {getAuthorInitials(post.authorName)}
              </div>
              <div>
                <p className="text-sm font-bold text-[#102019]">
                  {post.authorName}
                </p>
                <p className="text-xs text-[#6b665f]">{post.authorRole}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#6b665f]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar
                  className="h-3.5 w-3.5 text-[#f7841e]"
                  aria-hidden="true"
                />
                {publishedDisplay}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock
                  className="h-3.5 w-3.5 text-[#f7841e]"
                  aria-hidden="true"
                />
                {post.readingTimeMin} min read
              </span>
              <ShareArticleButton title={post.title} />
            </div>
          </div>
        </header>

        {/* Optional Cover Image */}
        {post.image?.trim() && (
          <div className="relative h-[280px] sm:h-[440px] max-w-5xl mx-auto overflow-hidden rounded-[14px] border border-[#e7e3dc] bg-white shadow-[0_8px_28px_rgba(16,32,25,0.08)] animate-blog-fade-up">
            <SafeImage
              src={post.image}
              alt={post.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover"
            />
          </div>
        )}

        {/* Paper Editorial Article Body */}
        <article className="max-w-4xl mx-auto rounded-[14px] border border-[#e7e3dc] bg-white p-6 sm:p-10 lg:p-12 shadow-[0_1px_3px_rgba(28,25,23,0.04)] space-y-8">
          {/* Quick Summary & Key Takeaways (AEO / GEO block) */}
          <div className="rounded-[12px] border border-[#e3ddd3] bg-[#faf8f4] p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#f7841e]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Quick Summary &amp; Key Takeaways</span>
            </div>
            <p className="text-sm sm:text-[15px] text-[#102019] leading-relaxed font-medium">
              {post.excerpt}
            </p>
            {keyTakeaways.length > 0 && (
              <ul className="grid gap-2 pt-1 sm:grid-cols-2">
                {keyTakeaways.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2 text-xs sm:text-[13px] text-[#57534e]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#113224]"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {post.telemetryWarning && (
            <div className="rounded-[10px] border border-amber-500/30 bg-amber-50/70 px-5 py-4 flex items-center gap-3.5">
              <FieldIcon
                name={post.telemetryIcon}
                fallback="warning"
                className="h-5 w-5 shrink-0 text-amber-700"
              />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-800 block">
                  Trail Advisory
                </span>
                <span className="text-sm text-[#102019] font-medium">
                  {post.telemetryWarning}
                </span>
              </div>
            </div>
          )}

          <div>
            {hasRichHtml ? (
              <div
                className="region-seo-prose"
                dangerouslySetInnerHTML={{
                  __html: sanitizeRichHtml(post.content),
                }}
              />
            ) : (
              <div className="space-y-6">{renderArticleBlocks(post.content)}</div>
            )}
          </div>

          {post.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-6 border-t border-[#e7e3dc]">
              <Tag className="h-4 w-4 text-[#f7841e]" aria-hidden="true" />
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-[6px] bg-[#faf8f4] border border-[#e3ddd3] px-2.5 py-1 text-xs font-medium text-[#57534e]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </article>

        {/* Related Stories */}
        {relatedPosts.length > 0 && (
          <section className="max-w-5xl mx-auto pt-8 border-t border-[#e7e3dc] space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f7841e]">
                  Continue Reading
                </span>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#102019]">
                  More Stories from the Journal
                </h2>
              </div>
              <Link
                href="/journal"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#f7841e] hover:text-[#de7110]"
              >
                <span>All Articles</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/journal/${rel.slug}`}
                  className="group rounded-[12px] border border-[#e7e3dc] bg-white overflow-hidden hover:border-[#f7841e]/50 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f4f0e8]">
                      {rel.image?.trim() ? (
                        <SafeImage
                          src={rel.image}
                          alt={rel.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="h-full w-full bg-gradient-to-br from-[#091e15] to-[#102019] grid place-items-center p-4">
                          <Mountain className="h-7 w-7 text-[#f7841e]/55" />
                        </div>
                      )}
                    </div>

                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                        <span className="text-[#f7841e]">{rel.category}</span>
                        <span className="text-[#6b665f] tabular-nums">
                          {rel.readingTimeMin} min
                        </span>
                      </div>
                      <h3 className="font-heading text-lg font-bold text-[#102019] group-hover:text-[#f7841e] transition-colors leading-snug line-clamp-2">
                        {rel.title}
                      </h3>
                      <p className="text-xs text-[#57534e] line-clamp-2 leading-relaxed">
                        {rel.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-4 pt-1 flex items-center gap-1 text-xs font-semibold text-[#f7841e]">
                    <span>Read Article</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] bg-[#fcfbf9] flex items-center justify-center text-sm font-medium text-[#f7841e]">
          Loading article...
        </div>
      }
    >
      <JournalArticleContent params={params} />
    </Suspense>
  );
}
