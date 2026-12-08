import type { Metadata } from "next";
import { ContactClient } from "@/components/contact/ContactClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSiteSettings } from "@/lib/data";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/contact");
}

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const contactFaqs = [
    {
      question: "Where is Nepal Frontier Trek located?",
      answer: `Our Kathmandu operations office is located at ${settings.officeAddress}, open ${settings.officeHours}.`,
    },
    {
      question: "How quickly does the Kathmandu team respond to custom trek inquiries?",
      answer:
        "Our licensed local trek planners reply within 24 hours with a custom day-by-day itinerary, permit breakdown, and transparent pricing.",
    },
    {
      question: "Can I contact Nepal Frontier Trek directly on WhatsApp?",
      answer: `Yes, you can message our expedition desk directly on WhatsApp at ${settings.whatsappNumber} or email ${settings.contactEmail}.`,
    },
  ];

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact Us", path: "/contact" },
        ])}
      />
      <JsonLd data={buildFaqJsonLd(contactFaqs)} />
      <ContactClient settings={settings} />
    </>
  );
}
