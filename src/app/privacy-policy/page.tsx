import type { Metadata } from "next";
import { Mail, ShieldCheck } from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Nepal Frontier Trek collects, protects, and uses traveller personal and passport information solely for permits, mountain flights, and trek operations.",
};

const POLICY_SECTIONS = [
  {
    id: "information-collected",
    title: "1. Information We Collect",
    body: [
      "When you inquire, create an account, or book a trek with Nepal Frontier Trek Pvt. Ltd., we collect only the details necessary to plan your trip: your name, email address, phone/WhatsApp number, travel dates, dietary or medical notes relevant to mountain safety, and group size.",
      "Once a trip is confirmed, Nepal government permit offices (TAAN/TIMS, Department of National Parks, Department of Immigration, and Nepal Mountaineering Association) legally require a digital passport copy, passport-sized photograph, nationality, and emergency contact details.",
    ],
  },
  {
    id: "how-we-use",
    title: "2. How We Use Your Details",
    body: [
      "Your information is used strictly to communicate itinerary details, reserve Kathmandu hotels, purchase domestic mountain flights, issue trekking and climbing permits, arrange travel insurance verification, and support rescue coordination if needed on the trail.",
      "We do not sell, rent, or trade guest lists or contact details to any third-party marketers.",
    ],
  },
  {
    id: "operational-sharing",
    title: "3. Limited Operational Sharing",
    body: [
      "We share specific traveller records only with essential Nepali service providers executing your trip—including domestic airlines (e.g., for Lukla/Pokhara e-tickets), government conservation/permit counters, licensed Tibet/Bhutan partner operators when crossing borders, and emergency helicopter rescue providers if activated under your policy.",
    ],
  },
  {
    id: "security-retention",
    title: "4. Account Security & Data Retention",
    body: [
      "Account authentication uses encrypted password hashing and protected session tokens. Passport scans used for trekking permits are restricted to our Kathmandu operations desk and purged upon written request after your trip concludes, except where Nepali tax and accounting laws require retaining invoice records.",
    ],
  },
  {
    id: "cookies-preferences",
    title: "5. Cookies & Site Preferences",
    body: [
      "We use essential cookies to keep you signed in and local browser storage to remember your saved wishlist treks and side-by-side trip comparisons. Analytics cookies are used solely in aggregate to understand route popularity and site performance.",
    ],
  },
  {
    id: "your-rights",
    title: "6. Your Rights & Data Requests",
    body: [
      "You may access, export, update, or permanently delete your account data anytime from your account dashboard or by emailing our Kathmandu desk directly at info@nepalfrontiertreks.com.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Company", path: "/about" },
          { name: "Privacy Policy", path: "/privacy-policy" },
        ])}
      />

      <div className="min-h-screen bg-[#fcfbf9] text-[#102019]">
        <CompanyPageHero
          eyebrow="Company · Data Protection"
          title="Privacy Policy"
          subtitle="We respect your privacy. Here is exactly what information Nepal Frontier Trek collects for Himalayan trek logistics and how we safeguard it."
          imageSrc="/images/trips/foothills.jpg"
          imageAlt="Forested Himalayan foothills rising toward snow peaks in Nepal"
          metaNote="Last updated: November 2026 · Contact: info@nepalfrontiertreks.com"
        />

        <div className="w-full py-12 sm:py-16 px-5 sm:px-8">
          <section className="max-w-5xl mx-auto space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-8 items-start">
              {/* Desktop Sticky Summary & Data Protection Contact */}
              <aside className="hidden lg:block lg:sticky lg:top-24 self-start space-y-4">
                <div className="rounded-[12px] border border-[#e7e3dc] bg-white p-5 space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f7841e]">
                    Sections
                  </p>
                  <nav aria-label="Privacy policy sections" className="space-y-1">
                    {POLICY_SECTIONS.map((sec) => (
                      <a
                        key={sec.id}
                        href={`#${sec.id}`}
                        className="block rounded-[8px] px-2.5 py-1.5 text-[13px] font-medium text-[#57534e] hover:bg-[#faf8f4] hover:text-[#f7841e] transition-colors"
                      >
                        {sec.title}
                      </a>
                    ))}
                  </nav>
                </div>

                <div className="rounded-[12px] border border-[#e7e3dc] bg-[#faf8f4] p-5 space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f7841e]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Data Requests</span>
                  </div>
                  <p className="text-xs text-[#57534e] leading-relaxed">
                    Request access, updates, or removal of stored records from
                    our Kathmandu office:
                  </p>
                  <a
                    href="mailto:info@nepalfrontiertreks.com"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102019] hover:text-[#f7841e] break-all"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#f7841e] shrink-0" />
                    <span>info@nepalfrontiertreks.com</span>
                  </a>
                </div>
              </aside>

              {/* Policy Sections */}
              <div className="space-y-5">
                {POLICY_SECTIONS.map((sec) => (
                  <article
                    key={sec.id}
                    id={sec.id}
                    className="scroll-mt-24 rounded-[12px] border border-[#e7e3dc] bg-white p-6 sm:p-7 space-y-3"
                  >
                    <h2 className="font-heading text-xl font-bold text-[#102019]">
                      {sec.title}
                    </h2>
                    <div className="space-y-2.5 text-sm sm:text-[15px] text-[#57534e] leading-relaxed">
                      {sec.body.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
