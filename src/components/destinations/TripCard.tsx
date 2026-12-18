"use client";

import Link from "next/link";
import { SafeImage } from "@/components/ui/SafeImage";
import { ArrowUpRight, Clock, Mountain } from "lucide-react";
import type { TripDTO } from "@/lib/types";
import { formatTripTariffLabel } from "@/lib/booking";

export function TripCard({ trip }: { trip: TripDTO; index?: number }) {
  return (
    <Link
      href={`/destinations/${trip.slug}`}
      className="group relative block aspect-[4/5] overflow-hidden rounded-[14px] border border-[#dfd7c9] bg-[#091e15] shadow-md transition-all duration-300 hover:-translate-y-1 hover:border-[#f7841e]/70 hover:shadow-[0_18px_40px_-14px_rgba(9,30,21,0.35)]"
    >
      <SafeImage
        src={trip.image}
        alt={trip.name}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#091e15] via-[#091e15]/45 to-black/15" />

      <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
        <span className="rounded-[6px] border border-white/15 bg-[#091e15]/80 backdrop-blur-xs px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
          {trip.difficulty}
        </span>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-[#091e15]/75 border border-white/15 text-white transition-colors duration-300 group-hover:bg-[#f7841e] group-hover:text-white group-hover:border-[#f7841e]">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f7841e]">
          {trip.area}
        </p>
        <h3 className="mt-1 font-heading text-2xl font-bold uppercase tracking-tight leading-tight text-white">
          {trip.name}
        </h3>
        <div className="mt-2.5 flex items-center gap-4 text-xs text-white/85 tabular-nums">
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#f7841e]" /> {trip.days}{" "}
            {trip.days === 1 ? "day" : "days"}
          </span>
          <span className="flex items-center gap-1.5">
            <Mountain className="h-3.5 w-3.5 text-[#f7841e]" />{" "}
            {trip.maxAltitude.toLocaleString("en-US")} m
          </span>
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-white/75 line-clamp-2">
          {trip.tagline}
        </p>
        <div className="mt-4 flex items-end justify-between border-t border-white/15 pt-3 tabular-nums">
          <span className="text-[11px] uppercase tracking-wider text-white/65">
            From / person
          </span>
          <span className="font-heading text-xl font-bold text-[#f7841e]">
            {formatTripTariffLabel(trip, { prefix: "From " })}
          </span>
        </div>
      </div>
    </Link>
  );
}
