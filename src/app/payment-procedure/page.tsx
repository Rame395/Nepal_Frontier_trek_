import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Banknote, Building2, CreditCard, Info } from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Payment Procedure & Details",
  description:
    "How to pay your 20% advance deposit and Kathmandu arrival balance for Nepal Frontier Trek treks, tours, and expeditions.",
};

const STEPS = [
  {
    step: "Step 01",
    title: "20% Advance Booking Deposit",
    desc: "Once we confirm your route dates, pay a 20% advance deposit to lock in your departure, lead guide, and Kathmandu hotel allocation.",
  },
  {
    step: "Step 02",
    title: "Permits & Mountain Flight Allocation",
    desc: "Our Kathmandu office issues your TIMS, national park or restricted-area permits, and confirms domestic flights into Lukla, Pokhara, or Nepalgunj.",
  },
  {
    step: "Step 03",
    title: "Remaining 80% Balance in Kathmandu",
    desc: "Settle the remaining balance during your pre-trek briefing at our Kathmandu office before departure via cash, card, or wire confirmation.",
  },
];

const PAYMENT_METHODS = [
  {
    icon: Building2,
    title: "International Bank Wire (SWIFT)",
    subtitle: "Recommended for advance deposits & group bookings",
    details: [
      "Beneficiary: Nepal Frontier Treks",
      "Account No.: 18901040253239",
      "Bank: Nepal Investment Mega Bank, Khusibun, Kathmandu, Nepal",
      "Currency: US Dollars (USD)",
      "Processing Time: 2–4 international business days",
      "Please share your wire receipt copy via WhatsApp (+977 984-9762294) so we can log your booking immediately before funds clear.",
    ],
  },
  {
    icon: CreditCard,
    title: "Visa, MasterCard & American Express",
    subtitle: "Pay online by invoice link or at our Kathmandu desk",
    details: [
      "Accepted Cards: Visa, MasterCard, American Express, UnionPay",
      "Instant digital receipt issued on confirmation",
      "Standard Nepali merchant card gateway surcharge of 3.5% applies on card settlements.",
    ],
  },
  {
    icon: Banknote,
    title: "Cash on Arrival in Kathmandu",
    subtitle: "Zero card or bank transfer fee for arrival balance",
    details: [
      "Accepted Currencies: USD, EUR, GBP, AUD, JPY, or NPR at prevailing Nepal Rastra Bank rates",
      "Foreign USD bills must be clean, crisp notes issued 2013 or later (standard Nepali banking policy).",
      "Official VAT/tax invoice stamped and signed at your pre-trip briefing.",
    ],
  },
];

export default function PaymentProcedurePage() {
  const paymentFaqs = [
    {
      question: "What payment methods does Nepal Frontier Trek accept?",
      answer:
        "We accept international bank wire (SWIFT) in USD, Visa, MasterCard, American Express, UnionPay, and cash on arrival in Kathmandu (USD, EUR, GBP, AUD, JPY, or NPR).",
    },
    {
      question: "When is the remaining 80% trek balance due?",
      answer:
        "Only a 20% advance deposit is required to lock in dates and permits. The remaining 80% balance is settled during your pre-trek briefing in Kathmandu before departure.",
    },
    {
      question: "Is there a card processing fee in Nepal?",
      answer:
        "Yes, Nepali merchant card gateways apply a standard 3.5% surcharge on card settlements. Paying the arrival balance in cash incurs zero card or bank transfer fee.",
    },
  ];

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Company", path: "/about" },
          { name: "Payment Procedure & Details", path: "/payment-procedure" },
        ])}
      />
      <JsonLd data={buildFaqJsonLd(paymentFaqs)} />

      <div className="min-h-screen bg-[#fcfbf9] text-[#102019]">
        <CompanyPageHero
          eyebrow="Company · Settlement Guide"
          title="Payment Procedure & Details"
          subtitle="Reserve your Himalayan departure with a simple 20% deposit and settle the balance comfortably when you arrive in Kathmandu—no hidden fees or unclear exchange surprises."
          imageSrc="/images/trips/langtang.jpg"
          imageAlt="Langtang Himalayan valley alpine village and snowy ridges in Nepal"
        />

        <div className="w-full py-12 sm:py-16 px-5 sm:px-8">
          <div className="max-w-5xl mx-auto space-y-10">
            {/* 3-Step Settlement Timeline */}
            <section className="grid sm:grid-cols-3 gap-5">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-[12px] border border-[#e7e3dc] bg-white p-6 space-y-3"
                >
                  <span className="inline-block rounded-[6px] bg-[#fdf4ec] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#de7110]">
                    {item.step}
                  </span>
                  <h2 className="font-heading text-lg font-bold text-[#102019]">
                    {item.title}
                  </h2>
                  <p className="text-sm text-[#57534e] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </section>

            {/* Payment Methods */}
            <section className="space-y-5">
              <div className="border-b border-[#e7e3dc] pb-3">
                <h2 className="font-heading text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#102019]">
                  Accepted Payment Methods
                </h2>
              </div>

              <div className="grid md:grid-cols-3 gap-5">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = method.icon;
                  return (
                    <article
                      key={method.title}
                      className="rounded-[12px] border border-[#e7e3dc] bg-white p-6 space-y-4 flex flex-col"
                    >
                      <div className="space-y-2.5">
                        <span className="grid h-10 w-10 place-items-center rounded-[8px] bg-[#fdf4ec] text-[#f7841e]">
                          <Icon className="w-5 h-5 stroke-[1.75]" />
                        </span>
                        <h3 className="font-heading text-lg font-bold text-[#102019]">
                          {method.title}
                        </h3>
                        <p className="text-xs font-medium text-[#6b665f]">
                          {method.subtitle}
                        </p>
                      </div>

                      <ul className="space-y-2 pt-3 border-t border-[#efece6] text-xs sm:text-[13px] text-[#57534e] leading-relaxed">
                        {method.details.map((line, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#f7841e] shrink-0" />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Direct Wire Request Notice */}
            <section>
              <div className="rounded-[12px] border border-[#e3ddd3] bg-[#f4f0e8] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="flex items-start gap-3.5 max-w-2xl">
                  <Info className="w-5 h-5 text-[#f7841e] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="font-heading text-lg font-bold text-[#102019]">
                      Request Direct Bank Coordinates or Payment Link
                    </h3>
                    <p className="text-sm text-[#57534e] leading-relaxed">
                      To protect travellers from spoofed wire details, our
                      finance desk issues signed SWIFT instructions and
                      verified card payment links directly on your confirmed
                      booking invoice.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Link
                    href="/terms-and-conditions"
                    className="text-xs font-semibold text-[#57534e] hover:text-[#f7841e]"
                  >
                    Terms &amp; Conditions
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-[8px] bg-[#f7841e] hover:bg-[#de7110] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors"
                  >
                    <span>Request Invoice Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
