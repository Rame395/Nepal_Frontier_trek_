import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
  const latestPosts = posts.slice(0, 2);
  if (latestPosts.length === 0) return null;

  return (
    <section
      id="trail-resources"
      aria-label="Latest blogs from the Himalayas"
      className="w-full bg-[#faf8f4] py-16 sm:py-20 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#f7841e]">
              <span
                className="h-[2px] w-7 bg-[#f7841e]"
                aria-hidden="true"
              />
              <span>Travel Guides &amp; Trail Dispatches</span>
            </p>

            <h2 className="font-heading text-3xl sm:text-4xl lg:text-[40px] font-semibold tracking-tight leading-[1.12]">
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

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-7 lg:gap-8">
          {latestPosts.map((post) => (
            <Link
              key={post.id}
              href={`/journal/${post.slug}`}
              className="group block"
            >
              <div className="relative aspect-[16/10] w-full rounded-[14px] overflow-hidden bg-[#ece7de] border border-[#e3ddd3]">
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <span className="absolute top-3 left-3 rounded-[6px] bg-[#102019]/78 backdrop-blur-xs border border-white/15 px-2.5 py-1 text-[11px] font-medium text-white">
                  {post.category}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 text-[13px] font-medium text-[#6b665f] tabular-nums">
                <span>{`By ${post.authorName || "Nepal Frontier Team"}`}</span>
                <span className="text-[#c5bdb0]" aria-hidden="true">
                  |
                </span>
                <span>{formatPublishedDate(post.publishedAt)}</span>
                <span className="text-[#c5bdb0]" aria-hidden="true">
                  ·
                </span>
                <span>{post.readingTimeMin} min read</span>
              </div>

              <h3 className="mt-2 font-heading text-[20px] sm:text-[22px] font-semibold leading-[1.3] text-[#102019] group-hover:text-[#f7841e] transition-colors">
                {post.title}
              </h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
