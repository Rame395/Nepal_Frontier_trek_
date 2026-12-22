"use client";

import Link from "next/link";
import {
  ArrowRight,
  Camera,
  DollarSign,
  FolderKanban,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import AdminShell, { type AdminIdentityDTO } from "@/components/admin/AdminShell";

interface GuideCard {
  id: string;
  badge: string;
  title: string;
  icon: typeof Camera;
  steps: string[];
  ctaLabel: string;
  ctaHref: string;
}

const GUIDE_CARDS: GuideCard[] = [
  {
    id: "change-photo",
    badge: "30 Seconds",
    title: "1. How to Change a Trip Image, Gallery, or Map",
    icon: Camera,
    steps: [
      "Open Trips & Packages from the left menu.",
      "Click the Edit button next to the trip you want to update.",
      "Scroll to Media & Photos: upload a new Main Cover Image, add Gallery photos, or upload a Route Map.",
      "Click Save Changes at the bottom. The website updates immediately.",
    ],
    ctaLabel: "Open Trips & Packages",
    ctaHref: "/admin/trips",
  },
  {
    id: "trek-or-tour",
    badge: "1 Click",
    title: '2. How to Change "Trek" to "Tour" (Category / Activity)',
    icon: FolderKanban,
    steps: [
      "Open Trips & Packages and click Edit on the trip.",
      "In the Categories section, check or uncheck boxes like Trekking, Cultural Tour, Short Trek, or Peak Climbing.",
      "To change the trip title (for example, adding or removing 'Tour' or 'Trek'), edit the Trip Name at the top.",
      "Click Save Changes—the navbar menus and category pages update automatically.",
    ],
    ctaLabel: "Edit Trip Categories",
    ctaHref: "/admin/trips",
  },
  {
    id: "update-prices",
    badge: "USD & Tiers",
    title: '3. How to Edit Prices or Turn On "Price on Request"',
    icon: DollarSign,
    steps: [
      "Open Trips & Packages and click Edit on the trip.",
      "Under Pricing & Group Tiers, enter your USD price per person (for 1 pax, 2–4 pax, 5–9 pax, etc.).",
      'If you want to hide the price on a specific trip and show "Price on request" instead, tick the "Price on request" checkbox.',
      "Click Save Changes. The lowest USD tier automatically becomes the 'From $...' price across all cards.",
    ],
    ctaLabel: "Manage Trip Pricing",
    ctaHref: "/admin/trips",
  },
  {
    id: "ai-bot",
    badge: "AI Importer",
    title: "4. How to Add a New Trip Automatically (KUSHAL'S BOT)",
    icon: Sparkles,
    steps: [
      "Open KUSHAL'S BOT from the left menu.",
      "Upload your Word (.docx) or PDF file, or paste your trip text directly.",
      "Click Extract & Fill Form—the bot structures the overview, itinerary, inclusions, and fetches a relevant photo.",
      "Review the fields, adjust prices if needed, and click Publish Trip.",
    ],
    ctaLabel: "Open KUSHAL'S BOT",
    ctaHref: "/admin/bot",
  },
  {
    id: "company-blog",
    badge: "Pages & Content",
    title: "5. How to Update Partner With Us, Blogs, Reviews & Team",
    icon: Users,
    steps: [
      "Use Company & Social to edit the Partner With Us page, contact numbers, WhatsApp, and social links.",
      "Use Blog / Journal to publish or edit travel articles and trail guides.",
      "Use Reviews and Team Members to add verified guest testimonials and guide profiles.",
    ],
    ctaLabel: "Open Company & Social",
    ctaHref: "/admin/company",
  },
  {
    id: "security",
    badge: "Protected",
    title: "6. Website Security & Login Verification",
    icon: ShieldCheck,
    steps: [
      "Your admin portal is protected by password + 6-digit email verification (MFA) and HTTP-only encrypted sessions.",
      "Every admin login and edit is logged—you can inspect active sessions and sign out unknown devices anytime in Security & Audit.",
      "If a price ever looks unexpected, check the trip's USD tier fields in Trips & Packages and click Save Changes.",
    ],
    ctaLabel: "Open Security & Audit",
    ctaHref: "/admin/security",
  },
];

export default function AdminGuideClient({
  admin,
  permissions,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
}) {
  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Quick Admin Guide"
      subtitle="Step-by-step instructions for updating trip photos, categories (Trek vs. Tour), USD prices, and pages yourself in seconds."
    >
      <div className="space-y-6">
        <div className="rounded-[16px] border border-[#f7841e]/30 bg-[#fdf4ec] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#b85605]">
              Full Self-Service CMS
            </p>
            <h2 className="font-heading text-xl font-bold text-[#102019]">
              Every photo, price, title, and page on your website can be updated right here.
            </h2>
            <p className="text-sm text-[#57534e]">
              Follow any card below—changes go live on nepalfrontiertreks.com as soon as you click Save.
            </p>
          </div>
          <Link
            href="/admin/trips"
            className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#f7841e] hover:bg-[#de7110] px-4 py-2.5 text-sm font-semibold text-white transition-colors shrink-0"
          >
            <span>Go to Trips &amp; Packages</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {GUIDE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <section
                key={card.id}
                className="rounded-[16px] border border-[#e3ddd3] bg-white p-6 shadow-xs flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-[#fdf4ec] text-[#f7841e]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="font-heading text-lg font-bold text-[#102019]">
                        {card.title}
                      </h3>
                    </div>
                    <span className="rounded-full bg-[#f4f0e8] px-2.5 py-0.5 text-[11px] font-semibold text-[#57534e] shrink-0">
                      {card.badge}
                    </span>
                  </div>

                  <ol className="space-y-2 text-sm text-[#57534e] list-decimal list-inside leading-relaxed">
                    {card.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>

                <div className="pt-3 border-t border-[#efeae0]">
                  <Link
                    href={card.ctaHref}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#f7841e] hover:text-[#de7110] transition-colors"
                  >
                    <span>{card.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </AdminShell>
  );
}
