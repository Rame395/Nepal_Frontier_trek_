import type { Metadata } from "next";
import {
  Building2,
  FileCheck2,
  Landmark,
  Mountain,
  ShieldCheck,
} from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { LegalDocumentsGallery } from "@/components/legal/LegalDocumentsGallery";
import { getPublishedLegalDocuments } from "@/lib/data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/legal-documents");
}

const LEGAL_CREDENTIALS = [
  {
    code: "Reg. No. 58177/068/069",
    authority: "Office of Company Registrar",
    ministry: "Government of Nepal · Ministry of Industry",
    title: "Company Registration Certificate",
    summary:
      "Registered private limited adventure and trekking operator incorporated in Kathmandu, Nepal under Nepal Frontier Trek Pvt. Ltd.",
    icon: Building2,
  },
  {
    code: "Tourism License",
    authority: "Department of Tourism",
    ministry: "Ministry of Culture, Tourism & Civil Aviation",
    title: "Authorized Trekking & Tour Operator License",
    summary:
      "Licensed to organize guided trekking, sightseeing, cultural expeditions, and helicopter tours across Nepal, Tibet, and Bhutan.",
    icon: Landmark,
  },
  {
    code: "NTB Reg. 1509",
    authority: "Nepal Tourism Board (NTB)",
    ministry: "National Tourism Authority of Nepal",
    title: "Nepal Tourism Board Registration",
    summary:
      "Officially registered with the Nepal Tourism Board with authority to process TIMS cards and conservation area entry permits.",
    icon: ShieldCheck,
  },
  {
    code: "TAAN Member",
    authority: "Trekking Agencies' Association of Nepal",
    ministry: "Umbrella Association of Nepali Trek Operators",
    title: "TAAN Active Membership Certificate",
    summary:
      "Committed to TAAN safety protocols, fair guide/porter wage schedules, insurance coverage, and ethical trail operations.",
    icon: FileCheck2,
  },
  {
    code: "NMA Certified",
    authority: "Nepal Mountaineering Association",
    ministry: "Peak Climbing & Expedition Governance",
    title: "NMA Climbing Permit Authorization",
    summary:
      "Authorized to issue NMA trekking peak climbing permits (6,000m–6,500m & technical alpine peaks) and assign certified high-altitude guides.",
    icon: Mountain,
  },
  {
    code: "PAN / Tax Cleared",
    authority: "Inland Revenue Department",
    ministry: "Government of Nepal · Revenue & VAT Compliance",
    title: "Permanent Account Number & Tax Clearance",
    summary:
      "Annually audited and tax-compliant corporate entity ensuring full financial transparency and guest payment security.",
    icon: FileCheck2,
  },
];

export default async function LegalDocumentsPage() {
  const documents = await getPublishedLegalDocuments();

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Company", path: "/about" },
          {
            name: "Legal Documents – Nepal Frontier Trek Pvt. Ltd.",
            path: "/legal-documents",
          },
        ])}
      />

      <main className="min-h-screen bg-[#fcfbf9] text-[#102019]">
        <CompanyPageHero
          eyebrow="Government Authorized · Nepal"
          title="Legal Documents & Official Accreditations"
          subtitle="100% locally owned, government-registered trekking and mountaineering outfitter based in Thamel, Kathmandu—operating under full statutory licensing."
          imageSrc="/images/trips/kathmandu.jpg"
          imageAlt="Kathmandu valley heritage temples and Himalayan foothill skyline"
        />

        <div className="w-full py-12 sm:py-16 px-5 sm:px-8">
          <section className="max-w-6xl mx-auto space-y-12">
            <LegalDocumentsGallery documents={documents} />

            <div className="space-y-6">
              <div className="space-y-1.5 border-b border-[#e7e3dc] pb-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7841e]">
                  Statutory Licenses
                </p>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#102019]">
                  Registrations &amp; Memberships
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {LEGAL_CREDENTIALS.map((doc) => {
                  const Icon = doc.icon;
                  return (
                    <article
                      key={doc.title}
                      className="rounded-[12px] border border-[#e7e3dc] bg-white p-6 flex flex-col justify-between space-y-5"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="w-10 h-10 rounded-[8px] bg-[#fdf4ec] text-[#f7841e] flex items-center justify-center shrink-0">
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="inline-flex items-center rounded-[6px] bg-[#faf8f4] border border-[#e7e3dc] px-2.5 py-1 text-[11px] font-semibold text-[#de7110]">
                            {doc.code}
                          </span>
                        </div>

                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#f7841e]">
                            {doc.authority}
                          </p>
                          <h3 className="font-heading text-xl font-bold text-[#102019] mt-1">
                            {doc.title}
                          </h3>
                        </div>

                        <p className="text-xs sm:text-sm text-[#57534e] leading-relaxed">
                          {doc.summary}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#efece6] text-[11px] font-medium text-[#6b665f]">
                        {doc.ministry}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
