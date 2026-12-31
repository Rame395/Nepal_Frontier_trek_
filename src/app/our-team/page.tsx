import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { TeamMemberCard } from "@/components/company/TeamMemberCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { getPublishedTeamMembers } from "@/lib/data";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Our Team",
  description:
    "Meet Senior Trekking Leader Sudip Simkhada, our government-licensed trekking guides, and Kathmandu operations crew at Nepal Frontier Treks.",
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

async function OurTeamContent() {
  await connection();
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
          subtitle="Senior Trekking Leader: Sudip Simkhada, alongside government-licensed trekking guides, wilderness medics, and Kathmandu operations staff who lead every departure directly."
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
              {teamMembers.map((member) => (
                <TeamMemberCard key={member.id} member={member} />
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

export default function OurTeamPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fcfbf9] flex items-center justify-center font-mono text-sm text-[#f7841e]">
          Loading Mountain Team…
        </div>
      }
    >
      <OurTeamContent />
    </Suspense>
  );
}
