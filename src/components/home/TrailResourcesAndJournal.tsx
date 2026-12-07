import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import type { JournalPostDTO } from "@/lib/types";

function formatPublishedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Recent Dispatch";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date);
}

export default function TrailResourcesAndJournal({
  posts,
}: {
  posts: JournalPostDTO[];
}) {
  const latestPosts = posts.slice(0, 3);
  if (latestPosts.length === 0) return null;

  const gridColsClass =
    latestPosts.length >= 3
      ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
      : "grid-cols-1 md:grid-cols-2";

  return (
    <section
      id="trail-resources"
      aria-label="Latest blogs from the Himalayas"
      className="w-full bg-[#faf8f4] py-16 sm:py-20 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <div className="inline-flex items-center gap-1" aria-hidden="true">
                <span className="h-[3px] w-6 rounded-full bg-[#102019]" />
                <span className="h-[3px] w-6 rounded-full bg-[#f7841e]" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#b85605]">
                Travel Guides &amp; Trail Dispatches
              </p>
            </div>

            <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight leading-[1.12]">
              <span className="text-[#102019]">Latest blogs from the </span>
              <span className="text-[#f7841e]">Himalayas</span>
            </h2>
          </div>

          <Link
            href="/journal"
            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto rounded-[10px] bg-[#f7841e] hover:bg-[#de7110] text-white px-5 py-2.5 text-sm font-semibold transition-colors shadow-[0_2px_10px_rgba(247,132,30,0.18)] shrink-0"
          >
            <span>View all posts</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.9} />
          </Link>
        </div>

        <div className={`mt-9 grid ${gridColsClass} gap-6 lg:gap-7`}>
          {latestPosts.map((post) => {
            const summary = (post.excerpt || post.subtitle || "").trim();
            return (
              <article
                key={post.id}
                className="group rounded-[16px] border border-[#e3ddd3] bg-white overflow-hidden flex flex-col shadow-[0_2px_10px_rgba(16,32,25,0.04)] hover:shadow-[0_14px_32px_rgba(16,32,25,0.10)] hover:border-[#f7841e]/50 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5"
              >
                <Link
                  href={`/journal/${post.slug}`}
                  className="relative aspect-[16/10] w-full bg-[#ece7de] overflow-hidden block"
                >
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    unoptimized={post.image.startsWith("/api/uploads/")}
                    sizes={
                      latestPosts.length >= 3
                        ? "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        : "(max-width: 768px) 100vw, 50vw"
                    }
                    className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <span className="absolute top-3 left-3 rounded-[8px] bg-[#091e15]/82 backdrop-blur-xs border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white">
                    {post.category}
                  </span>
                </Link>

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-medium text-[#6b665f] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#f7841e]" strokeWidth={1.8} />
                        <span>{formatPublishedDate(post.publishedAt)}</span>
                      </span>
                      <span aria-hidden="true" className="text-[#c5bdb0]">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#f7841e]" strokeWidth={1.8} />
                        <span>{post.readingTimeMin} min read</span>
                      </span>
                    </div>

                    <Link
                      href={`/journal/${post.slug}`}
                      className="mt-2.5 block font-heading text-[20px] sm:text-[21px] font-semibold leading-[1.28] text-[#102019] group-hover:text-[#f7841e] transition-colors line-clamp-2"
                    >
                      {post.title}
                    </Link>

                    {summary ? (
                      <p className="mt-2 text-[13.5px] leading-relaxed text-[#57534e] line-clamp-2">
                        {summary}
                      </p>
                    ) : null}
                  </div>

                  <div className="pt-4 border-t border-[#efeae0] flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-[#6b665f] truncate">
                      By {post.authorName || "Nepal Frontier Team"}
                    </span>

                    <Link
                      href={`/journal/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#f7841e] group-hover:text-[#de7110] transition-colors shrink-0"
                    >
                      <span>Read dispatch</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        strokeWidth={2}
                      />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
