import type { Metadata } from "next";
import Link from "next/link";
import {
  Building2,
  Camera,
  CheckCircle2,
  Compass,
  Handshake,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Users,
} from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  DEFAULT_PARTNER_WITH_US,
  getDestinationTaxonomy,
  getPublishedLegalDocuments,
  getPublishedTeamMembers,
  getPublishedTrips,
  getSiteSettings,
} from "@/lib/data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/partner-with-us");
}

const TRACK_ICONS = [Building2, Users, Camera, Handshake] as const;

export default async function PartnerWithUsPage() {
  const [settings, taxonomy, trips, team, legalDocs] = await Promise.all([
    getSiteSettings(),
    getDestinationTaxonomy(),
    getPublishedTrips(),
    getPublishedTeamMembers(),
    getPublishedLegalDocuments(),
  ]);

  const partnerCfg = settings.partnerWithUs ?? DEFAULT_PARTNER_WITH_US;
  const companyName = settings.siteName || "Nepal Frontier Trek";
  const contactEmail = settings.contactEmail || "info@nepalfrontiertreks.com";
  const contactPhone = settings.contactPhone || "+977 985-1366945";
  const waDigits = (settings.whatsappNumber || "+9779851366945").replace(
    /[^\d]/g,
    ""
  );
  const whatsappUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    `Hello ${companyName}, I would like to discuss a B2B partnership.`
  )}`;

  const activeRegions = taxonomy.regions.filter((r) => r.isActive);
  const activeCountries = taxonomy.countries.filter((c) => c.isActive);

  const dynamicStats = [
    {
      value: `${trips.length}+`,
      label: "Ready-to-Operate Routes",
    },
    {
      value: `${activeRegions.length || 6}`,
      label: "Active Himalayan Regions",
    },
    {
      value: team.length > 0 ? `${team.length}+` : "100%",
      label: team.length > 0 ? "Licensed Field Team Profiles" : "Licensed Local Guides",
    },
    {
      value: legalDocs.length > 0 ? `${legalDocs.length} Verified` : "TAAN · NMA",
      label: legalDocs.length > 0 ? "Official Govt. & Trade Licenses" : "Licensed & Registered Operator",
    },
  ];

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
          eyebrow={partnerCfg.eyebrow}
          title={partnerCfg.title}
          subtitle={partnerCfg.subtitle}
          imageSrc={partnerCfg.heroImage || "/images/partner-with-us-hero.jpg"}
          imageAlt="Nepali expedition leaders and international travel partners reviewing a Himalayan trekking route map together"
        />

        <section className="w-full py-14 sm:py-20 px-5 sm:px-8">
          <div className="max-w-6xl mx-auto space-y-12">
            {/* Partnership Tracks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {partnerCfg.tracks.map((item, idx) => {
                const Icon = TRACK_ICONS[idx % TRACK_ICONS.length]!;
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

            {/* Dynamic Operations Metrics Band */}
            <div className="rounded-[14px] bg-[#091e15] text-white p-7 sm:p-9 grid grid-cols-2 md:grid-cols-4 gap-6">
              {dynamicStats.map((stat) => (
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

            {/* Dynamic Operating Regions Strip */}
            {(activeCountries.length > 0 || activeRegions.length > 0) && (
              <div className="rounded-[14px] border border-[#e7e3dc] bg-white p-6 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#de7110]">
                      Live Ground Coverage
                    </p>
                    <h2 className="font-heading text-lg sm:text-xl font-bold text-[#102019]">
                      Regions &amp; Destinations We Operate In
                    </h2>
                  </div>
                  <Link
                    href="/destinations"
                    className="text-xs font-semibold text-[#de7110] hover:underline"
                  >
                    Browse all {trips.length} itineraries &rarr;
                  </Link>
                </div>

                <div className="flex flex-wrap gap-2">
                  {activeCountries.map((c) => (
                    <Link
                      key={c.id}
                      href={`/destinations/country/${c.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#102019]/15 bg-[#102019] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#193328] transition-colors"
                    >
                      <MapPin className="h-3 w-3 text-[#f7841e]" />
                      <span>{c.name}</span>
                    </Link>
                  ))}
                  {activeRegions.map((r) => (
                    <Link
                      key={r.id}
                      href={`/destinations/region/${r.slug}`}
                      className="inline-flex items-center rounded-full border border-[#e7e3dc] bg-[#faf8f4] px-3.5 py-1.5 text-xs font-medium text-[#102019] hover:border-[#f7841e] hover:text-[#de7110] transition-colors"
                    >
                      {r.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* End-to-End Logistics + Dynamic Direct Partner CTA */}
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
                  {partnerCfg.whatWeHandle.map((point) => (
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
                    {settings.registrationNo
                      ? ` · Reg. ${settings.registrationNo}`
                      : ""}
                  </span>
                  <h2 className="font-heading text-2xl font-bold text-[#102019]">
                    {partnerCfg.ctaTitle}
                  </h2>
                  <p className="text-sm text-[#57534e] leading-relaxed">
                    {partnerCfg.ctaDescription}
                  </p>
                  {settings.officeHours && (
                    <p className="text-xs text-[#6d7a73]">
                      Desk Hours: {settings.officeHours}
                    </p>
                  )}
                </div>

                <div className="space-y-2.5">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#25D366] hover:bg-[#1fb857] text-white px-5 py-3 text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Message on WhatsApp</span>
                  </a>
                  <a
                    href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                      `B2B Partnership Inquiry — ${companyName}`
                    )}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#102019] hover:bg-[#193328] text-white px-5 py-3 text-sm font-semibold transition-colors"
                  >
                    <Mail className="h-4 w-4 text-[#f7841e]" />
                    <span>{contactEmail}</span>
                  </a>
                  <a
                    href={`tel:${contactPhone.replace(/[^+\d]/g, "")}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-[10px] border border-[#d6d0c4] bg-white hover:border-[#f7841e] text-[#102019] px-5 py-2.5 text-xs font-semibold transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#f7841e]" />
                    <span>Call {contactPhone}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
