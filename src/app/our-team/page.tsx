import type { Metadata } from "next";
import Image from "next/image";
import {
  Compass,
  HeartHandshake,
  Radio,
  ShieldCheck,
} from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { getPublishedTeamMembers } from "@/lib/data";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Our Team",
  description:
    "Meet the licensed Sherpa expedition leaders, senior trekking guides, and Kathmandu operations crew at Nepal Frontier Trek.",
};

const FALLBACK_TEAM = [
  {
    id: "pasang-dawa-sherpa",
    name: "Pasang Dawa Sherpa",
    role: "Head of Expeditions · Everest & Manaslu",
    experience: "14 Years Guiding · 6× Sagarmatha Summits",
    image: "/images/trips/peak.jpg",
    alt: "High Himalayan peak ascent in the Solu-Khumbu region led by senior Sherpa guides",
    quote:
      "The mountain gives you the summit only when you bring humility and correct pacing. We never rush.",
  },
  {
    id: "tenzing-norbu-lama",
    name: "Tenzing Norbu Lama",
    role: "Senior Trekking Lead · Annapurna & Langtang",
    experience: "11 Years Guiding · High Pass Specialist",
    image: "/images/trips/annapurna.jpg",
    alt: "Annapurna mountain amphitheater bathed in crisp alpine daylight in Nepal",
    quote:
      "Every guest arrives with questions. Our role is to ensure they return with lifelong memories and total safety.",
  },
  {
    id: "dawa-yangzum",
    name: "Dawa Yangzum",
    role: "Logistics Lead & Wilderness Medic",
    experience: "9 Years Experience · Wilderness Certified",
    image: "/images/trips/gokyo.jpg",
    alt: "Turquoise glacial lakes beneath Cho Oyu along the Gokyo high trail in Nepal",
    quote:
      "Acclimatization is chemistry and discipline. We track oxygen saturation daily so your body adapts with ease.",
  },
];

const FIELD_STANDARDS = [
  {
    icon: ShieldCheck,
    title: "IFMGA & NNMGA Certified Leaders",
    desc: "Lead guides carry official Nepal Mountaineering Association, Trekking Guide, and Ministry of Tourism credentials.",
  },
  {
    icon: Radio,
    title: "Wilderness First Aid & Oximetry",
    desc: "Twice-daily blood-oxygen screening, satellite communication backup, and rapid Kathmandu helicopter rescue coordination.",
  },
  {
    icon: HeartHandshake,
    title: "Direct Full-Time Crew",
    desc: "Zero subcontracting—our guides and porters work year-round with our Thamel operations family on fair wage contracts.",
  },
];

export default async function OurTeamPage() {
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
      : FALLBACK_TEAM;

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Company", path: "/about" },
          { name: "Our Team", path: "/our-team" },
        ])}
      />

      <div className="min-h-screen bg-[#fcfbf9] text-[#102019]">
        <CompanyPageHero
          eyebrow="Kathmandu & Khumbu Field Crew"
          title="Our Mountain Team"
          subtitle="Senior Sherpa climbers, government-licensed trekking guides, wilderness medics, and Thamel operations staff who lead every departure directly."
          imageSrc="/images/trips/peak.jpg"
          imageAlt="High Himalayan ridge ascent led by Nepal Frontier Trek mountain guides"
        />

        <section className="w-full py-14 sm:py-20 px-5 sm:px-8">
          <div className="max-w-6xl mx-auto space-y-14">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#e7e3dc] pb-6">
              <div className="max-w-2xl space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7841e]">
                  Veteran Leadership
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#102019]">
                  The Guides Leading Your Trail
                </h2>
              </div>
              <p className="text-sm text-[#57534e] max-w-md leading-relaxed">
                Raised in the Khumbu, Manaslu, and Langtang valleys, our crew
                blends multi-generational route knowledge with international
                mountain safety standards.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {teamMembers.map((member) => (
                <article
                  key={member.id}
                  className="group rounded-[14px] border border-[#e7e3dc] bg-white overflow-hidden shadow-[0_1px_3px_rgba(28,25,23,0.04)] flex flex-col justify-between"
                >
                  <div className="p-3 pb-0">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[10px] bg-[#f4f0e8]">
                      <Image
                        src={member.image}
                        alt={member.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        unoptimized={member.image.startsWith("/api/uploads/")}
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  </div>

                  <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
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

                    <p className="rounded-[8px] border border-[#efece6] bg-[#faf8f4] p-3 text-sm font-bold text-[#102019] leading-relaxed">
                      &ldquo;{member.quote}&rdquo;
                    </p>
                  </div>
                </article>
              ))}
            </div>

            {/* Field Standards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {FIELD_STANDARDS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-[12px] border border-[#e7e3dc] bg-white p-6 space-y-3"
                  >
                    <div className="grid h-10 w-10 place-items-center rounded-[8px] bg-[#fdf4ec] text-[#f7841e]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-heading text-lg font-bold text-[#102019]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#57534e] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
