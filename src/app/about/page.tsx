import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Globe2,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { AnimatedCounter } from "@/components/motion/AnimatedCounter";
import { ImageMaskReveal } from "@/components/motion/ImageMaskReveal";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { getPublishedTeamMembers } from "@/lib/data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const base = await buildPageMetadata("/about");
  return {
    ...base,
    title: {
      absolute: "About Nepal Frontier Treks | Top Nepal Trekking Agency",
    },
    description:
      "Meet Nepal Frontier Treks, a trusted Nepal trekking company with expert local guides. Learn our story and mission. Read more.",
  };
}

const STATS = [
  { target: 150, suffix: "+", label: "Treks successfully completed" },
  { target: 5, suffix: "+ yrs", label: "Working in Nepal trekking" },
  { target: 25, suffix: "+", label: "Trained guides and porters" },
  { target: 200, suffix: "+", label: "Satisfied trekkers" },
];

const HAPPINESS_PILLARS = [
  {
    number: "01",
    icon: Compass,
    title: "Pillar 1 – Purpose",
    paragraphs: [
      "We are not merely concerned with guiding treks in the Himalayas. We value Nepal's mountains, we want to help out its people, and more importantly, we want future generations to be able to enjoy the same landscape and culture that attracts tourists today.",
      "Everything we do is planned based on sustainable tourism, genuine cultural exchange, and minimal environmental impact. First thing we do is always rely on local guides, porters, teahouses, and suppliers, which makes sure that tourism dollars reach local population. Apart from trekking, we also engage in community-based activities in areas of education, healthcare and conservation.",
    ],
  },
  {
    number: "02",
    icon: Sparkles,
    title: "Pillar 2 – Flexibility",
    paragraphs: [
      "Flexibility is the ability to adapt our services, decisions and operations to changing circumstances while maintaining our commitment to people, nature and responsible tourism. We believe flexibility builds resilience, trust and long-term sustainability.",
      "This very same flexibility applies to our customers, in form of life-long deposits, ethical booking procedures, easy cancellations and assistance that goes beyond the point of making the bookings. For our staff, this principle means flexible working hours, professional assistance and volunteering opportunities.",
    ],
  },
  {
    number: "03",
    icon: TrendingUp,
    title: "Pillar 3 – Growth",
    paragraphs: [
      "We do not measure our development based on the number of trekkers that come each year. It is measured based on the impacts that we make, which is the reason we continue to invest in training of our guides and employees. We train in areas of leadership, safety, and customer services.",
      "As our company grows, our focus on the communities we partner with continues to grow too, developing local supply chains, supporting local businesses, and ensuring tourism money stays within the mountain areas it should be in. We provide opportunities for personal and professional development, learning leadership and career development to our staffs, trekking leaders, and porters.",
    ],
  },
  {
    number: "04",
    icon: HeartHandshake,
    title: "Pillar 4 – Connection",
    paragraphs: [
      "All of our journeys begin with a connection. We connect travelers with the beauty of Nepal through genuine connections, not through manufactured ones, and the kind of exchange where something is left behind by both parties.",
      "The connection we form goes deeper than that too. We operate on the principles of Leave No Trace, reduce single-use plastic, engage in conservation efforts, and encourage climate-aware trekking in protected areas such as Sagarmatha National Park. Through trust between ourselves and our travelers, and genuine partnerships within our communities, we are building something lasting much longer than one journey.",
    ],
  },
];

const STAKEHOLDER_COMMITMENTS = [
  {
    icon: Compass,
    title: "Customers – Authentic, immersive, responsible travel",
    desc: "We build every trek around real experiences, not a packaged version of Nepal designed to look good in photos. That means honest guidance on environmental impact, genuine time spent with local communities along the trail, and itineraries that put responsible travel ahead of convenience.",
  },
  {
    icon: Users,
    title: "Employees – Inclusive culture, flexibility, volunteer opportunities",
    desc: "Our guides, porters, and office team work in a culture built on inclusion, not just stated as a value on a page. Flexibility is part of how we schedule and support our team, and we actively create space for employees to take part in local volunteer work, from trail cleanups to community support projects near their home villages.",
  },
  {
    icon: Building2,
    title: "Local Communities – Local employment, local suppliers, community tourism",
    desc: "Every trek we run puts money back into the villages it passes through. We hire local guides and porters first, source food and supplies from local vendors along each route, and design community based tourism experiences so the benefits of trekking stay with the people who actually live in these mountains, not just outside operators.",
  },
  {
    icon: Leaf,
    title: "Environment – Responsible tourism and climate initiatives",
    desc: "We treat the trail as something to protect, not just walk through. This means leave no trace practices on every trek, reducing single use plastic across our routes, and supporting local conservation efforts in protected areas like Sagarmatha National Park, where tourism pressure has real consequences if it isn't managed carefully.",
  },
  {
    icon: Globe2,
    title: "Society – Giving back beyond the trail",
    desc: "We believe a trekking company's impact should extend past the people who book a trip with us. Nepal Frontier Treks supports community focused giving in the regions we operate, from education initiatives to health-related support projects, so trekking here contributes something lasting to Nepali society.",
  },
  {
    icon: ShieldCheck,
    title: "Business – Long-term profitability through trust and purpose",
    desc: "We think long-term profitability comes from doing right by people, not cutting corners to save money. By building genuine trust with trekkers, guides, and the communities we work in, sustainable growth follows naturally instead of being forced through shortcuts.",
  },
];

const MISSION_POINTS = [
  "Sustainable itineraries that minimize environmental impact on fragile mountain trails",
  "Long-term partnerships with local communities, not one-time transactions",
  "Fair employment and training for local guides and porters",
  "Ongoing support for conservation efforts in protected areas like Sagarmatha National Park",
];

const VISION_POINTS = [
  "Growing sustainable tourism practices across every route we operate",
  "Expanding opportunities for local guides and mountain communities",
  "Introducing more trekkers to lesser known regions beyond Everest and Annapurna",
  "Setting a higher standard for safety and transparency in Himalayan trekking",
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
                  Nepal Frontier Treks
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#102019] tracking-tight leading-[1.08]">
                  Handled by people who have actually walked these trails.
                </h2>
              </div>
              <div className="lg:col-span-7 space-y-4">
                <p className="text-[15.5px] sm:text-base text-[#57534e] leading-[1.82]">
                  Nepal Frontier Treks started with a simple idea: trekking in the
                  Himalayas should be handled by people who have actually walked
                  these trails, not just sold them. We&apos;re a Nepal trekking
                  company built by local guides and travel planners who know the
                  Everest and Annapurna regions the way most people know their own
                  neighborhood.
                </p>
                <p className="text-[15.5px] sm:text-base text-[#57534e] leading-[1.82]">
                  Our team has spent years learning what keeps travelers safe at
                  altitude, which lodges are worth staying at, and which routes
                  are worth the extra day. That experience shapes every itinerary
                  and safety protocol we build, so when you book with Nepal
                  Frontier Treks, you&apos;re getting a team that has genuinely
                  done this before.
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
                    Our Mission
                  </p>
                  <h3 className="mt-2 font-heading text-2xl sm:text-3xl font-bold text-[#102019] tracking-tight leading-[1.12]">
                    Safe, memorable, and sustainable Himalayan trekking.
                  </h3>
                  <p className="mt-3 text-[15px] text-[#57534e] leading-[1.8]">
                    Our mission is to make trekking in Nepal accessible, safe, and
                    genuinely memorable for travelers of every experience level.
                    Beyond that, we&apos;re working to become Nepal&apos;s leading
                    eco-friendly tour operator, building every itinerary around
                    sustainable tourism practices and long-term support for the
                    communities our travelers visit along the way.
                  </p>
                </ScrollReveal>

                <ul className="space-y-2.5 pt-1">
                  {MISSION_POINTS.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-[#102019] leading-relaxed"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#f7841e] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-7">
                <ImageMaskReveal
                  src="/images/about-mission.jpg"
                  alt="Golden alpine light illuminating snow-covered Himalayan peaks above ridge woodland in Nepal"
                  aspectClassName="aspect-[16/10]"
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  caption="High Himalayan Dawn · Golden Ridges & Alpine Trails, Nepal"
                />
              </div>
            </div>

            {/* Block B: Our Vision */}
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-14">
              <div className="lg:col-span-6 order-2 lg:order-1">
                <ImageMaskReveal
                  src="/images/about-vision.jpg"
                  alt="Stone mani wall lining a Himalayan trekking trail toward towering snow-capped peaks in Nepal"
                  aspectClassName="aspect-[4/3]"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  softBottomFade="alabaster"
                  caption="Himalayan Trail Heritage · Stone Mani Wall & Mountain Pass, Nepal"
                  delay={80}
                />
              </div>

              <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
                <ScrollReveal direction="right" delay={0} distance={24} duration={700}>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7841e]">
                    Our Vision
                  </p>
                  <h3 className="mt-2 font-heading text-2xl sm:text-3xl font-bold text-[#102019] tracking-tight leading-[1.12]">
                    Every trek sustains the guides, porters, and villages behind it.
                  </h3>
                  <p className="mt-3 text-[15px] text-[#57534e] leading-[1.8]">
                    We want Nepal Frontier Treks to be the reason more travelers
                    choose to experience the Himalayas responsibly, walking trails
                    that respect local communities and the fragile mountain
                    environment they depend on. Our vision goes beyond a single
                    trek. We&apos;re working toward a future where every trip we run
                    supports the guides, porters, and villages that make Nepal
                    trekking possible in the first place.
                  </p>
                  <p className="mt-3 text-[15px] text-[#57534e] leading-[1.8]">
                    We also see trekking as an economic multiplier for the regions
                    we operate in. Every trekker who books with us puts money into
                    local guides, porters, teahouses, transport, and small shops
                    along the trail, and that spending moves through the local
                    economy well beyond the initial booking, supporting families
                    and businesses long after the trekking season ends. Alongside
                    that, we&apos;re committed to cultural preservation, making sure
                    the Sherpa, Gurung, Tamang, and Magar traditions that shape
                    these trails stay alive and authentic, not diluted into a
                    generic version built only for tourists. As trekking grows in
                    Nepal, we want to be part of making sure it strengthens local
                    culture and livelihoods rather than replacing them.
                  </p>
                </ScrollReveal>

                <ul className="space-y-2.5 pt-2 border-t border-[#e7e3dc]">
                  {VISION_POINTS.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-[#102019] leading-relaxed"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#f7841e] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 4. 4 PILLARS OF HAPPINESS BUSINESS MODEL */}
        <section
          id="why-travel-with-us"
          className="scroll-mt-28 w-full bg-white border-y border-[#e7e3dc] py-16 sm:py-24 px-5 sm:px-8"
        >
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7841e]">
                  Our Philosophy
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#102019] tracking-tight">
                  4 Pillars of Happiness Business Model
                </h2>
              </div>
              <p className="text-sm text-[#57534e] max-w-xl leading-relaxed">
                At Nepal Frontier Treks, happiness isn&apos;t an afterthought—it is
                the foundation of how we work with our communities. We believe
                that a successful organization creates value not only for
                travelers, but also for COMMUNITIES. We DO the right thing while
                leading the community. We embrace every circumstance and try to
                include everyone, feeling Happy under our business model.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {HAPPINESS_PILLARS.map((pillar) => (
                <article
                  key={pillar.number}
                  className="rounded-[12px] border border-[#e7e3dc] bg-[#faf8f4] p-6 sm:p-7 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 place-items-center rounded-[8px] bg-[#fdf4ec] text-[#f7841e]">
                        <pillar.icon className="h-5 w-5" />
                      </div>
                      <h3 className="font-heading text-xl font-bold text-[#102019] tracking-tight">
                        {pillar.title}
                      </h3>
                    </div>
                    <span className="font-heading text-2xl font-bold text-[#f7841e]/35">
                      {pillar.number}
                    </span>
                  </div>
                  <div className="space-y-3 text-sm text-[#57534e] leading-relaxed">
                    {pillar.paragraphs.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
              {STAKEHOLDER_COMMITMENTS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-[12px] border border-[#e7e3dc] bg-white p-5 sm:p-6 space-y-3"
                >
                  <div className="grid h-9 w-9 place-items-center rounded-[8px] bg-[#fdf4ec] text-[#f7841e]">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <h3 className="font-heading text-base sm:text-lg font-bold text-[#102019] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#57534e] leading-relaxed">
                    {item.desc}
                  </p>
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
                  Meet Our Team
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#102019] tracking-tight">
                  Local Guides &amp; Travel Experts Ready to Help
                </h2>
                <p className="text-sm text-[#57534e] leading-relaxed">
                  Can&apos;t find the answer you&apos;re looking for? Please send
                  us a message—our friendly team of local guides and travel experts
                  is ready to help you plan your Nepal trekking adventure.
                </p>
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
