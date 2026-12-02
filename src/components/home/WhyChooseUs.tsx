import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface Pillar {
  number: string;
  metric: string;
  title: string;
  description: string;
}

const FEATURED_PILLARS: Pillar[] = [
  {
    number: "01",
    metric: "24/7",
    title: "24/7 Heli Rescue & Oximeter Checks",
    description:
      "Twice-daily blood-oxygen readings above 3,000 m, Garmin inReach satellite tracking, and direct Thamel rescue dispatch with your high-altitude insurer.",
  },
  {
    number: "02",
    metric: "100%",
    title: "Native Sherpa & Tamang Lead Guides",
    description:
      "Government-licensed guides born in Solukhumbu, Langtang, and Gorkha—salaried year-round with full medical insurance and alpine kit.",
  },
];

const SUPPORTING_PILLARS: Pillar[] = [
  {
    number: "03",
    metric: "1:4",
    title: "Max 1:4 Guide-to-Trekker Ratio",
    description:
      "Tight guide-to-guest ratios and flexible daily pacing so acclimatisation stops and rest days adjust to how you actually feel.",
  },
  {
    number: "04",
    metric: "5,400 m+",
    title: "Off-Beaten Mustang & Dolpo Routes",
    description:
      "In-house restricted-area permits and teahouse-to-camp logistics for Upper Mustang, Nar Phu, and Dolpo—well beyond the crowded trails.",
  },
  {
    number: "05",
    metric: "20 kg",
    title: "All Permits & Gear Check in Kathmandu",
    description:
      "TIMS, Sagarmatha, ACAP, and MCAP permits arranged before you land, plus an in-person Thamel gear briefing and strict 20 kg IPPG porter cap.",
  },
  {
    number: "06",
    metric: "Direct",
    title: "Direct Local USD Pricing",
    description:
      "Book straight with our Kathmandu operations desk on an itemized USD tariff covering permits, flights, lodges, and crew—zero overseas markups.",
  },
];

const REGISTRY_SPECS = [
  { label: "ESTABLISHED", value: "2012", editorial: true },
  { label: "TREKS COMPLETED", value: "4,800+", editorial: true },
  { label: "GOVT. REG. NO.", value: "58177/068", editorial: false },
  { label: "NTB LICENSE", value: "1509", editorial: false },
];

function TopographicPattern() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
        fill="none"
      >
        <g stroke="#d4cbb9" strokeWidth="1.1" opacity="0.45">
          {/* Upper-left ridge contours */}
          <path d="M-80 180 C60 110 190 95 310 155 C410 205 470 300 390 385 C305 475 130 445 -60 490" />
          <path d="M-90 225 C45 155 170 145 270 195 C355 235 405 310 340 375 C270 445 115 415 -75 450" />
          <path d="M-95 270 C35 205 145 195 225 235 C295 270 335 320 285 368 C230 420 100 385 -85 412" />
          <ellipse cx="145" cy="295" rx="95" ry="48" transform="rotate(-12 145 295)" />
          <ellipse cx="148" cy="296" rx="52" ry="25" transform="rotate(-12 148 296)" />

          {/* Center-to-right Himalayan pass contours */}
          <path d="M520 -40 C610 110 740 165 920 145 C1110 124 1270 25 1500 95" />
          <path d="M580 -35 C655 85 775 130 935 112 C1095 95 1245 15 1485 65" />
          <path d="M645 -30 C710 60 815 95 950 80 C1085 66 1225 8 1470 38" />

          {/* Lower-right valley saddle contours */}
          <path d="M880 940 C930 780 1045 660 1210 640 C1340 624 1435 675 1520 650" />
          <path d="M940 945 C985 805 1085 705 1230 688 C1345 674 1435 715 1515 696" />
          <path d="M1005 950 C1045 830 1130 748 1255 735 C1355 724 1435 755 1510 742" />
          <ellipse cx="1290" cy="835" rx="135" ry="62" transform="rotate(8 1290 835)" />
          <ellipse cx="1292" cy="836" rx="76" ry="34" transform="rotate(8 1292 836)" />

          {/* Mid-field subtle elevation sweep */}
          <path d="M460 560 C630 515 790 545 960 485 C1130 425 1295 360 1510 410" />
          <path d="M490 615 C655 570 810 595 985 535 C1155 478 1310 415 1515 462" />
          <path d="M-40 720 C140 675 305 710 475 765 C650 822 775 815 910 880" />
        </g>
      </svg>
    </div>
  );
}

export default function WhyChooseUs() {
  return (
    <section
      id="why-nepal-frontier-trek"
      aria-label="Why trek with Nepal Frontier Trek"
      className="relative w-full bg-[#f4f0e8] py-16 sm:py-20 lg:py-24 border-b border-[#dfd7c9]"
    >
      <TopographicPattern />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Sticky Left Column */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 self-start space-y-6">
          <div className="space-y-3">
            <p className="font-mono text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#f7841e]">
              Field Operations · Thamel, Kathmandu
            </p>

            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-[-0.02em] leading-[1.08] text-[#102019]">
              Why Nepal Frontier
            </h2>
          </div>

          <p className="text-[15px] leading-[1.7] text-[#57534e]">
            We organize private, fully supported treks across Nepal, Tibet, and
            Bhutan directly from our operations office in Thamel—combining
            native Sherpa leadership, structured acclimatisation, and direct
            local USD pricing.
          </p>

          {/* Bordered Technical Registry Spec Table */}
          <div className="rounded-[10px] border border-[#d6cdbe] bg-[#faf8f4] overflow-hidden">
            <div className="px-3.5 py-2 border-b border-[#e3dcd0] bg-[#efeae0]/70 flex items-center justify-between font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#57534e]">
              <span>KATHMANDU REGISTRY</span>
              <span>TAAN · NMA · NTB</span>
            </div>

            <div className="grid grid-cols-2 gap-px bg-[#e3dcd0]">
              {REGISTRY_SPECS.map((spec) => (
                <div key={spec.label} className="bg-[#faf8f4] px-3.5 py-3">
                  <span className="block font-mono text-[10.5px] font-medium tracking-[0.05em] text-[#6b665f]">
                    {spec.label}
                  </span>
                  <span
                    className={
                      spec.editorial
                        ? "mt-1 block font-editorial text-[22px] font-semibold leading-tight text-[#102019] tabular-nums"
                        : "mt-1.5 block font-mono text-[13px] font-semibold leading-tight text-[#102019] tabular-nums"
                    }
                  >
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Tightened Left-Aligned CTAs */}
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
            <Link
              href="/about"
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto rounded-[10px] bg-[#f7841e] hover:bg-[#de7110] text-white px-5 py-2.5 text-sm font-semibold transition-colors shadow-[0_2px_10px_rgba(247,132,30,0.18)]"
            >
              <span>About our Kathmandu team</span>
              <ArrowUpRight className="w-4 h-4 stroke-[2]" />
            </Link>

            <Link
              href="/why-nepal-frontier-trek"
              className="inline-flex items-center justify-center w-full sm:w-auto rounded-[10px] border border-[#102019]/20 bg-[#faf8f4] hover:border-[#102019] text-[#102019] px-5 py-2.5 text-sm font-semibold transition-colors"
            >
              Read our safety charter
            </Link>
          </div>
        </div>

        {/* Right Column: Anchor Photograph + Varied 2-Column Pillars */}
        <div className="lg:col-span-7 space-y-6">
          {/* Anchor Field Photograph */}
          <div className="relative rounded-[14px] overflow-hidden border border-[#d6cdbe] bg-[#102019] aspect-[16/9] sm:aspect-[21/10]">
            <Image
              src="/images/home-camp.jpg"
              alt="Glowing expedition tents at Khumbu Glacier camp beneath Mount Everest at dusk"
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#102019]/65 via-transparent to-transparent"
            />
            <span className="absolute bottom-3 left-3 rounded-[6px] bg-[#102019]/78 backdrop-blur-xs border border-white/15 px-3 py-1 font-mono text-[11px] text-white/95">
              KHUMBU GLACIER CAMP · 5,364 M
            </span>
          </div>

          {/* Highlighted Core Differentiators (01-02) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {FEATURED_PILLARS.map((item) => (
              <article
                key={item.number}
                className="rounded-[12px] bg-[#fcfbf8] border border-[#d8d0c2] p-5 sm:p-6 shadow-[0_2px_10px_rgba(16,32,25,0.04)] hover:border-[#f7841e]/45 transition-colors flex flex-col"
              >
                <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-[#eae3d7]">
                  <span className="font-mono text-xs font-semibold text-[#f7841e] tabular-nums">
                    {item.number}
                  </span>
                  <span className="font-editorial text-[26px] font-semibold leading-none text-[#102019] tabular-nums">
                    {item.metric}
                  </span>
                </div>

                <h3 className="mt-4 font-heading text-[18px] font-semibold leading-snug text-[#102019]">
                  {item.title}
                </h3>

                <p className="mt-2 text-[14px] leading-[1.68] text-[#57534e]">
                  {item.description}
                </p>
              </article>
            ))}
          </div>

          {/* Remaining Clean Open Entries (03-06) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6 pt-2">
            {SUPPORTING_PILLARS.map((item) => (
              <article
                key={item.number}
                className="pt-5 border-t border-[#d8d0c2]"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#6b665f] tabular-nums">
                    {item.number}
                  </span>
                  <span className="font-editorial text-[20px] font-semibold leading-none text-[#102019] tabular-nums">
                    {item.metric}
                  </span>
                </div>

                <h3 className="mt-3 font-heading text-[16.5px] font-semibold leading-snug text-[#102019]">
                  {item.title}
                </h3>

                <p className="mt-1.5 text-[14px] leading-[1.65] text-[#57534e]">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
