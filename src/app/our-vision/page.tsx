import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  HeartHandshake,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Our Vision & Mission",
  description:
    "Discover Nepal Frontier Treks' mission, vision, and 4 Pillars of Happiness business model supporting local guides, porters, and Himalayan communities.",
};

const PILLARS = [
  {
    number: "01",
    icon: Compass,
    title: "Pillar 1 – Purpose",
    desc: "We value Nepal's mountains and its people, planning every journey around sustainable tourism, local guides, porters, teahouses, and community initiatives in education, healthcare, and conservation.",
  },
  {
    number: "02",
    icon: Sparkles,
    title: "Pillar 2 – Flexibility",
    desc: "We adapt to changing circumstances while staying committed to people and nature—offering life-long deposits, ethical booking procedures, easy cancellations, and supportive scheduling for our crew.",
  },
  {
    number: "03",
    icon: TrendingUp,
    title: "Pillar 3 – Growth",
    desc: "We measure growth by the impact we create—investing in guide leadership and safety training, developing local supply chains, and keeping tourism revenue within mountain communities.",
  },
  {
    number: "04",
    icon: HeartHandshake,
    title: "Pillar 4 – Connection",
    desc: "Every journey begins with genuine connection—operating on Leave No Trace principles, reducing single-use plastic, and encouraging climate-aware trekking in protected areas like Sagarmatha National Park.",
  },
];

const VISION_POINTS = [
  "Growing sustainable tourism practices across every route we operate",
  "Expanding opportunities for local guides and mountain communities",
  "Introducing more trekkers to lesser known regions beyond Everest and Annapurna",
  "Setting a higher standard for safety and transparency in Himalayan trekking",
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

      <div className="min-h-screen bg-[#fcfbf9] text-[#102019]">
        <CompanyPageHero
          eyebrow="Company · Kathmandu, Nepal"
          title="Our Vision & Mission"
          subtitle="We want Nepal Frontier Treks to be the reason more travelers choose to experience the Himalayas responsibly, walking trails that respect local communities and the fragile mountain environment they depend on."
          imageSrc="/images/trips/hero-ama-dablam.jpg"
          imageAlt="Ama Dablam rising above sunlit Himalayan valleys in Nepal"
          objectPosition="object-top"
        />

        <div className="w-full py-14 sm:py-18 px-5 sm:px-8">
          <div className="max-w-5xl mx-auto space-y-10">
            {/* Vision & Economic Multiplier Block */}
            <div className="rounded-[12px] border border-[#e7e3dc] border-l-4 border-l-[#f7841e] bg-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f7841e]">
                  Our Vision
                </p>
                <p className="text-base sm:text-lg font-medium text-[#102019] leading-relaxed">
                  Our vision goes beyond a single trek. We&apos;re working toward
                  a future where every trip we run supports the guides, porters,
                  and villages that make Nepal trekking possible in the first
                  place—and keeps Sherpa, Gurung, Tamang, and Magar traditions
                  alive and authentic.
                </p>
                <ul className="grid sm:grid-cols-2 gap-2 pt-1">
                  {VISION_POINTS.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-xs sm:text-sm text-[#57534e]"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#f7841e] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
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
      </div>
    </>
  );
}
