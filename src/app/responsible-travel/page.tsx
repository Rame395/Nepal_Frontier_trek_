import type { Metadata } from "next";
import { HeartHandshake, Leaf, Mountain, Users } from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Responsible Travel",
  description:
    "Ethical porter welfare, Leave No Trace trail stewardship, 20 kg load limits, and community-owned Himalayan teahouse partnerships at Nepal Frontier Trek.",
};

const COMMITMENTS = [
  {
    icon: HeartHandshake,
    code: "IPPG Aligned",
    title: "Ethical Porter Welfare & Load Limits",
    desc: "Following International Porter Protection Group (IPPG) guidelines, every porter receives a fair living wage, windproof alpine clothing, sunglasses, warm boots, emergency medical evacuation cover, and a strict 20 kg duffel maximum.",
  },
  {
    icon: Leaf,
    code: "Clean Trails",
    title: "Leave No Trace & Plastic Reduction",
    desc: "We pack out all non-biodegradable expedition waste back to trailhead sorting points, encourage SteriPEN/filtered bottle refills instead of single-use plastic water bottles, and protect fragile alpine streams.",
  },
  {
    icon: Users,
    code: "Local Economy",
    title: "Family-Owned Mountain Teahouses",
    desc: "Rather than routing income to outside chains, our departures stay at locally owned lodges and hire regional porters and yak herders so tourism sustains each valley we cross.",
  },
  {
    icon: Mountain,
    code: "Cultural Care",
    title: "Respecting Sacred Peaks & Heritage",
    desc: "Briefings include local monastery etiquette, prayer-wall passing traditions, wildlife buffer zones in Sagarmatha and Langtang, and respectful community photography.",
  },
];

const IMPACT_STATS = [
  { value: "20 kg", label: "Strict Porter Load Maximum" },
  { value: "100%", label: "Insured & Equipped Crew" },
  { value: "1:6", label: "Intimate Guide-to-Guest Ratio" },
  { value: "Local", label: "Teahouse & Village Partners" },
];

export default function ResponsibleTravelPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Company", path: "/about" },
          { name: "Responsible Travel", path: "/responsible-travel" },
        ])}
      />

      <main className="min-h-screen bg-[#fcfbf9] text-[#102019]">
        <CompanyPageHero
          eyebrow="Stewardship & Ethics · Nepal Himalaya"
          title="Responsible Travel"
          subtitle="Walking lightly through fragile mountain ecosystems while protecting the dignity, safety, and livelihoods of the people who make every expedition possible."
          imageSrc="/images/trips/manaslu.jpg"
          imageAlt="Ancient stone stupas along the peaceful Manaslu trekking trail in Nepal"
        />

        <section className="w-full py-14 sm:py-20 px-5 sm:px-8">
          <div className="max-w-6xl mx-auto space-y-10">
            {/* 4 Key Commitments */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {COMMITMENTS.map((item) => {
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
                        {item.code}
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

            {/* Dark Impact Metrics Band */}
            <div className="rounded-[14px] bg-[#091e15] text-white p-7 sm:p-9 grid grid-cols-2 md:grid-cols-4 gap-6">
              {IMPACT_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="border-l-2 border-[#f7841e]/75 pl-4 space-y-1"
                >
                  <p className="font-heading text-3xl sm:text-4xl font-bold text-[#f7841e] tabular-nums">
                    {stat.value}
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-white/80">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
