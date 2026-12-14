import type { Metadata } from "next";
import Link from "next/link";
import {
  Building2,
  Camera,
  CheckCircle2,
  Compass,
  Handshake,
  Mail,
  MessageCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { CompanyPagesFooterNav } from "@/components/company/CompanyPagesFooterNav";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Partner With Us",
  description:
    "B2B ground-handling, white-label Himalayan trekking operations, group leader logistics, and travel agency partnerships with Nepal Frontier Trek.",
};

const PARTNER_TRACKS = [
  {
    icon: Building2,
    badge: "B2B Ground Handling",
    title: "International Travel Agencies & Tour Operators",
    desc: "Reliable on-the-ground execution in Nepal, Tibet, and Bhutan with transparent net B2B rates, licensed Sherpa & Tamang guides, and seamless Kathmandu airport-to-trailhead logistics.",
  },
  {
    icon: Users,
    badge: "Custom Departures",
    title: "Group Leaders, Clubs & Universities",
    desc: "Dedicated expedition leaders, custom pacing, daily pulse-oximeter safety checks, and flexible teahouse or camping arrangements tailored for private groups.",
  },
  {
    icon: Camera,
    badge: "Media & Creators",
    title: "Outdoor Brands, Filmmakers & Creators",
    desc: "Full permit processing, local fixers, high-altitude porters, helicopter charters, and location support for documentaries, brand shoots, and editorial expeditions.",
  },
  {
    icon: Handshake,
    badge: "Affiliate & Referral",
    title: "Independent Advisors & Trekking Ambassadors",
    desc: "Simple referral coordination with dedicated Kathmandu desk support, fast itinerary quotes, and transparent partner commissions on confirmed bookings.",
  },
];

const PARTNER_STANDARDS = [
  { value: "TAAN · NMA", label: "Govt. Licensed & Registered Operator" },
  { value: "White-Label", label: "Co-Branded or Agency-Branded Operations" },
  { value: "24/7 Desk", label: "Direct Kathmandu Operations Support" },
  { value: "B2B Net", label: "Transparent Group & Custom Rate Cards" },
];

const WHAT_WE_HANDLE = [
  "TIMS, National Park, Conservation Area & Restricted Area Permits",
  "Domestic mountain flights (Lukla, Jomsom, Pokhara) & private 4WD transfers",
  "Vetted mountain teahouses, boutique Kathmandu hotels & dining logistics",
  "IPPG-aligned porter welfare (20 kg load limit, insured & properly equipped)",
  "Emergency helicopter evacuation coordination & high-altitude medical kits",
  "Fast 24-hour B2B itinerary customization and group pricing quotes",
];

const WHATSAPP_PARTNER_URL =
  "https://wa.me/9779851366945?text=Hello%20Nepal%20Frontier%20Trek%2C%20I%20would%20like%20to%20discuss%20a%20B2B%20partnership.";

export default function PartnerWithUsPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Company", path: "/about" },
          { name: "Partner With Us", path: "/partner-with-us" },
        ])}
      />

      <div className="min-h-screen bg-[#fcfbf9] text-[#102019]">
        <CompanyPageHero
          eyebrow="B2B & Agency Partnerships · Kathmandu"
          title="Partner With Us"
          subtitle="Trusted Himalayan ground operations for international travel agencies, group leaders, adventure clubs, and outdoor creators."
          imageSrc="/images/trips/everest.jpg"
          imageAlt="Himalayan trekking trail and mountain peaks operated by Nepal Frontier Trek"
        />

        <section className="w-full py-14 sm:py-20 px-5 sm:px-8">
          <div className="max-w-6xl mx-auto space-y-12">
            {/* Partnership Tracks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {PARTNER_TRACKS.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className="rounded-[12px] border border-[#e7e3dc] bg-white p-6 sm:p-7 space-y-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="h-10 w-10 rounded-[8px] bg-[#fdf4ec] text-[#f7841e] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="rounded-[6px] bg-[#fdf4ec] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#de7110]">
                        {item.badge}
                      </span>
                    </div>
                    <h2 className="font-heading text-xl font-bold text-[#102019]">
                      {item.title}
                    </h2>
                    <p className="text-sm text-[#57534e] leading-relaxed">
                      {item.desc}
                    </p>
                  </article>
                );
              })}
            </div>

            {/* Dark Standards Band */}
            <div className="rounded-[14px] bg-[#091e15] text-white p-7 sm:p-9 grid grid-cols-2 md:grid-cols-4 gap-6">
              {PARTNER_STANDARDS.map((stat) => (
                <div
                  key={stat.label}
                  className="border-l-2 border-[#f7841e]/75 pl-4 space-y-1"
                >
                  <p className="font-heading text-2xl sm:text-3xl font-bold text-[#f7841e]">
                    {stat.value}
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-white/80">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            {/* End-to-End Logistics + Direct Partner CTA */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 rounded-[14px] border border-[#e7e3dc] bg-white p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-2.5">
                  <span className="h-9 w-9 rounded-[8px] bg-[#fdf4ec] text-[#f7841e] flex items-center justify-center">
                    <Compass className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#de7110]">
                      Kathmandu Operations
                    </p>
                    <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#102019]">
                      What Our Ground Team Handles For You
                    </h2>
                  </div>
                </div>

                <ul className="space-y-3">
                  {WHAT_WE_HANDLE.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-[#4e5e56] leading-relaxed"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#f7841e] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5 rounded-[14px] border border-[#e7e3dc] bg-[#f8f5ef] p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fdf4ec] border border-[#f7841e]/25 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#de7110]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Direct B2B Desk
                  </span>
                  <h2 className="font-heading text-2xl font-bold text-[#102019]">
                    Start a Partnership Conversation
                  </h2>
                  <p className="text-sm text-[#57534e] leading-relaxed">
                    Share your upcoming group dates, target regions, or agency
                    requirements. Our Kathmandu operations team replies with net
                    rates and logistics within 24 hours.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <a
                    href={WHATSAPP_PARTNER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#25D366] hover:bg-[#1fb857] text-white px-5 py-3 text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Message on WhatsApp</span>
                  </a>
                  <a
                    href="mailto:info@nepalfrontiertreks.com?subject=B2B%20Partnership%20Inquiry%20%E2%80%94%20Nepal%20Frontier%20Trek"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#102019] hover:bg-[#193328] text-white px-5 py-3 text-sm font-semibold transition-colors"
                  >
                    <Mail className="h-4 w-4 text-[#f7841e]" />
                    <span>info@nepalfrontiertreks.com</span>
                  </a>
                  <Link
                    href="/contact"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-[10px] border border-[#d6d0c4] bg-white hover:border-[#f7841e] text-[#102019] px-5 py-2.5 text-xs font-semibold transition-colors"
                  >
                    <span>Open Contact &amp; Inquiry Form</span>
                  </Link>
                </div>
              </div>
            </div>

            <CompanyPagesFooterNav currentPath="/partner-with-us" />
          </div>
        </section>
      </div>
    </>
  );
}
