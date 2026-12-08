import Link from "next/link";
import { Compass, Home, Mail, Map, Mountain } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-[82vh] bg-[#fcfbf9] px-5 py-24 sm:py-32 flex items-center justify-center">
      <div className="max-w-2xl w-full text-center space-y-6 rounded-[16px] border border-[#e7e3dc] bg-white p-8 sm:p-12 shadow-[0_8px_30px_rgba(16,32,25,0.06)]">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#f7841e]/12 text-[#f7841e]">
          <Mountain className="h-7 w-7" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#f7841e]">
            Error 404 · Trail Off-Route
          </p>
          <h1 className="font-heading text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#102019]">
            We Couldn&apos;t Find That Page
          </h1>
          <p className="mx-auto max-w-md text-sm sm:text-base text-[#57534e] leading-relaxed">
            The route, journal dispatch, or guide URL you requested may have
            moved. Let&apos;s get you back on a marked Himalayan trail.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-[#f7841e] hover:bg-[#de7110] px-6 text-sm font-semibold text-white transition-colors"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Back Home</span>
          </Link>
          <Link
            href="/destinations"
            className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-[#d2cec4] bg-[#faf8f4] hover:border-[#102019] px-5 text-sm font-semibold text-[#102019] transition-colors"
          >
            <Compass className="h-4 w-4 text-[#f7841e]" aria-hidden="true" />
            <span>Explore Destinations</span>
          </Link>
          <Link
            href="/treks"
            className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-[#d2cec4] bg-[#faf8f4] hover:border-[#102019] px-5 text-sm font-semibold text-[#102019] transition-colors"
          >
            <Map className="h-4 w-4 text-[#113224]" aria-hidden="true" />
            <span>Compare Treks</span>
          </Link>
          <Link
            href="/contact"
            className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-[#d2cec4] bg-[#faf8f4] hover:border-[#102019] px-5 text-sm font-semibold text-[#102019] transition-colors"
          >
            <Mail className="h-4 w-4 text-[#113224]" aria-hidden="true" />
            <span>Contact Us</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
