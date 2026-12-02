import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

export default function HomeValueStrip() {
  return (
    <section
      aria-label="Nepal Frontier Trek introduction"
      className="w-full bg-white border-b border-[#e3ddd3] py-6 sm:py-7"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="max-w-2xl space-y-2">
          <p className="text-[15px] sm:text-base text-[#0f2e21] leading-relaxed">
            Kathmandu-based licensed trekking operator guiding small-group and
            private expeditions across Nepal, Tibet, and Bhutan with direct local
            pricing.
          </p>
          <p className="inline-flex items-center gap-2 text-[13px] text-[#57534e]">
            <ShieldCheck className="w-4 h-4 text-[#1f6e91] shrink-0" strokeWidth={1.6} />
            <span>
              TAAN, NMA &amp; NTB Registered · Direct Thamel Operations
            </span>
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
          <Link
            href="/destinations"
            className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#f7841e] hover:bg-[#de7110] text-white px-5 py-2.5 text-sm font-medium transition-colors"
          >
            <span>Explore Treks</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-[10px] border border-[#0f2e21]/20 hover:border-[#0f2e21] bg-white text-[#0f2e21] px-5 py-2.5 text-sm font-medium transition-colors"
          >
            <span>Request a Custom Itinerary</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
