import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

interface HighlightItem {
  id: string;
  tag: string;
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

function TrailPacingIcon() {
  return (
    <svg
      viewBox="0 0 40 40"
      className="w-10 h-10 shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="nft-pace-orange"
          x1="4"
          y1="4"
          x2="36"
          y2="36"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="16" fill="url(#nft-pace-orange)" />
      <circle
        cx="20"
        cy="20"
        r="13.5"
        stroke="#ffedd5"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      {/* Outer compass tick dots */}
      <circle cx="20" cy="7.5" r="1.3" fill="#ffffff" />
      <circle cx="20" cy="32.5" r="1.3" fill="#fed7aa" />
      <circle cx="7.5" cy="20" r="1.3" fill="#fed7aa" />
      <circle cx="32.5" cy="20" r="1.3" fill="#fed7aa" />
      {/* Dual-tone expedition compass needle */}
      <path d="M26.5 13.5L22.2 22.2L17.8 17.8L26.5 13.5Z" fill="#ffffff" />
      <path d="M13.5 26.5L17.8 17.8L22.2 22.2L13.5 26.5Z" fill="#102019" />
      <circle cx="20" cy="20" r="2" fill="#fde047" stroke="#102019" strokeWidth="1" />
    </svg>
  );
}

const HIGHLIGHTS: HighlightItem[] = [
  {
    id: "leadership-safety",
    tag: "Altitude & First Aid",
    title: "Leadership & Safety",
    description:
      "Every trek is led by experienced guides trained in altitude safety, first aid, and emergency response, so you can focus on the view, not the what-ifs.",
    icon: <SafetyRescueIcon />,
  },
  {
    id: "local-expert-guide",
    tag: "Born on the Trail",
    title: "Local Expert Guide",
    description:
      "Our guides grew up near these trails. They know the shortcuts, the best tea houses, and the stories that make each route come alive.",
    icon: <SherpaGuidesIcon />,
  },
  {
    id: "customer-satisfaction",
    tag: "25,000+ Travelers",
    title: "Customer Satisfaction",
    description:
      "With over 25,000 delighted travelers and consistently high ratings, we let our track record do the talking.",
    icon: <DirectPricingIcon />,
  },
  {
    id: "custom-pace",
    tag: "Private & Small Group",
    title: "Flexible Trail Pacing",
    description:
      "Extra acclimatization days, preferred teahouse rooms, and daily schedules adjusted cleanly to your comfort.",
    icon: <TrailPacingIcon />,
  },
];

const METRICS = [
  { value: "Since 2012", label: "Kathmandu Operations" },
  { value: "25,000+", label: "Delighted Travelers" },
  { value: "100%", label: "Salaried Local Crew" },
  { value: "Direct", label: "Thamel Desk Pricing" },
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
        <g stroke="#d4cbb9" strokeWidth="1.1" opacity="0.42">
          <path d="M-80 180 C60 110 190 95 310 155 C410 205 470 300 390 385 C305 475 130 445 -60 490" />
          <path d="M-90 225 C45 155 170 145 270 195 C355 235 405 310 340 375 C270 445 115 415 -75 450" />
          <path d="M-95 270 C35 205 145 195 225 235 C295 270 335 320 285 368 C230 420 100 385 -85 412" />
          <ellipse
            cx="145"
            cy="295"
            rx="95"
            ry="48"
            transform="rotate(-12 145 295)"
          />
          <ellipse
            cx="148"
            cy="296"
            rx="52"
            ry="25"
            transform="rotate(-12 148 296)"
          />

          <path d="M520 -40 C610 110 740 165 920 145 C1110 124 1270 25 1500 95" />
          <path d="M580 -35 C655 85 775 130 935 112 C1095 95 1245 15 1485 65" />
          <path d="M645 -30 C710 60 815 95 950 80 C1085 66 1225 8 1470 38" />

          <path d="M880 940 C930 780 1045 660 1210 640 C1340 624 1435 675 1520 650" />
          <path d="M940 945 C985 805 1085 705 1230 688 C1345 674 1435 715 1515 696" />
          <path d="M1005 950 C1045 830 1130 748 1255 735 C1355 724 1435 755 1510 742" />
          <ellipse
            cx="1290"
            cy="835"
            rx="135"
            ry="62"
            transform="rotate(8 1290 835)"
          />
          <ellipse
            cx="1292"
            cy="836"
            rx="76"
            ry="34"
            transform="rotate(8 1292 836)"
          />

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
      className="relative w-full bg-[#f4f0e8] py-16 lg:py-24 border-b border-[#dfd7c9]"
    >
      <TopographicPattern />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        {/* Left Column: Balanced Editorial Story + Trust Metrics + Dual Actions */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="inline-flex items-center gap-1" aria-hidden="true">
                  <span className="h-[3px] w-6 rounded-full bg-[#102019]" />
                  <span className="h-[3px] w-6 rounded-full bg-[#f7841e]" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#b85605]">
                  Field Operations · Thamel, Kathmandu
                </p>
              </div>

              <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight leading-[1.08]">
                <span className="text-[#102019]">Why Nepal </span>
                <span className="text-[#f7841e]">Frontier</span>
              </h2>
            </div>

            <p className="text-[15px] leading-[1.7] text-[#57534e]">
              Since day one, we&apos;ve believed that trekking in Nepal should
              be handled by people who actually know the mountains. That&apos;s
              why every trip we run is backed by local expertise, safety-first
              planning, and a team that treats your journey like their own.
            </p>
          </div>

          {/* 2x2 Operational Proof Grid */}
          <div className="rounded-[14px] border border-[#dcd4c6] bg-[#dcd4c6] overflow-hidden grid grid-cols-2 gap-px">
            {METRICS.map((metric) => (
              <div key={metric.value} className="bg-[#fcfbf8] p-4 sm:p-5">
                <p className="font-heading text-2xl sm:text-[26px] font-semibold text-[#102019] leading-none tabular-nums">
                  {metric.value}
                </p>
                <p className="mt-1.5 text-xs font-medium text-[#57534e]">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/about"
              className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#f7841e] hover:bg-[#de7110] text-white px-5 py-3 text-sm font-semibold transition-colors shadow-[0_2px_10px_rgba(247,132,30,0.18)]"
            >
              <span>About our Kathmandu team</span>
              <ArrowUpRight className="w-4 h-4 stroke-[2]" />
            </Link>

            <Link
              href="/legal-documents"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#102019] hover:text-[#f7841e] underline underline-offset-4 decoration-[#102019]/25 hover:decoration-[#f7841e] transition-colors"
            >
              <span>Verify licenses &amp; permits</span>
            </Link>
          </div>
        </div>

        {/* Right Column: Basecamp Anchor Photo + Full-Color 2x2 Pillar Cards */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative rounded-[16px] overflow-hidden border border-[#d6cdbe] bg-[#102019] aspect-[16/9] sm:aspect-[21/10] shadow-xs">
            <Image
              src="/images/home-camp.jpg"
              alt="Glowing expedition tents at Khumbu Glacier camp beneath Mount Everest at dusk"
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#102019]/75 via-[#102019]/10 to-transparent"
            />
            <div className="absolute inset-x-4 bottom-3 flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-[6px] bg-[#102019]/80 backdrop-blur-xs border border-white/15 px-2.5 py-1 font-mono text-[11px] font-medium text-white/95 tabular-nums">
                KHUMBU GLACIER CAMP · 5,364 M
              </span>
              <span className="hidden sm:inline-flex rounded-[6px] bg-[#102019]/80 backdrop-blur-xs border border-white/15 px-2.5 py-1 text-[11px] font-medium text-white/90">
                TAAN · NMA · NTB Licensed
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {HIGHLIGHTS.map((item) => (
              <article
                key={item.id}
                className="group rounded-[14px] bg-[#fcfbf8] border border-[#dcd4c6] p-5 shadow-[0_2px_10px_rgba(16,32,25,0.03)] hover:border-[#f7841e]/55 hover:shadow-[0_10px_24px_rgba(16,32,25,0.07)] transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3.5">
                    {item.icon}
                    <span className="rounded-full bg-[#f4f0e8] px-2.5 py-0.5 text-[11px] font-medium text-[#57534e]">
                      {item.tag}
                    </span>
                  </div>

                  <h3 className="font-heading text-[18px] font-semibold leading-snug text-[#102019]">
                    {item.title}
                  </h3>

                  <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[#57534e]">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
