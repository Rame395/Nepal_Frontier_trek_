import type { Metadata } from "next";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description:
    "Booking contract terms, deposits, cancellations, domestic mountain flight delays, travel insurance requirements, and trekker responsibilities with Nepal Frontier Trek.",
};

const SECTIONS = [
  {
    id: "booking-contract",
    title: "1. Booking & Advance Deposit",
    paragraphs: [
      "A booking with Nepal Frontier Trek Pvt. Ltd. is confirmed once we receive a completed reservation request alongside a 20% advance deposit per traveller (or higher advance where third-party airline tickets, Bhutan/Tibet permits, or helicopter charters require upfront settlement).",
      "Upon confirmation, we reserve trekking permits, Kathmandu accommodation, domestic mountain flights, and licensed crew allocations on your selected departure dates.",
    ],
  },
  {
    id: "balance-payment",
    title: "2. Remaining Balance Payment",
    paragraphs: [
      "The remaining 80% trip balance is payable upon arrival in Kathmandu before your trek or tour briefing, or up to 14 days prior to arrival if paying via international bank transfer.",
      "Please review our Payment Procedure page for supported settlement options in USD, EUR, or NPR and applicable card processing notices.",
    ],
  },
  {
    id: "changes-cancellations",
    title: "3. Date Changes & Cancellations",
    paragraphs: [
      "You may reschedule your departure up to 15 days before arrival with zero administrative change fee across standard Nepal trekking and tour departures, subject to permit and airline availability.",
      "Cancellations requested 30 or more days prior to arrival qualify for a 100% lifetime trip credit or refund minus non-refundable third-party bank charges, airline penalties, or permits already issued. Cancellations within 14 days retain actual pre-paid flight, permit, and teahouse commitments, with any unused balance held as transferable trip credit.",
    ],
  },
  {
    id: "weather-delays",
    title: "4. Mountain Weather & Domestic Flight Holds",
    paragraphs: [
      "Flights into high-altitude STOL airstrips such as Lukla, Jomsom, and Simikot operate strictly on visual flight rules and can be delayed or diverted via Ramechhap due to mountain weather.",
      "Should flights delay, our Kathmandu desk coordinates priority airline rebooking, optional shared helicopter upgrades at direct operator cost, or flexible route adjustments. Extra Kathmandu hotel nights or helicopter charters resulting from weather holds remain the traveller's responsibility and are often recoverable through comprehensive travel insurance.",
    ],
  },
  {
    id: "travel-insurance",
    title: "5. Travel & Helicopter Evacuation Insurance",
    paragraphs: [
      "Comprehensive travel insurance covering emergency medical treatment, trip interruption, and high-altitude helicopter evacuation up to your route's maximum elevation (e.g., 5,500m–6,500m depending on your itinerary) is mandatory before stepping onto the trail.",
      "You must share your policy number and 24-hour emergency assistance hotline with your lead guide in Kathmandu before departure.",
    ],
  },
  {
    id: "passports-visas",
    title: "6. Passports, Visas & Permits",
    paragraphs: [
      "Travellers must hold a passport valid for at least 6 months beyond the trip end date with sufficient blank pages for visas and restricted-area permit stamps.",
      "While Nepal tourist visas are issued on arrival at Tribhuvan International Airport, special restricted-area permits (such as Manaslu, Upper Mustang, Tsum Valley, and Dolpo) require advance digital passport copies and minimum two-person government permit rules.",
    ],
  },
  {
    id: "authority-safety",
    title: "7. Trail Safety & Guide Authority",
    paragraphs: [
      "On high passes and alpine ridges, your licensed lead guide holds final authority to adjust daily walking hours, turn back, or descend if altitude symptoms, trail hazards, or severe weather threaten group safety.",
      "No refund applies for voluntary early descent or missed services once a departure has begun, though our team assists promptly with return transport and teahouse logistics.",
    ],
  },
  {
    id: "governing-law",
    title: "8. Governing Law",
    paragraphs: [
      "All services operated by Nepal Frontier Trek Pvt. Ltd. (Govt. Regd. 58177/068/069, Thamel, Kathmandu) are governed by the tourism and civil laws of Nepal.",
    ],
  },
];

export default function TermsAndConditionsPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Company", path: "/about" },
          { name: "Terms and Conditions", path: "/terms-and-conditions" },
        ])}
      />

      <main className="min-h-screen bg-[#fcfbf9] text-[#102019]">
        <CompanyPageHero
          eyebrow="Company · Booking Agreement"
          title="Terms and Conditions"
          subtitle="Clear, plain-language booking terms for all treks, tours, and mountaineering departures operated by Nepal Frontier Trek Pvt. Ltd. in Nepal, Tibet, and Bhutan."
          imageSrc="/images/trips/gokyo.jpg"
          imageAlt="Turquoise Gokyo lakes and glacial ridges in the Everest region"
          metaNote="Last updated: November 2026 · Nepal Frontier Trek Pvt. Ltd., Thamel, Kathmandu"
        />

        <div className="w-full py-12 sm:py-16 px-5 sm:px-8">
          <section className="max-w-5xl mx-auto space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-8 items-start">
              {/* Desktop Sticky Table of Contents */}
              <aside className="hidden lg:block lg:sticky lg:top-24 self-start rounded-[12px] border border-[#e7e3dc] bg-white p-5 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f7841e]">
                  Sections
                </p>
                <nav aria-label="Terms sections" className="space-y-1">
                  {SECTIONS.map((sec) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      className="block rounded-[8px] px-2.5 py-1.5 text-[13px] font-medium text-[#57534e] hover:bg-[#faf8f4] hover:text-[#f7841e] transition-colors"
                    >
                      {sec.title}
                    </a>
                  ))}
                </nav>
              </aside>

              {/* Legal Sections */}
              <div className="space-y-5">
                {SECTIONS.map((sec) => (
                  <section
                    key={sec.id}
                    id={sec.id}
                    className="scroll-mt-24 rounded-[12px] border border-[#e7e3dc] bg-white p-6 sm:p-7 space-y-3"
                  >
                    <h2 className="font-heading text-xl font-bold text-[#102019]">
                      {sec.title}
                    </h2>
                    <div className="space-y-2.5 text-sm sm:text-[15px] text-[#57534e] leading-relaxed">
                      {sec.paragraphs.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
