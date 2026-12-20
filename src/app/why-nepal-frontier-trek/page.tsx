import type { Metadata } from "next";
import {
  Compass,
  HeartHandshake,
  MapPin,
  Mountain,
  Radio,
  ShieldCheck,
} from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Why Nepal Frontier Trek",
  description:
    "Discover why trekkers choose Nepal Frontier Trek: Sherpa mountain leadership, honest Kathmandu direct USD pricing, safe acclimatisation, and 24/7 trail support.",
};

const ADVANTAGES = [
  {
    icon: ShieldCheck,
    title: "Leadership & Safety",
    desc: "Every trek is led by experienced guides trained in altitude safety, first aid, and emergency response, so you can focus on the view, not the what-ifs.",
  },
  {
    icon: Compass,
    title: "Local Expert Guide",
    desc: "Our guides grew up near these trails. They know the shortcuts, the best tea houses, and the stories that make each route come alive.",
  },
  {
    icon: HeartHandshake,
    title: "Customer Satisfaction",
    desc: "With over 25,000 delighted travelers and consistently high ratings, we let our track record do the talking.",
  },
  {
    icon: Mountain,
    title: "Conservative Acclimatization",
    desc: "We follow UIAA high-altitude pacing with built-in acclimatization days so you enjoy high passes safely without rushed ascents.",
  },
  {
    icon: MapPin,
    title: "Transparent Direct Pricing",
    desc: "Book directly with our Kathmandu operations desk with an itemized USD tariff covering permits, flights, lodges, and crew—zero overseas markups.",
  },
  {
    icon: Radio,
    title: "Small-Group Personal Pacing",
    desc: "Tight guide-to-guest ratios and flexible daily stage adjustments built around your photography stops, rest needs, and weather windows.",
  },
];

export default function WhyNepalFrontierTrekPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Company", path: "/about" },
          { name: "Why Nepal Frontier Trek", path: "/why-nepal-frontier-trek" },
        ])}
      />

      <div className="min-h-screen bg-[#fcfbf9] text-[#102019]">
        <CompanyPageHero
          eyebrow="The Nepal Frontier Difference · Thamel, Kathmandu"
          title="Why Nepal Frontier Trek"
          subtitle="Since day one, we've believed that trekking in Nepal should be handled by people who actually know the mountains. That's why every trip we run is backed by local expertise, safety-first planning, and a team that treats your journey like their own."
          imageSrc="/images/trips/annapurna.jpg"
          imageAlt="Annapurna snow peaks glowing in crisp morning light along Nepal's trekking trails"
        />

        <section className="w-full py-14 sm:py-20 px-5 sm:px-8">
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#e7e3dc] pb-6">
              <div className="max-w-2xl space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7841e]">
                  Six Pillars of Every Expedition
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#102019]">
                  Crafted Around Safety &amp; Honesty
                </h2>
              </div>
              <p className="text-sm text-[#57534e] max-w-md leading-relaxed">
                From Lukla airstrip coordination to your final celebratory
                dinner in Kathmandu, every trip detail stays accountable to the
                people actually walking beside you.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {ADVANTAGES.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className="rounded-[12px] border border-[#e7e3dc] bg-white p-6 space-y-3.5"
                  >
                    <div className="w-10 h-10 rounded-[8px] bg-[#fdf4ec] text-[#f7841e] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-heading text-lg font-bold text-[#102019]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#57534e] leading-relaxed">
                      {item.desc}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
