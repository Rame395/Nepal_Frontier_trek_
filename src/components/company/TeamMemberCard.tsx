"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Compass } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";

export interface TeamCardMember {
  id: string;
  name: string;
  role: string;
  experience: string;
  image: string;
  alt: string;
  quote: string;
}

const BIO_COLLAPSE_THRESHOLD = 190;

export function TeamMemberCard({ member }: { member: TeamCardMember }) {
  const [expanded, setExpanded] = useState(false);
  const bio = member.quote.trim();
  const isLongBio = bio.length > BIO_COLLAPSE_THRESHOLD;

  return (
    <article className="group rounded-[14px] border border-[#e7e3dc] bg-white overflow-hidden shadow-[0_1px_3px_rgba(28,25,23,0.04)] flex flex-col">
      <div className="p-3 pb-0">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[10px] bg-[#f4f0e8]">
          <SafeImage
            src={member.image}
            alt={member.alt}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
      </div>

      <div className="p-5 space-y-3 flex-1 flex flex-col">
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6b665f]">
            <Compass className="h-3.5 w-3.5 text-[#f7841e] shrink-0" />
            <span>{member.experience}</span>
          </div>
          <h3 className="font-heading text-2xl font-bold text-[#102019] tracking-tight">
            {member.name}
          </h3>
          <p className="text-xs sm:text-sm font-semibold text-[#f7841e]">
            {member.role}
          </p>
        </div>

        {bio && (
          <div className="rounded-[10px] border border-[#efece6] bg-[#faf8f4] p-3.5 space-y-2">
            <p
              className={`text-sm font-medium text-[#102019] leading-relaxed whitespace-pre-line ${
                isLongBio && !expanded ? "line-clamp-4" : ""
              }`}
            >
              {bio}
            </p>
            {isLongBio && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#f7841e] hover:text-[#de7110] transition-colors cursor-pointer"
              >
                <span>{expanded ? "Show less" : "Read full bio"}</span>
                {expanded ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
