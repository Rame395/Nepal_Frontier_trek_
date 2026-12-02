import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

interface HighlightItem {
  id: string;
  title: string;
  description: string;
  icon: ReactNode;
}

function SafetyRescueIcon() {
  return (
    <svg
      viewBox="0 0 40 40"
      className="w-10 h-10 shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="nft-safety-red"
          x1="6"
          y1="4"
          x2="34"
          y2="36"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
      </defs>
      <path
        d="M20 3.5L33 8.8V19.6C33 27.9 27.4 34.4 20 36.8C12.6 34.4 7 27.9 7 19.6V8.8L20 3.5Z"
        fill="url(#nft-safety-red)"
      />
      <path
        d="M20 5.4L31.2 10V19.6C31.2 26.8 26.4 32.5 20 34.8C13.6 32.5 8.8 26.8 8.8 19.6V10L20 5.4Z"
        stroke="#fca5a5"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      {/* Crisp medical cross */}
      <rect x="17.5" y="12.5" width="5" height="14" rx="1.4" fill="#ffffff" />
      <rect x="13" y="17" width="14" height="5" rx="1.4" fill="#ffffff" />
      {/* Warm gold pulse beacon accent */}
      <circle cx="31.5" cy="9.5" r="4" fill="#fbbf24" stroke="#fcfbf8" strokeWidth="1.5" />
    </svg>
  );
}

function SherpaGuidesIcon() {
  return (
    <svg
      viewBox="0 0 40 40"
      className="w-10 h-10 shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="nft-guide-sky"
          x1="20"
          y1="3"
          x2="20"
          y2="37"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>
        <clipPath id="nft-guide-badge-clip">
          <rect x="3" y="3" width="34" height="34" rx="10" />
        </clipPath>
      </defs>
      <rect x="3" y="3" width="34" height="34" rx="10" fill="url(#nft-guide-sky)" />
      <g clipPath="url(#nft-guide-badge-clip)">
        {/* Golden Himalayan sunrise */}
        <circle cx="28.5" cy="11.5" r="4.2" fill="#f59e0b" />
        <circle cx="28.5" cy="11.5" r="6.2" fill="#f59e0b" fillOpacity="0.22" />
        {/* Secondary eastern ridge */}
        <path d="M18 33L28 16.5L39 33H18Z" fill="#0f766e" />
        <path d="M28 16.5L31.8 22.6L29.6 23.4L28 21.8L26.2 23.5L24.4 22.4L28 16.5Z" fill="#ffffff" />
        {/* Main alpine peak */}
        <path d="M2 33L16 12.5L29.5 33H2Z" fill="#1e40af" />
        <path d="M16 12.5L21 20.1L18.4 21.2L16 19.2L13.5 21.4L11.1 19.9L16 12.5Z" fill="#ffffff" />
        {/* Emerald valley floor */}
        <path d="M2 31.5C11 28.8 24 28.8 38 31.5V38H2V31.5Z" fill="#10b981" />
      </g>
      <rect
        x="3.5"
        y="3.5"
        width="33"
        height="33"
        rx="9.5"
        stroke="#0284c7"
        strokeOpacity="0.22"
      />
    </svg>
  );
}

function DirectPricingIcon() {
  return (
    <svg
      viewBox="0 0 40 40"
      className="w-10 h-10 shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="nft-pricing-emerald"
          x1="4"
          y1="4"
          x2="34"
          y2="34"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient
          id="nft-pricing-gold"
          x1="23"
          y1="21"
          x2="37"
          y2="35"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      {/* Emerald price tag / verified shield */}
      <rect x="4" y="5" width="28" height="28" rx="9" fill="url(#nft-pricing-emerald)" />
      {/* Crisp USD mark */}
      <path
        d="M18 11.5V26.5M21.4 14.5C21.4 13.1 19.9 12.3 18 12.3C16.1 12.3 14.7 13.2 14.7 14.6C14.7 16.2 16.4 16.8 18.2 17.3C20.2 17.8 21.7 18.5 21.7 20.3C21.7 21.9 20.1 22.9 18 22.9C15.9 22.9 14.4 21.9 14.3 20.5"
        stroke="#ffffff"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Gold verified badge */}
      <circle
        cx="29.5"
        cy="28.5"
        r="7.5"
        fill="url(#nft-pricing-gold)"
        stroke="#fcfbf8"
        strokeWidth="1.8"
      />
      <path
        d="M26.5 28.6L28.5 30.6L32.6 26.5"
        stroke="#102019"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const HIGHLIGHTS: HighlightItem[] = [
  {
    id: "safety-rescue",
    title: "24/7 Safety & Rescue",
    description:
      "Daily oximeter checks, Garmin inReach tracking, and direct Thamel rescue dispatch.",
    icon: <SafetyRescueIcon />,
  },
  {
    id: "sherpa-guides",
    title: "Native Sherpa Guides",
    description:
      "Licensed, year-round salaried guides born in Solukhumbu, Langtang, and Gorkha.",
    icon: <SherpaGuidesIcon />,
  },
  {
    id: "direct-pricing",
    title: "Direct Local Pricing",
    description:
      "Itemized USD rates straight from our Kathmandu desk—zero agency markups.",
    icon: <DirectPricingIcon />,
  },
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
      className="relative w-full bg-[#f4f0e8] py-14 sm:py-16 lg:py-20 border-b border-[#dfd7c9]"
    >
      <TopographicPattern />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Concise Left Column */}
        <div className="lg:col-span-5 space-y-5 lg:pt-2">
          <div className="space-y-3">
            <p className="font-mono text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#f7841e]">
              Field Operations · Thamel, Kathmandu
            </p>

            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.02em] leading-[1.08] text-[#102019]">
              Why Nepal Frontier
            </h2>
          </div>

          <p className="text-[15px] leading-[1.7] text-[#57534e]">
            Private, fully supported treks across Nepal, Tibet, and
            Bhutan—operated directly from our Kathmandu office with native
            Sherpa guides and transparent local pricing.
          </p>

          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11.5px] font-medium text-[#57534e] pt-1">
            <span>Est. 2012</span>
            <span aria-hidden="true">·</span>
            <span>4,800+ Treks</span>
            <span aria-hidden="true">·</span>
            <span>TAAN, NMA &amp; NTB Licensed</span>
          </p>

          <div className="pt-1">
            <Link
              href="/about"
              className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#f7841e] hover:bg-[#de7110] text-white px-5 py-2.5 text-sm font-semibold transition-colors shadow-[0_2px_10px_rgba(247,132,30,0.18)]"
            >
              <span>About our Kathmandu team</span>
              <ArrowUpRight className="w-4 h-4 stroke-[2]" />
            </Link>
          </div>
        </div>

        {/* Right Column: Anchor Photograph + 3 Multi-Color Highlight Cards */}
        <div className="lg:col-span-7 space-y-5">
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {HIGHLIGHTS.map((item) => (
              <article
                key={item.id}
                className="rounded-[12px] bg-[#fcfbf8] border border-[#d8d0c2] p-4 sm:p-5 shadow-[0_2px_10px_rgba(16,32,25,0.04)] hover:border-[#f7841e]/45 transition-colors flex flex-col"
              >
                <div className="mb-3">{item.icon}</div>

                <h3 className="font-heading text-[16.5px] font-semibold leading-snug text-[#102019]">
                  {item.title}
                </h3>

                <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[#57534e]">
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
