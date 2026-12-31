import type { Metadata } from "next";
import Link from "next/link";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description:
    "Booking terms, 20% deposit, payment methods, free Nepal trip postponement, cancellation policy, travel insurance, and flight delay rules for Nepal Frontier Treks, Lolang, Kathmandu.",
};

interface TermsSection {
  id: string;
  title: string;
  paragraphs: string[];
  link?: { label: string; href: string };
}

const SECTIONS: TermsSection[] = [
  {
    id: "overview",
    title: "1. Introduction & Acceptance",
    paragraphs: [
      "Nepal Frontier Treks (Lolang, Kathmandu) is a dependable, government-registered trekking and expedition company in Nepal (Govt. Regd. 411385/83/84 · TAAN · NMA · NTB) dedicated to delivering safe, well-organized Himalayan journeys with guest satisfaction and happiness as our foremost priority.",
      "Please read these Terms and Conditions carefully before confirming your reservation. These terms take effect from the date you book your trip with us.",
    ],
  },
  {
    id: "general-booking",
    title: "2. General Booking Conditions",
    paragraphs: [
      "For treks and tours in Nepal, Tibet, and Bhutan, a clear photocopy/scan of your passport, booking confirmation with our team (via WhatsApp or email), and a 20% advance deposit of the total trip cost are required at the time of booking. Once your booking is confirmed, the 20% deposit is non-refundable and is treated as a trip cancellation fee if you cancel at any time after confirmation.",
      "The remaining 80% balance must be paid upon your arrival in Kathmandu prior to the commencement of your trek or tour. The balance may be settled in cash (USD), by card, or via bank/wire transfer as coordinated with our team. Please note that card payments are subject to an additional processing surcharge.",
      "Note for Bhutan and Tibet Tours: The full remaining balance must be paid at least 20 days before your scheduled departure date if you intend to fly directly to those destinations. We reserve the right to cancel the trip if full payment is not received within the required timeframe.",
    ],
  },
  {
    id: "mode-of-payment",
    title: "3. Mode of Payment (WhatsApp Coordination)",
    paragraphs: [
      "All booking deposits and payment arrangements are coordinated directly with our Kathmandu operations desk via WhatsApp (+977 984-9762294). Once you confirm your trip dates on WhatsApp, our team shares your official booking invoice and verified payment instructions.",
      "Accepted Settlement Options via WhatsApp: International bank wire transfer (SWIFT — Beneficiary: Nepal Frontier Treks · Account No.: 18901040253239 · Nepal Investment Mega Bank, Khusibun, Kathmandu, Nepal), secure card payment link (Visa, MasterCard, American Express, UnionPay — subject to a 3.5% merchant processing fee), or cash on arrival in Kathmandu for the remaining balance.",
      "Note: Any bank service charges for submitting a deposit or wire transfer are the responsibility of the client. Please share your transfer receipt or payment confirmation directly in our WhatsApp chat so we can lock in your permits and flights immediately.",
    ],
    link: {
      label: "Message us on WhatsApp (+977 984-9762294) or view Payment Procedure",
      href: "/payment-procedure",
    },
  },
  {
    id: "last-minute-booking",
    title: "4. Last-Minute Booking",
    paragraphs: [
      "We gladly accept last-minute bookings for Nepal trips up to 3 days before your scheduled departure date, subject to permit, guide, and domestic flight availability.",
      "However, last-minute bookings are generally not possible for Bhutan or Tibet trips due to mandatory advance visa, travel permit, and government processing requirements.",
    ],
  },
  {
    id: "postpone-trip",
    title: "5. Postpone the Trip (Free Postponement — Nepal Only)",
    paragraphs: [
      "Written notice must be sent to us as soon as possible if you are unable to travel on your scheduled dates for any reason.",
      "Free Trip Postponement (Nepal Trips Only): Once your trip is confirmed, if you cannot travel on your scheduled dates due to any unforeseen reason, you may postpone your trek or tour to a later date that is safe and convenient for you. This policy applies exclusively to trips within Nepal. You may apply your full trip credit toward future travel dates with zero postponement fees from Nepal Frontier Treks.",
    ],
  },
  {
    id: "cancellation-policy",
    title: "6. Cancellation Policy",
    paragraphs: [
      "If you cancel a confirmed booking, the 20% advance deposit paid at the time of booking is treated as a trip cancellation fee and is non-refundable. This policy takes effect immediately upon booking confirmation.",
      "If you have paid an amount exceeding the required 20% deposit, we will deduct the 20% deposit (along with any non-refundable third-party airline or permit fees already issued) and refund the remaining balance to you through the original payment method.",
    ],
  },
  {
    id: "risk-liabilities",
    title: "7. Risk & Liabilities",
    paragraphs: [
      "All Nepal, Tibet, and Bhutan tours are operated strictly under the rules and regulations of the tourism authorities of the respective country.",
      "Nepal Frontier Treks is not liable for itinerary changes or cancellations resulting from unavoidable circumstances beyond our control, including changes in government rules or restrictions, natural disasters, political instability, flight delays or cancellations, illness, accidents, or vehicle breakdowns. Any extra costs incurred due to such events must be borne by the client, which is why comprehensive travel insurance is mandatory.",
    ],
  },
  {
    id: "incomplete-trip",
    title: "8. Incomplete Trip Policy",
    paragraphs: [
      "We are not responsible for issuing refunds for any tour, trek, or expedition left incomplete due to personal decisions, health conditions, altitude adjustments, or any other reasons arising from the client's side.",
      "Once a trip has commenced, no refund will be provided for unused services, missed days, or early departures, regardless of the reason—though our team will always assist promptly with return logistics.",
    ],
  },
  {
    id: "unforeseen-circumstances",
    title: "9. Unforeseen Circumstances",
    paragraphs: [
      "If your trip is cancelled or disrupted due to force majeure or circumstances beyond our control—including natural disasters, extreme weather conditions, political instability, government restrictions, or safety concerns—cash refunds are not issued.",
      "However, the full amount paid will be retained as a trip credit for future travel with Nepal Frontier Treks. This credit may be applied toward an alternative itinerary or rescheduled trip within Nepal at a later date, subject to availability and operational feasibility.",
    ],
  },
  {
    id: "travel-insurance",
    title: "10. Travel Insurance",
    paragraphs: [
      "Comprehensive travel insurance is mandatory for all travellers joining any of our treks, tours, or expeditions. Your policy must cover medical treatment, personal accidents, emergency evacuation including high-altitude helicopter rescue up to your trek's maximum elevation, trip cancellation or interruption, loss or damage of personal gear and baggage, and natural disasters.",
      "Clients are responsible for carefully reviewing their policy terms, altitude limits, and any excess or deductible amounts. In an emergency, any excess fees or costs not covered by your insurance provider must be paid directly by the client at the time of service.",
    ],
  },
  {
    id: "flight-delays",
    title: "11. Flight Delay & Cancellation",
    paragraphs: [
      "Domestic mountain flights in Nepal are weather-dependent and delays or cancellations are common during poor visibility—particularly in the Everest (Lukla), Annapurna (Jomsom), Dolpo, Simikot, and Jumla regions.",
      "We strongly advise carrying extra funds for meals and accommodation in the event of flight holds. Nepal Frontier Treks is not responsible for additional personal expenses incurred due to weather-related flight delays or cancellations, so please plan buffer days and travel insurance accordingly.",
    ],
  },
  {
    id: "during-the-tour",
    title: "12. Conduct During the Tour",
    paragraphs: [
      "If a client engages in any unlawful, prohibited, or inappropriate activity during a trek or tour and is consequently detained, fined, deported, or required to leave Nepal, Tibet, or Bhutan by local authorities, Nepal Frontier Treks bears no responsibility for refunds, compensation, or recovery of unused services.",
      "All costs, penalties, legal fees, or consequences arising from such actions shall be borne entirely by the client.",
    ],
  },
  {
    id: "direct-booking-warning",
    title: "13. Direct Bookings, Website Updates & Governing Law",
    paragraphs: [
      "These Terms and Conditions apply exclusively to trips booked directly with Nepal Frontier Treks. If you book a trip with us through any third-party agency, partner, or reseller, you are governed by that third party's terms and conditions.",
      "We are not liable for any losses sustained due to routine updates or modifications to our website. All services operated by Nepal Frontier Treks (Govt. Regd. 411385/83/84, Lolang, Kathmandu) are governed by the tourism and civil laws of Nepal.",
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

      <div className="min-h-screen bg-[#fcfbf9] text-[#102019]">
        <CompanyPageHero
          eyebrow="Company · Booking Agreement"
          title="Terms and Conditions"
          subtitle="Clear booking terms, deposit & payment rules, free Nepal trip postponement, travel insurance requirements, and trekker responsibilities with Nepal Frontier Treks, Lolang, Kathmandu."
          imageSrc="/images/trips/gokyo.jpg"
          imageAlt="Turquoise Gokyo lakes and glacial ridges in the Everest region"
          metaNote="Last updated: December 2026 · Nepal Frontier Treks, Lolang, Kathmandu"
        />

        <div className="w-full py-12 sm:py-16 px-5 sm:px-8">
          <section className="max-w-4xl mx-auto">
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
                  {sec.link && (
                    <div className="pt-1">
                      <Link
                        href={sec.link.href}
                        className="inline-flex items-center text-sm font-semibold text-[#f7841e] hover:underline"
                      >
                        {sec.link.label} →
                      </Link>
                    </div>
                  )}
                </section>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
