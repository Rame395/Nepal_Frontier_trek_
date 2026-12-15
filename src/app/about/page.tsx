import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Compass,
  HeartHandshake,
  Leaf,
  Mountain,
  Radio,
  ShieldCheck,
} from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { AnimatedCounter } from "@/components/motion/AnimatedCounter";
import { ImageMaskReveal } from "@/components/motion/ImageMaskReveal";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { getPublishedTeamMembers } from "@/lib/data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/about");
}

const STATS = [
  { target: 14, suffix: "+", label: "Years Guiding" },
  { target: 35, suffix: "+", label: "Himalayan Routes" },
  { target: 4800, suffix: "+", label: "Happy Travellers" },
  { target: 100, suffix: "%", label: "Local Sherpa Crew" },
];

const WHY_CHOOSE_US = [
  {
    icon: HeartHandshake,
    title: "100% Fair Porter & Guide Welfare",
    desc: "Fair wages, comprehensive high-altitude medical insurance, warm expedition gear allowances, and strict 25kg porter load limits.",
  },
  {
    icon: Mountain,
    title: "Conservative Acclimatization",
    desc: "We never trade safety margins for faster schedules. Every stage elevation observes UIAA high-altitude medical guidelines.",
  },
  {
    icon: Leaf,
    title: "Leave No Trace Stewardship",
    desc: "We carry out all non-biodegradable waste, prioritize solar-powered teahouses, and reinvest in local Himalayan trail conservation.",
  },
  {
    icon: Radio,
    title: "Satellite Comm & Rescue Link",
    desc: "Every departure carries Garmin inReach satellite trackers and daily pulse oximeters with 24/7 Kathmandu rescue coordination.",
  },
];

const LEADERSHIP_TEAM = [
  {
    name: "Pasang Dawa Sherpa",
    role: "Head of Expeditions · Everest & Manaslu",
    experience: "14 Years Guiding · 6× Sagarmatha Summits",
    image: "/images/trips/peak.jpg",
    alt: "High Himalayan peak ascent in the Solu-Khumbu region led by senior Sherpa guides",
    quote:
      "The mountain gives you the summit only when you bring humility and correct pacing. We never rush.",
  },
  {
    name: "Tenzing Norbu Lama",
    role: "Senior Trekking Lead · Annapurna & Langtang",
    experience: "11 Years Guiding · High Pass Specialist",
    image: "/images/trips/annapurna.jpg",
    alt: "Annapurna mountain amphitheater bathed in crisp alpine daylight in Nepal",
    quote:
      "Every guest arrives with questions. Our role is to ensure they return with lifelong memories and total safety.",
  },
  {
    name: "Dawa Yangzum",
    role: "Logistics Lead & Wilderness Medic",
    experience: "9 Years Experience · Wilderness Certified",
    image: "/images/trips/gokyo.jpg",
    alt: "Turquoise glacial lakes beneath Cho Oyu along the Gokyo high trail in Nepal",
    quote:
      "Acclimatization is chemistry and discipline. We track oxygen saturation daily so your body adapts with ease.",
  },
];

const ACCREDITATIONS = [
  {
    badge: "NTB Reg. 1509",
    org: "Nepal Tourism Board",
    desc: "Official licensed trekking and expedition operator recognized by the Government of Nepal.",
  },
  {
    badge: "TAAN Member",
    org: "Trekking Agencies' Association",
    desc: "Strict compliance with mountain safety standards and fair porter welfare codes.",
  },
  {
    badge: "NMA Certified",
    org: "Nepal Mountaineering Association",
    desc: "Certified for trekking peaks, fixed-rope glacier crossings, and technical alpine climbs.",
  },
  {
    badge: "Govt. Reg. 58177",
    org: "Office of Company Registrar",
    desc: "Fully registered Nepali corporation with transparent accounting and fiscal security.",
  },
];

export default async function AboutPage() {
  const dbTeam = await getPublishedTeamMembers();
  const teamMembers =
    dbTeam.length > 0
      ? dbTeam.map((m) => ({
          id: m.id,
          name: m.name,
          role: m.role,
          experience: m.experience || "Himalayan Expedition Team",
          image: m.imageUrl,
          alt: `${m.name} — ${m.role}`,
          quote:
            m.quote ||
            "Dedicated local leadership focused on safe pacing and genuine mountain hospitality.",
        }))
      : LEADERSHIP_TEAM.map((m) => ({ ...m, id: m.name }));

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about" },
        ])}
      />

      <div className="min-h-screen bg-[#fcfbf9] text-[#102019] selection:bg-[#f7841e]/15 selection:text-[#102019]">
        {/* 1. ARCHITECTURAL SPLIT HERO */}
        <CompanyPageHero
          eyebrow="Our Heritage · Kathmandu, Nepal"
          title="Rooted in the high passes, crafted for the silence."
          subtitle="Nepal Frontier Trek was founded by Himalayan mountain guides with one quiet conviction: the finest journeys move at the rhythm of the trail, honouring both the peaks and the Sherpa communities who call them home."
          imageSrc="/images/trips/hero-ama-dablam.jpg"
          imageAlt="Sunlit Ama Dablam ridge rising above the Khumbu valley in Nepal"
          objectPosition="object-top"
        />

        {/* 2. DARK STATS BAND */}
        <section className="w-full bg-[#091e15] text-white py-12 sm:py-16">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {STATS.map((stat, idx) => (
              <ScrollReveal
                key={stat.label}
                delay={idx * 80}
                distance={20}
                duration={650}
              >
                <div className="border-l-2 border-[#f7841e]/70 pl-4 sm:pl-5 space-y-1">
                  <div className="font-heading text-3xl sm:text-5xl font-bold text-[#f7841e] tracking-tight tabular-nums">
                    <AnimatedCounter
                      target={stat.target}
                      suffix={stat.suffix}
                      duration={1500}
                    />
                  </div>
                  <p className="text-xs sm:text-[13px] font-semibold uppercase tracking-[0.14em] text-white/80">
                    {stat.label}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* 3. STORY, MISSION & PHILOSOPHY */}
        <section
          id="responsible-travel"
          className="scroll-mt-28 w-full bg-[#fcfbf9] py-16 sm:py-24 px-5 sm:px-8"
        >
          <div className="max-w-6xl mx-auto space-y-16 sm:space-y-24">
            {/* Editorial Intro */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pb-12 border-b border-[#e7e3dc]">
              <div className="lg:col-span-5 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7841e]">
                  Who We Are
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#102019] tracking-tight leading-[1.08]">
                  A refusal to turn sacred peaks into crowded conveyor belts.
                </h2>
              </div>
              <div className="lg:col-span-7 space-y-5">
                <p className="text-[15.5px] sm:text-base text-[#57534e] leading-[1.82]">
                  Born in Thamel, Kathmandu from decades of rope-fixing,
                  high-pass guiding, and family roots across the Khumbu,
                  Annapurna, and Manaslu valleys, Nepal Frontier Trek chooses
                  depth over volume. While commercial operators compress
                  acclimatization and pack crowds behind a single guide, we
                  preserve strict 1:6 guide-to-guest ratios, unhurried rest
                  days, and genuine ties with every teahouse along the way.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/destinations"
                    className="inline-flex items-center gap-2 rounded-[8px] bg-[#f7841e] hover:bg-[#de7110] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors"
                  >
                    <span>Explore Our Routes</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-[8px] border border-[#e3ddd3] bg-white hover:border-[#f7841e] hover:text-[#f7841e] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#102019] transition-colors"
                  >
                    <span>Talk With a Lead Guide</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Block A: Our Mission */}
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-14">
              <div className="lg:col-span-5 space-y-5">
                <ScrollReveal direction="left" delay={0} distance={24} duration={700}>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7841e]">
                    01 · Our Mission
                  </p>
                  <h3 className="mt-2 font-heading text-2xl sm:text-3xl font-bold text-[#102019] tracking-tight leading-[1.12]">
                    Guiding with patience, discipline, and alpine craft.
                  </h3>
                  <p className="mt-3 text-[15px] text-[#57534e] leading-[1.8]">
                    Our mission is to craft self-paced Himalayan expeditions
                    where preparation, honest local leadership, and conservative
                    acclimatization let every traveller experience high altitude
                    with confidence—without sacrificing comfort or cultural
                    respect.
                  </p>
                </ScrollReveal>

                <div className="border-l-2 border-[#f7841e] pl-4 space-y-1">
                  <p className="text-sm font-semibold text-[#102019]">
                    Certified Sherpa &amp; Tamang Leads on Every Departure
                  </p>
                  <p className="text-xs sm:text-sm text-[#6b665f]">
                    Zero subcontracting—your guide is a full-time member of our
                    Kathmandu &amp; Khumbu mountaineering family.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7">
                <ImageMaskReveal
                  src="/images/trips/manaslu.jpg"
                  alt="Trekkers walking past stone stupas along the Manaslu Himalayan trail in Nepal"
                  aspectClassName="aspect-[16/10]"
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  caption="Manaslu Heritage Trail · Ancient Stupa & High Pass Route, Nepal"
                />
              </div>
            </div>

            {/* Block B: Our Vision */}
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-14">
              <div className="lg:col-span-6 order-2 lg:order-1">
                <ImageMaskReveal
                  src="/images/trips/langtang.jpg"
                  alt="Stone lodge and grazing yaks beneath snow-covered Langtang peaks in Nepal"
                  aspectClassName="aspect-[4/3]"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  softBottomFade="alabaster"
                  caption="Langtang Alpine Valley · Kyanjin Village & Yak Pastures, Nepal"
                  delay={80}
                />
              </div>

              <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
                <ScrollReveal direction="right" delay={0} distance={24} duration={700}>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7841e]">
                    02 · Our Vision
                  </p>
                  <h3 className="mt-2 font-heading text-2xl sm:text-3xl font-bold text-[#102019] tracking-tight leading-[1.12]">
                    A mountain world where travel sustains the valleys it visits.
                  </h3>
                  <p className="mt-3 text-[15px] text-[#57534e] leading-[1.8]">
                    We envision Himalayan adventure tourism anchored in shared
                    prosperity—where mountain porters thrive with dignity,
                    alpine trails remain clean for future generations, and guests
                    return changed by stillness rather than hurried checklists.
                  </p>
                </ScrollReveal>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#e7e3dc]">
                  <div>
                    <p className="text-sm font-bold text-[#102019]">1:6 Ratio</p>
                    <p className="text-xs text-[#6b665f] mt-0.5">
                      Intimate small-group pacing
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#102019]">
                      UIAA Pacing
                    </p>
                    <p className="text-xs text-[#6b665f] mt-0.5">
                      Built-in acclimatization days
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#102019]">
                      Direct Impact
                    </p>
                    <p className="text-xs text-[#6b665f] mt-0.5">
                      Local lodges &amp; trail stewardship
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. WHY CHOOSE US (4-CARD FEATURE GRID) */}
        <section
          id="why-travel-with-us"
          className="scroll-mt-28 w-full bg-white border-y border-[#e7e3dc] py-16 sm:py-24 px-5 sm:px-8"
        >
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7841e]">
                  Why Choose Us
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#102019] tracking-tight">
                  Built for Altitude, Guided by Integrity
                </h2>
              </div>
              <p className="text-sm text-[#57534e] max-w-md leading-relaxed">
                Every detail—from luggage weight ethics to satellite rescue
                standby—is engineered around mountain safety and human care.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {WHY_CHOOSE_US.map((item) => (
                <div
                  key={item.title}
                  className="rounded-[12px] border border-[#e7e3dc] bg-[#faf8f4] hover:bg-white hover:border-[#f7841e]/45 p-6 transition-colors flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    <div className="grid h-10 w-10 place-items-center rounded-[8px] bg-[#fdf4ec] text-[#f7841e]">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-heading text-lg font-bold text-[#102019] tracking-tight">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#57534e] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  <span className="block h-0.5 w-8 rounded-full bg-[#f7841e]/75" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. LEADERSHIP & FIELD CREW */}
        <section
          id="our-team"
          className="scroll-mt-28 w-full bg-[#fcfbf9] py-16 sm:py-24 px-5 sm:px-8"
        >
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7841e]">
                  Veteran Guides
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#102019] tracking-tight">
                  The Men &amp; Women Leading Your Route
                </h2>
              </div>
              <Link
                href="/our-team"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#f7841e] hover:text-[#de7110]"
              >
                <span>Meet Full Team</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {teamMembers.map((member, idx) => (
                <article
                  key={member.id}
                  className="rounded-[14px] border border-[#e7e3dc] bg-white overflow-hidden flex flex-col justify-between shadow-[0_1px_3px_rgba(28,25,23,0.04)]"
                >
                  <div className="p-3 pb-0">
                    <ImageMaskReveal
                      src={member.image}
                      alt={member.alt}
                      aspectClassName="aspect-[4/3]"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      delay={idx * 80}
                    />
                  </div>

                  <div className="p-5 space-y-2.5 flex-1 flex flex-col justify-between">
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

                    <p className="mt-2 rounded-[8px] bg-[#faf8f4] border border-[#efece6] p-3 text-sm font-bold text-[#102019] leading-relaxed">
                      &ldquo;{member.quote}&rdquo;
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. CREDIBILITY & GOVERNMENT ACCREDITATIONS */}
        <section className="w-full bg-white border-t border-[#e7e3dc] py-16 sm:py-20 px-5 sm:px-8">
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7841e]">
                  Full Legal Protection
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#102019] tracking-tight">
                  Certified by Nepal&apos;s Mountaineering Authorities
                </h2>
              </div>
              <Link
                href="/legal-documents"
                className="inline-flex items-center gap-2 rounded-[8px] border border-[#e3ddd3] bg-[#faf8f4] hover:border-[#f7841e] hover:text-[#f7841e] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#102019] transition-colors shrink-0"
              >
                <span>View Legal Documents</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {ACCREDITATIONS.map((card) => (
                <div
                  key={card.badge}
                  className="rounded-[12px] border border-[#e7e3dc] bg-[#faf8f4] p-5 sm:p-6 space-y-3"
                >
                  <div className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#fdf4ec] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#de7110]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#f7841e]" />
                    <span>{card.badge}</span>
                  </div>
                  <h3 className="font-heading text-lg font-bold text-[#102019]">
                    {card.org}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#57534e] leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
