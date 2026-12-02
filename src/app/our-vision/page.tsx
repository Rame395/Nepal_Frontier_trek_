import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  HeartHandshake,
  Mountain,
  ShieldCheck,
} from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Our Vision",
  description:
    "How Nepal Frontier Trek leads responsible, Sherpa-guided Himalayan treks and expeditions out of Kathmandu with fair porter welfare and transparent pricing.",
};

const PILLARS = [
  {
    number: "01",
    icon: Compass,
    title: "Local Sherpa Leadership",
    desc: "Every trek is organized directly by licensed Nepali mountain leaders who grew up on these trails—bringing real route judgement, weather awareness, and cultural familiarity instead of outsourced agencies.",
  },
  {
    number: "02",
    icon: Mountain,
    title: "Acclimatisation Before Speed",
    desc: "High altitude rewards patience. We design measured daily ascents, rest days in acclimatisation hubs like Namche Bazaar and Samagaon, and carry calibrated pulse oximeters on every high-pass route.",
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Transparent Kathmandu Pricing",
    desc: "Trekkers work directly with our Thamel operations desk with honest USD tariffs covering permits, guides, porters, lodges, and domestic flights—without overseas middleman markups or hidden add-ons.",
  },
  {
    number: "04",
    icon: HeartHandshake,
    title: "Trail & Community Stewardship",
    desc: "Fair wages, full porter insurance, proper alpine gear for crew, and staying at locally owned teahouses ensure your journey keeps economic value directly inside mountain villages.",
  },
];

export default function OurVisionPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Company", path: "/about" },
          { name: "Our Vision", path: "/our-vision" },
        ])}
      />

      <main className="min-h-screen bg-[#fcfbf9] text-[#102019]">
        <CompanyPageHero
          eyebrow="Company · Kathmandu, Nepal"
          title="Our Vision for Himalayan Travel"
          subtitle="Walking through the high Himalaya should leave mountain communities stronger, keep every guest safe through honest pacing, and feel personal from first email to final flight."
          imageSrc="/images/trips/hero-ama-dablam.jpg"
          imageAlt="Ama Dablam rising above sunlit Himalayan valleys in Nepal"
          objectPosition="object-top"
        />

        <div className="w-full py-14 sm:py-18 px-5 sm:px-8">
          <div className="max-w-5xl mx-auto space-y-10">
            {/* Grounded Editorial Quote / Purpose Block */}
            <div className="rounded-[12px] border border-[#e7e3dc] border-l-4 border-l-[#f7841e] bg-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f7841e]">
                  Looking Ahead · 2026 &amp; Beyond
                </p>
                <p className="text-base sm:text-lg font-medium text-[#102019] leading-relaxed">
                  Small-group Himalayan trekking that trades rushed checklists
                  for acclimatised itineraries, direct Nepali operations, and
                  respectful partnerships across Nepal, Tibet, and Bhutan.
                </p>
              </div>

              <div className="shrink-0">
                <Link
                  href="/destinations"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-[8px] bg-[#f7841e] hover:bg-[#de7110] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors"
                >
                  <span>Explore Open Routes</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Four Practical Pillars */}
            <div className="grid sm:grid-cols-2 gap-5">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <article
                    key={pillar.number}
                    className="rounded-[12px] border border-[#e7e3dc] bg-white p-6 sm:p-7 space-y-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid h-10 w-10 place-items-center rounded-[8px] bg-[#fdf4ec] text-[#f7841e]">
                        <Icon className="w-5 h-5 stroke-[1.75]" />
                      </span>
                      <span className="font-heading text-lg font-bold text-[#f7841e] tabular-nums">
                        {pillar.number}
                      </span>
                    </div>
                    <h2 className="font-heading text-xl font-bold text-[#102019] leading-snug">
                      {pillar.title}
                    </h2>
                    <p className="text-sm text-[#57534e] leading-relaxed">
                      {pillar.desc}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
