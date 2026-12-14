"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AdminRole } from "@prisma/client";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Globe,
  ImagePlus,
  Images,
  Loader2,
  Mail,
  MapPin,
  Megaphone,
  MessageCircle,
  Phone,
  Plus,
  Save,
  Share2,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { HERO_SLIDES } from "@/data/hero-slides";
import { authFetch } from "@/lib/auth/client";
import type { AdminPermission } from "@/lib/auth/guards";
import type {
  HeroSlideDTO,
  PartnerWithUsConfigDTO,
  SiteSettingDTO,
} from "@/lib/types";

function formatWhatsappHref(num?: string | null): string {
  const digits = (num ?? "").replace(/[^\d]/g, "");
  return digits ? `https://wa.me/${digits}` : "";
}

export default function AdminCompanyClient({
  admin,
  permissions,
  initialSettings,
}: {
  admin: { id: string; email: string; name: string; role: AdminRole };
  permissions: readonly AdminPermission[];
  initialSettings: SiteSettingDTO;
}) {
  const router = useRouter();
  const canWrite = permissions.includes("seo:write");

  const [form, setForm] = useState({
    siteName: initialSettings.siteName ?? "",
    tagline: initialSettings.tagline ?? "",
    footerDescription:
      initialSettings.footerDescription ??
      "Kathmandu-based trekking and mountaineering outfitter leading small groups across Nepal, Tibet, and Bhutan with local Sherpa leadership.",
    registrationNo: initialSettings.registrationNo ?? "",
    officeAddress: initialSettings.officeAddress ?? "",
    officeHours: initialSettings.officeHours ?? "Sun–Fri · 9 AM – 6 PM NPT",
    contactPhone: initialSettings.contactPhone ?? "",
    contactEmail: initialSettings.contactEmail ?? "",
    whatsappNumber: initialSettings.whatsappNumber ?? "",
    australiaWhatsapp: initialSettings.australiaWhatsapp ?? "",
    japanWhatsapp: initialSettings.japanWhatsapp ?? "",
    facebookUrl: initialSettings.facebookUrl ?? "",
    instagramUrl: initialSettings.instagramUrl ?? "",
    tiktokUrl: initialSettings.tiktokUrl ?? "",
    youtubeUrl: initialSettings.youtubeUrl ?? "",
    tripadvisorUrl: initialSettings.tripadvisorUrl ?? "",
    announcementActive: Boolean(initialSettings.announcementActive),
    announcementBanner: initialSettings.announcementBanner ?? "",
  });

  const [heroSlides, setHeroSlides] = useState<HeroSlideDTO[]>(
    initialSettings.heroSlides && initialSettings.heroSlides.length > 0
      ? initialSettings.heroSlides
      : HERO_SLIDES
  );
  const [partnerConfig, setPartnerConfig] = useState<PartnerWithUsConfigDTO>(
    initialSettings.partnerWithUs ?? {
      eyebrow: "B2B & Agency Partnerships · Kathmandu, Nepal",
      title: "Partner With Us",
      subtitle:
        "Trusted Himalayan ground operations for international travel agencies, group leaders, adventure clubs, and outdoor creators.",
      heroImage: "/images/partner-with-us-hero.jpg",
      tracks: [
        {
          badge: "B2B Ground Handling",
          title: "International Travel Agencies & Tour Operators",
          desc: "Reliable on-the-ground execution across Nepal, Tibet, and Bhutan with transparent net B2B rates, licensed Sherpa & Tamang guides, and seamless airport-to-trailhead logistics.",
        },
      ],
      whatWeHandle: [
        "TIMS, National Park, Conservation Area & Restricted Area Permits",
        "Domestic mountain flights (Lukla, Jomsom, Pokhara) & private 4WD transfers",
      ],
      ctaTitle: "Start a Partnership Conversation",
      ctaDescription:
        "Share your upcoming group dates, target regions, or agency requirements. Our Kathmandu operations team replies with net rates and logistics within 24 hours.",
    }
  );
  const [uploadingPartnerImg, setUploadingPartnerImg] = useState(false);
  const [uploadingSlideIdx, setUploadingSlideIdx] = useState<number | null>(null);
  const [slideFeedback, setSlideFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const primaryWaHref = formatWhatsappHref(form.whatsappNumber);

  const seoReadiness = useMemo(() => {
    const hasIdentity =
      (form.siteName ?? "").trim().length >= 2 &&
      (form.tagline ?? "").trim().length >= 8;
    const hasNap =
      (form.officeAddress ?? "").trim().length >= 5 &&
      (form.contactPhone ?? "").trim().length >= 6 &&
      (form.contactEmail ?? "").includes("@") &&
      (form.officeHours ?? "").trim().length >= 4;
    const hasTrustBio =
      (form.registrationNo ?? "").trim().length >= 6 &&
      (form.footerDescription ?? "").trim().length >= 80;
    const hasWhatsapp =
      (form.whatsappNumber ?? "").replace(/[^\d]/g, "").length >= 7 &&
      (Boolean((form.australiaWhatsapp ?? "").trim()) ||
        Boolean((form.japanWhatsapp ?? "").trim()));

    const coreSocials = [
      (form.facebookUrl ?? "").trim(),
      (form.instagramUrl ?? "").trim(),
      (form.tiktokUrl ?? "").trim(),
    ].filter(Boolean).length;
    const hasExtendedSocial =
      Boolean((form.youtubeUrl ?? "").trim()) ||
      Boolean((form.tripadvisorUrl ?? "").trim());

    const score =
      (hasIdentity ? 15 : 0) +
      (hasNap ? 20 : 0) +
      (hasTrustBio ? 15 : 0) +
      (hasWhatsapp ? 15 : 0) +
      Math.round((coreSocials / 3) * 25) +
      (hasExtendedSocial ? 10 : 0);

    const checks = [
      {
        label: "Brand Name & Tagline (Organization Schema)",
        ok: hasIdentity,
      },
      {
        label: "Complete LocalBusiness NAP (Address, Phone, Email & Hours)",
        ok: hasNap,
      },
      {
        label: "Licensing Credentials & Rich Footer Bio (≥80 chars)",
        ok: hasTrustBio,
      },
      {
        label: "Primary & Regional WhatsApp Desks Configured",
        ok: hasWhatsapp,
      },
      {
        label: `Core Social sameAs Links (${coreSocials}/3: Facebook, Instagram, TikTok)`,
        ok: coreSocials === 3,
      },
      {
        label: "Authority Signal (YouTube or TripAdvisor connected)",
        ok: hasExtendedSocial,
      },
    ];

    return { score, checks };
  }, [form]);

  const seoTone =
    seoReadiness.score >= 80
      ? {
          badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
          bar: "bg-emerald-500",
          label: "Strong Knowledge Panel SEO",
        }
      : seoReadiness.score >= 55
      ? {
          badge: "border-amber-200 bg-amber-50 text-amber-800",
          bar: "bg-amber-500",
          label: "Needs More Social Signals",
        }
      : {
          badge: "border-rose-200 bg-rose-50 text-rose-700",
          bar: "bg-rose-500",
          label: "Incomplete Local SEO Profile",
        };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite) return;

    setSaving(true);
    setStatusMsg(null);
    setSlideFeedback(null);

    try {
      const normalizedSlides = heroSlides
        .filter(
          (s) => s.title.trim().length > 0 && s.image.trim().length > 0
        )
        .map((s) => ({
          ...s,
          alt: s.alt?.trim() || s.title.trim(),
          category: s.category?.trim() || "Himalayan Trek",
          availability: s.availability?.trim() || "Departures Open",
          href: s.href?.trim() || "/destinations",
        }));

      const res = await authFetch("/api/admin/company", {
        method: "PATCH",
        body: JSON.stringify({
          siteName: form.siteName,
          tagline: form.tagline,
          footerDescription: form.footerDescription,
          registrationNo: form.registrationNo,
          officeAddress: form.officeAddress,
          officeHours: form.officeHours,
          contactPhone: form.contactPhone,
          contactEmail: form.contactEmail,
          whatsappNumber: form.whatsappNumber,
          australiaWhatsapp: form.australiaWhatsapp,
          japanWhatsapp: form.japanWhatsapp,
          facebookUrl: form.facebookUrl,
          instagramUrl: form.instagramUrl,
          tiktokUrl: form.tiktokUrl,
          youtubeUrl: form.youtubeUrl,
          tripadvisorUrl: form.tripadvisorUrl,
          announcementBanner: form.announcementBanner,
          announcementActive: form.announcementActive,
          heroSlides: normalizedSlides,
          partnerWithUs: {
            ...partnerConfig,
            tracks: partnerConfig.tracks.filter(
              (t) => t.title.trim() && t.desc.trim()
            ),
            whatWeHandle: partnerConfig.whatWeHandle
              .map((s) => s.trim())
              .filter(Boolean),
          },
        }),
      });

      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !json.ok) {
        const errText =
          json.error || "Could not save company & social settings.";
        setStatusMsg({ type: "err", text: errText });
        setSlideFeedback({ type: "err", text: errText });
        return;
      }

      const okText =
        "Company profile, office details, WhatsApp numbers, social channels, and Hero slides saved.";
      setStatusMsg({ type: "ok", text: okText });
      setSlideFeedback({ type: "ok", text: "Hero slides saved and published." });
      router.refresh();
    } catch {
      setStatusMsg({
        type: "err",
        text: "Network error while saving company & social settings.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Company Details & Social Media"
      subtitle="Manage your Kathmandu office contact info, WhatsApp numbers, government registrations, and social channels displayed across the website."
    >
      <form onSubmit={handleSave} className="space-y-6">
        {statusMsg && (
          <div
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
              statusMsg.type === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{statusMsg.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusMsg(null)}
              className="rounded-lg p-1 hover:bg-black/5 cursor-pointer"
              aria-label="Dismiss status message"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Organization & LocalBusiness SEO Readiness Score */}
        <section className="rounded-2xl border border-[#e2dfd7] bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f7841e]/10 text-[#f7841e]">
                <ShieldCheck className="h-4.5 w-4.5" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading text-lg sm:text-xl font-bold text-[#102019]">
                    Organization &amp; LocalBusiness SEO Readiness
                  </h2>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${seoTone.badge}`}
                  >
                    {seoReadiness.score}/100 · {seoTone.label}
                  </span>
                </div>
                <p className="text-xs text-[#4e5e56]">
                  Feeds Google&apos;s TravelAgency JSON-LD, local NAP signals, and
                  Knowledge Panel social sameAs links across the site.
                </p>
              </div>
            </div>

            <Link
              href="/admin/seo"
              className="inline-flex items-center gap-1 rounded-full border border-[#e2dfd7] bg-[#f7f6f2] hover:border-[#f7841e] hover:text-[#f7841e] px-3.5 py-1.5 text-xs font-semibold text-[#102019] transition-colors"
            >
              <span>Meta Titles &amp; Analytics</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-[#f2efe9]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${seoTone.bar}`}
              style={{ width: `${seoReadiness.score}%` }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {seoReadiness.checks.map((item) => (
              <div
                key={item.label}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                  item.ok
                    ? "border-emerald-200/80 bg-emerald-50/50 text-emerald-900"
                    : "border-amber-200/80 bg-amber-50/50 text-amber-900"
                }`}
              >
                {item.ok ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                )}
                <span className="leading-snug">{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Section 1: Company Identity & Licensing */}
        <section className="rounded-2xl border border-[#e2dfd7] bg-white p-5 sm:p-7 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eae6dd] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f7841e]/10 text-[#f7841e]">
                <Building2 className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 className="font-heading text-xl font-bold text-[#102019]">
                  Company Identity &amp; Licensing
                </h2>
                <p className="text-xs text-[#4e5e56]">
                  Brand name, tagline, footer bio, and official registration
                  credentials.
                </p>
              </div>
            </div>

            {canWrite && (
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#f7841e] hover:bg-[#de7110] disabled:opacity-60 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition-colors cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? "Saving..." : "Save All Changes"}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                Company / Brand Name *
              </label>
              <input
                type="text"
                required
                disabled={!canWrite}
                value={form.siteName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, siteName: e.target.value }))
                }
                className="w-full rounded-none border border-[#e2dfd7] bg-white px-3.5 py-2.5 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                Government Registration &amp; Memberships *
              </label>
              <input
                type="text"
                required
                disabled={!canWrite}
                value={form.registrationNo}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    registrationNo: e.target.value,
                  }))
                }
                placeholder="Govt. Regd. 58177/068/069 · TAAN · NMA · NTB"
                className="w-full rounded-none border border-[#e2dfd7] bg-white px-3.5 py-2.5 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                Official Tagline *
              </label>
              <input
                type="text"
                required
                disabled={!canWrite}
                value={form.tagline}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, tagline: e.target.value }))
                }
                className="w-full rounded-none border border-[#e2dfd7] bg-white px-3.5 py-2.5 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                Footer Company Summary *
              </label>
              <textarea
                rows={2}
                required
                disabled={!canWrite}
                value={form.footerDescription}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    footerDescription: e.target.value,
                  }))
                }
                className="w-full rounded-none border border-[#e2dfd7] bg-white px-3.5 py-2.5 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Section 2: Head Office & Direct Contact */}
        <section className="rounded-2xl border border-[#e2dfd7] bg-white p-5 sm:p-7 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 border-b border-[#eae6dd] pb-4">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f7841e]/10 text-[#f7841e]">
              <MapPin className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="font-heading text-xl font-bold text-[#102019]">
                Kathmandu Head Office &amp; Contact Details
              </h2>
              <p className="text-xs text-[#4e5e56]">
                Synced across your Navbar, Contact Page, Trip Booking Panel, and
                Footer.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                Office Street Address *
              </label>
              <input
                type="text"
                required
                disabled={!canWrite}
                value={form.officeAddress}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    officeAddress: e.target.value,
                  }))
                }
                className="w-full rounded-none border border-[#e2dfd7] bg-white px-3.5 py-2.5 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                Office Hours *
              </label>
              <input
                type="text"
                required
                disabled={!canWrite}
                value={form.officeHours}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, officeHours: e.target.value }))
                }
                placeholder="Sun–Fri · 9 AM – 6 PM NPT"
                className="w-full rounded-none border border-[#e2dfd7] bg-white px-3.5 py-2.5 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                Official Contact Email *
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-[#4e5e56]/75 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  disabled={!canWrite}
                  value={form.contactEmail}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      contactEmail: e.target.value,
                    }))
                  }
                  className="w-full rounded-none border border-[#e2dfd7] bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                Hotline / Office Phone *
              </label>
              <div className="relative">
                <Phone className="h-4 w-4 text-[#4e5e56]/75 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  disabled={!canWrite}
                  value={form.contactPhone}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      contactPhone: e.target.value,
                    }))
                  }
                  className="w-full rounded-none border border-[#e2dfd7] bg-white pl-10 pr-3.5 py-2.5 text-sm font-mono text-[#102019] focus:border-[#f7841e] focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                Primary Nepal WhatsApp Number (with Country Code) *
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[240px]">
                  <MessageCircle className="h-4 w-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    disabled={!canWrite}
                    value={form.whatsappNumber}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        whatsappNumber: e.target.value,
                      }))
                    }
                    placeholder="+977 984-9762294"
                    className="w-full rounded-none border border-[#e2dfd7] bg-white pl-10 pr-3.5 py-2.5 text-sm font-mono text-[#102019] focus:border-[#f7841e] focus:outline-none"
                  />
                </div>
                {primaryWaHref && (
                  <a
                    href={primaryWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 transition-colors"
                  >
                    <span>Test {primaryWaHref}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: All Social Media Channels */}
        <section className="rounded-2xl border border-[#e2dfd7] bg-white p-5 sm:p-7 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 border-b border-[#eae6dd] pb-4">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f7841e]/10 text-[#f7841e]">
              <Share2 className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="font-heading text-xl font-bold text-[#102019]">
                Social Media Links
              </h2>
              <p className="text-xs text-[#4e5e56]">
                Facebook, Instagram, TikTok, WhatsApp, YouTube, and TripAdvisor
                profiles linked in your Footer and Schema.org metadata.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                key: "facebookUrl" as const,
                label: "Facebook Page URL",
                placeholder: "https://facebook.com/nepalfrontiertrek",
              },
              {
                key: "instagramUrl" as const,
                label: "Instagram Profile URL",
                placeholder: "https://instagram.com/nepalfrontiertrek",
              },
              {
                key: "tiktokUrl" as const,
                label: "TikTok Profile URL",
                placeholder: "https://www.tiktok.com/@nepalfrontiertrek",
              },
              {
                key: "youtubeUrl" as const,
                label: "YouTube Channel URL",
                placeholder: "https://youtube.com/@nepalfrontiertrek",
              },
              {
                key: "tripadvisorUrl" as const,
                label: "TripAdvisor URL (Optional)",
                placeholder: "https://www.tripadvisor.com/Attraction_Review-...",
              },
            ].map((field) => {
              const val = form[field.key];
              return (
                <div key={field.key}>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#4e5e56]">
                      {field.label}
                    </label>
                    {val.trim() && (
                      <a
                        href={val.trim()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#f7841e] hover:underline"
                      >
                        <span>Open</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  <input
                    type="url"
                    disabled={!canWrite}
                    value={val}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        [field.key]: e.target.value,
                      }))
                    }
                    placeholder={field.placeholder}
                    className="w-full rounded-none border border-[#e2dfd7] bg-white px-3.5 py-2.5 text-sm font-mono text-[#102019] focus:border-[#f7841e] focus:outline-none"
                  />
                </div>
              );
            })}

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                WhatsApp Chat Link (Auto-generated from Primary Number)
              </label>
              <input
                type="text"
                readOnly
                value={primaryWaHref || "Enter Primary WhatsApp Number above"}
                className="w-full rounded-none border border-[#e2dfd7] bg-[#f7f6f2] px-3.5 py-2.5 text-sm font-mono text-[#4e5e56]"
              />
            </div>
          </div>
        </section>

        {/* Section 4: Global Representative Desks & Announcement */}
        <section className="rounded-2xl border border-[#e2dfd7] bg-white p-5 sm:p-7 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 border-b border-[#eae6dd] pb-4">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f2efe9] text-[#102019]">
              <Globe className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="font-heading text-xl font-bold text-[#102019]">
                Global WhatsApp Desks &amp; Seasonal Banner
              </h2>
              <p className="text-xs text-[#4e5e56]">
                International WhatsApp representatives displayed in the footer
                Global Desk section (leave blank to hide a desk).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                Australia WhatsApp Desk
              </label>
              <input
                type="text"
                disabled={!canWrite}
                value={form.australiaWhatsapp}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    australiaWhatsapp: e.target.value,
                  }))
                }
                placeholder="+61 426 378 149"
                className="w-full rounded-none border border-[#e2dfd7] bg-white px-3.5 py-2.5 text-sm font-mono text-[#102019] focus:border-[#f7841e] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                Japan WhatsApp Desk
              </label>
              <input
                type="text"
                disabled={!canWrite}
                value={form.japanWhatsapp}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    japanWhatsapp: e.target.value,
                  }))
                }
                placeholder="+81 80 4107 0813"
                className="w-full rounded-none border border-[#e2dfd7] bg-white px-3.5 py-2.5 text-sm font-mono text-[#102019] focus:border-[#f7841e] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2 rounded-xl border border-[#e2dfd7] bg-[#f7f6f2] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Megaphone className="h-4 w-4 text-[#f7841e]" />
                  <span className="text-xs font-bold uppercase tracking-wider text-[#102019]">
                    Optional Site-wide Announcement Notice
                  </span>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#102019] cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={!canWrite}
                    checked={form.announcementActive}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        announcementActive: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded border-[#d2cec4] text-[#f7841e] focus:ring-[#f7841e]"
                  />
                  <span>Active</span>
                </label>
              </div>

              <input
                type="text"
                disabled={!canWrite}
                value={form.announcementBanner}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    announcementBanner: e.target.value,
                  }))
                }
                placeholder="e.g. Spring 2027 Everest & Manaslu Fixed Departures Now Open"
                className="w-full rounded-none border border-[#e2dfd7] bg-white px-3.5 py-2 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
              />
            </div>
          </div>

          {slideFeedback && (
            <div
              className={`rounded-xl border px-4 py-3 text-xs font-medium ${
                slideFeedback.type === "ok"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-800"
              }`}
            >
              {slideFeedback.text}
            </div>
          )}

          {canWrite && (
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-[#f7841e] hover:bg-[#de7110] disabled:opacity-60 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition-colors cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>
                  {saving ? "Saving..." : "Save Company & Social Details"}
                </span>
              </button>
            </div>
          )}
        </section>

        {/* Section 5: Homepage Hero Slides */}
        <section className="rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eae6dd] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-amber-50 text-[#f7841e] flex items-center justify-center">
                <Images className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="font-heading text-xl font-bold text-[#102019]">
                  Homepage Hero Slides
                </h2>
                <p className="text-xs text-[#4e5e56]">
                  Upload hero photos, edit titles &amp; elevations, and link to any trekking route (up to 4 shown in the bottom dock).
                </p>
              </div>
            </div>

            {canWrite && heroSlides.length < 8 && (
              <button
                type="button"
                onClick={() =>
                  setHeroSlides((prev) => [
                    ...prev,
                    {
                      id: `slide-${Date.now()}`,
                      image: "/images/hero/hero-everest-sunset.jpg",
                      alt: "Himalayan trekking route",
                      category: "Classic Trekking",
                      availability: "2026–2027 Departures Open",
                      title: "New Himalayan Trek",
                      shortLabel: "Himalayan Trek",
                      elevation: "4,500 M",
                      duration: "12 Days",
                      difficulty: "Moderate",
                      priceFrom: "From $1,150",
                      href: "/destinations",
                      skyTone: "dark",
                    },
                  ])
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-[#f7841e]/30 bg-[#fff4ea] px-4 py-2 text-xs font-bold text-[#de7110] hover:bg-[#f7841e] hover:text-white transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Hero Slide</span>
              </button>
            )}
          </div>

          <div className="space-y-4">
            {heroSlides.map((slide, idx) => (
              <div
                key={slide.id}
                className="rounded-xl border border-[#e2dfd7] bg-[#f7f6f2] p-4 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#f7841e]">
                    Slide #{idx + 1}
                  </span>

                  {canWrite && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          setHeroSlides((prev) => {
                            if (idx === 0) return prev;
                            const next = [...prev];
                            [next[idx - 1], next[idx]] = [
                              next[idx],
                              next[idx - 1],
                            ];
                            return next;
                          })
                        }
                        title="Move up"
                        className="rounded-lg border border-[#e2dfd7] bg-white p-1.5 text-[#4e5e56] hover:text-[#102019] disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === heroSlides.length - 1}
                        onClick={() =>
                          setHeroSlides((prev) => {
                            if (idx >= prev.length - 1) return prev;
                            const next = [...prev];
                            [next[idx], next[idx + 1]] = [
                              next[idx + 1],
                              next[idx],
                            ];
                            return next;
                          })
                        }
                        title="Move down"
                        className="rounded-lg border border-[#e2dfd7] bg-white p-1.5 text-[#4e5e56] hover:text-[#102019] disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      {heroSlides.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setHeroSlides((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          title="Remove slide"
                          className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-4 items-start">
                  {/* Preview & Upload */}
                  <div className="space-y-2">
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-[#e2dfd7] bg-slate-900">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={slide.image}
                        alt={slide.alt || slide.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    {canWrite && (
                      <label className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#d2cec4] bg-white px-3 py-2 text-xs font-semibold text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e] transition-colors cursor-pointer">
                        {uploadingSlideIdx === idx ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ImagePlus className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {uploadingSlideIdx === idx
                            ? "Uploading..."
                            : "Upload Photo"}
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          disabled={uploadingSlideIdx !== null}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = "";
                            if (!file) return;
                            setUploadingSlideIdx(idx);
                            setStatusMsg(null);
                            setSlideFeedback(null);
                            try {
                              const fd = new FormData();
                              fd.append("file", file);
                              fd.append("folder", "hero");
                              const res = await authFetch("/api/admin/upload", {
                                method: "POST",
                                body: fd,
                              });
                              const data = (await res
                                .json()
                                .catch(() => ({}))) as {
                                ok?: boolean;
                                url?: string;
                                error?: string;
                              };
                              if (!res.ok || !data.ok || !data.url) {
                                const errText =
                                  data.error ||
                                  `Could not upload hero image (HTTP ${res.status}).`;
                                setStatusMsg({ type: "err", text: errText });
                                setSlideFeedback({ type: "err", text: errText });
                                return;
                              }
                              const uploadedUrl = data.url;
                              setHeroSlides((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? { ...item, image: uploadedUrl }
                                    : item
                                )
                              );
                              setSlideFeedback({
                                type: "ok",
                                text: `Photo uploaded for Slide #${idx + 1}. Click "Save Company, Social & Hero Slides" below to publish it to the homepage.`,
                              });
                            } catch {
                              const netErr = "Network error uploading hero image.";
                              setStatusMsg({ type: "err", text: netErr });
                              setSlideFeedback({ type: "err", text: netErr });
                            } finally {
                              setUploadingSlideIdx(null);
                            }
                          }}
                        />
                      </label>
                    )}
                    <p className="text-[11px] text-[#4e5e56] text-center">
                      JPG, PNG, or WebP · Max 5 MB
                    </p>
                  </div>

                  {/* Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1">
                        Trek Title
                      </label>
                      <input
                        type="text"
                        required
                        disabled={!canWrite}
                        value={slide.title}
                        onChange={(e) =>
                          setHeroSlides((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, title: e.target.value }
                                : item
                            )
                          )
                        }
                        className="w-full rounded-none border border-[#e2dfd7] bg-white px-3 py-2 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1">
                        Elevation Label
                      </label>
                      <input
                        type="text"
                        disabled={!canWrite}
                        value={slide.elevation}
                        onChange={(e) =>
                          setHeroSlides((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, elevation: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="5,364 M"
                        className="w-full rounded-none border border-[#e2dfd7] bg-white px-3 py-2 text-sm font-mono text-[#102019] focus:border-[#f7841e] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1">
                        Short Thumbnail Label
                      </label>
                      <input
                        type="text"
                        disabled={!canWrite}
                        value={slide.shortLabel ?? ""}
                        onChange={(e) =>
                          setHeroSlides((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, shortLabel: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="e.g. Gokyo Lakes"
                        className="w-full rounded-none border border-[#e2dfd7] bg-white px-3 py-2 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1">
                        Duration (Quick Stat)
                      </label>
                      <input
                        type="text"
                        disabled={!canWrite}
                        value={slide.duration ?? ""}
                        onChange={(e) =>
                          setHeroSlides((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, duration: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="12–14 Days"
                        className="w-full rounded-none border border-[#e2dfd7] bg-white px-3 py-2 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1">
                        Difficulty (Quick Stat)
                      </label>
                      <input
                        type="text"
                        disabled={!canWrite}
                        value={slide.difficulty ?? ""}
                        onChange={(e) =>
                          setHeroSlides((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, difficulty: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="Moderate–Challenging"
                        className="w-full rounded-none border border-[#e2dfd7] bg-white px-3 py-2 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1">
                        Starting Price (Quick Stat)
                      </label>
                      <input
                        type="text"
                        disabled={!canWrite}
                        value={slide.priceFrom ?? ""}
                        onChange={(e) =>
                          setHeroSlides((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, priceFrom: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="From $1,150"
                        className="w-full rounded-none border border-[#e2dfd7] bg-white px-3 py-2 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1">
                        Category Badge
                      </label>
                      <input
                        type="text"
                        required
                        disabled={!canWrite}
                        value={slide.category}
                        onChange={(e) =>
                          setHeroSlides((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, category: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="Classic Trekking"
                        className="w-full rounded-none border border-[#e2dfd7] bg-white px-3 py-2 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1">
                        Availability / Subtitle
                      </label>
                      <input
                        type="text"
                        required
                        disabled={!canWrite}
                        value={slide.availability}
                        onChange={(e) =>
                          setHeroSlides((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, availability: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="2026–2027 Departures Open"
                        className="w-full rounded-none border border-[#e2dfd7] bg-white px-3 py-2 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1">
                        Destination Link
                      </label>
                      <input
                        type="text"
                        required
                        disabled={!canWrite}
                        value={slide.href}
                        onChange={(e) =>
                          setHeroSlides((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, href: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="/destinations/everest-base-camp-trek"
                        className="w-full rounded-none border border-[#e2dfd7] bg-white px-3 py-2 text-sm font-mono text-[#102019] focus:border-[#f7841e] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1">
                        Image Path / URL
                      </label>
                      <input
                        type="text"
                        required
                        disabled={!canWrite}
                        value={slide.image}
                        onChange={(e) =>
                          setHeroSlides((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, image: e.target.value }
                                : item
                            )
                          )
                        }
                        className="w-full rounded-none border border-[#e2dfd7] bg-white px-3 py-2 text-sm font-mono text-[#102019] focus:border-[#f7841e] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1">
                        Sky Tone (Navbar Contrast)
                      </label>
                      <select
                        disabled={!canWrite}
                        value={slide.skyTone ?? "light"}
                        onChange={(e) =>
                          setHeroSlides((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    skyTone:
                                      e.target.value === "dark"
                                        ? "dark"
                                        : "light",
                                  }
                                : item
                            )
                          )
                        }
                        className="w-full rounded-none border border-[#e2dfd7] bg-white px-3 py-2 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
                      >
                        <option value="light">Light Sky (Dark Text)</option>
                        <option value="dark">Dark Sky (White Text)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {slideFeedback && (
            <div
              className={`rounded-xl border px-4 py-3 text-xs font-medium ${
                slideFeedback.type === "ok"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-800"
              }`}
            >
              {slideFeedback.text}
            </div>
          )}

          {canWrite && (
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-[#f7841e] hover:bg-[#de7110] disabled:opacity-60 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition-colors cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>
                  {saving ? "Saving..." : "Save Company, Social & Hero Slides"}
                </span>
              </button>
            </div>
          )}
        </section>

        {/* Partner With Us Page Editor */}
        <section className="rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eae6dd] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f7841e]/10 text-[#f7841e]">
                <Building2 className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-heading text-lg font-bold text-[#102019]">
                  Partner With Us Page (/partner-with-us)
                </h2>
                <p className="text-xs text-[#4e5e56]">
                  Customize the hero banner, partnership tracks, ground-handling checklist, and B2B call-to-action.
                </p>
              </div>
            </div>
            <Link
              href="/partner-with-us"
              target="_blank"
              className="inline-flex items-center gap-1 rounded-full border border-[#e2dfd7] px-3 py-1.5 text-xs font-semibold text-[#102019] hover:border-[#f7841e]"
            >
              <span>View Page</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1">
                Hero Eyebrow
              </label>
              <input
                type="text"
                disabled={!canWrite}
                value={partnerConfig.eyebrow}
                onChange={(e) =>
                  setPartnerConfig((p) => ({ ...p, eyebrow: e.target.value }))
                }
                className="w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2 text-xs text-[#102019] focus:border-[#f7841e] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1">
                Page Title
              </label>
              <input
                type="text"
                disabled={!canWrite}
                value={partnerConfig.title}
                onChange={(e) =>
                  setPartnerConfig((p) => ({ ...p, title: e.target.value }))
                }
                className="w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2 text-xs text-[#102019] focus:border-[#f7841e] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1">
                Hero Subtitle
              </label>
              <textarea
                rows={2}
                disabled={!canWrite}
                value={partnerConfig.subtitle}
                onChange={(e) =>
                  setPartnerConfig((p) => ({ ...p, subtitle: e.target.value }))
                }
                className="w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2 text-xs text-[#102019] focus:border-[#f7841e] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4e5e56] mb-1">
                Hero Image Path / URL
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  disabled={!canWrite}
                  value={partnerConfig.heroImage}
                  onChange={(e) =>
                    setPartnerConfig((p) => ({
                      ...p,
                      heroImage: e.target.value,
                    }))
                  }
                  className="flex-1 min-w-[220px] rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2 text-xs font-mono text-[#102019] focus:border-[#f7841e] focus:outline-none"
                />
                {canWrite && (
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2dfd7] bg-white px-3.5 py-2 text-xs font-semibold text-[#102019] hover:border-[#f7841e] cursor-pointer">
                    {uploadingPartnerImg ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#f7841e]" />
                    ) : (
                      <ImagePlus className="h-3.5 w-3.5 text-[#f7841e]" />
                    )}
                    <span>
                      {uploadingPartnerImg ? "Uploading..." : "Upload Photo"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingPartnerImg(true);
                        try {
                          const fd = new FormData();
                          fd.append("file", file);
                          fd.append("folder", "hero");
                          const res = await authFetch("/api/admin/upload", {
                            method: "POST",
                            body: fd,
                          });
                          const json = (await res.json()) as {
                            ok?: boolean;
                            url?: string;
                          };
                          if (res.ok && json.ok && json.url) {
                            setPartnerConfig((p) => ({
                              ...p,
                              heroImage: json.url!,
                            }));
                          }
                        } finally {
                          setUploadingPartnerImg(false);
                          e.target.value = "";
                        }
                      }}
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* Partnership Tracks */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#102019]">
                Partnership Tracks ({partnerConfig.tracks.length})
              </p>
              {canWrite && (
                <button
                  type="button"
                  onClick={() =>
                    setPartnerConfig((p) => ({
                      ...p,
                      tracks: [
                        ...p.tracks,
                        {
                          badge: "Partner Track",
                          title: "New Partnership Program",
                          desc: "Describe who this partnership is for and what support we provide.",
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[#e2dfd7] bg-[#faf8f4] px-3 py-1 text-xs font-semibold text-[#102019] hover:border-[#f7841e] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-[#f7841e]" />
                  <span>Add Track</span>
                </button>
              )}
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {partnerConfig.tracks.map((track, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#e2dfd7] bg-[#faf8f4] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      disabled={!canWrite}
                      value={track.badge}
                      onChange={(e) =>
                        setPartnerConfig((p) => ({
                          ...p,
                          tracks: p.tracks.map((t, i) =>
                            i === idx ? { ...t, badge: e.target.value } : t
                          ),
                        }))
                      }
                      placeholder="Badge (e.g. B2B Ground Handling)"
                      className="flex-1 rounded-lg border border-[#e2dfd7] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#de7110]"
                    />
                    {canWrite && partnerConfig.tracks.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setPartnerConfig((p) => ({
                            ...p,
                            tracks: p.tracks.filter((_, i) => i !== idx),
                          }))
                        }
                        className="rounded-lg p-1 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    disabled={!canWrite}
                    value={track.title}
                    onChange={(e) =>
                      setPartnerConfig((p) => ({
                        ...p,
                        tracks: p.tracks.map((t, i) =>
                          i === idx ? { ...t, title: e.target.value } : t
                        ),
                      }))
                    }
                    placeholder="Track Title"
                    className="w-full rounded-lg border border-[#e2dfd7] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#102019]"
                  />
                  <textarea
                    rows={2}
                    disabled={!canWrite}
                    value={track.desc}
                    onChange={(e) =>
                      setPartnerConfig((p) => ({
                        ...p,
                        tracks: p.tracks.map((t, i) =>
                          i === idx ? { ...t, desc: e.target.value } : t
                        ),
                      }))
                    }
                    placeholder="Track description"
                    className="w-full rounded-lg border border-[#e2dfd7] bg-white px-2.5 py-1.5 text-xs text-[#4e5e56]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Ground Operations Checklist & CTA */}
          <div className="grid gap-4 md:grid-cols-2 pt-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[#102019]">
                  Ground Logistics Checklist
                </p>
                {canWrite && (
                  <button
                    type="button"
                    onClick={() =>
                      setPartnerConfig((p) => ({
                        ...p,
                        whatWeHandle: [...p.whatWeHandle, ""],
                      }))
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#de7110] hover:underline cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Item</span>
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {partnerConfig.whatWeHandle.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      disabled={!canWrite}
                      value={item}
                      onChange={(e) =>
                        setPartnerConfig((p) => ({
                          ...p,
                          whatWeHandle: p.whatWeHandle.map((w, i) =>
                            i === idx ? e.target.value : w
                          ),
                        }))
                      }
                      className="flex-1 rounded-lg border border-[#e2dfd7] bg-[#faf8f4] px-3 py-1.5 text-xs text-[#102019]"
                    />
                    {canWrite && partnerConfig.whatWeHandle.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setPartnerConfig((p) => ({
                            ...p,
                            whatWeHandle: p.whatWeHandle.filter(
                              (_, i) => i !== idx
                            ),
                          }))
                        }
                        className="rounded-lg p-1 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#102019]">
                Direct B2B CTA Box
              </p>
              <div>
                <label className="block text-[11px] font-semibold text-[#4e5e56] mb-1">
                  CTA Title
                </label>
                <input
                  type="text"
                  disabled={!canWrite}
                  value={partnerConfig.ctaTitle}
                  onChange={(e) =>
                    setPartnerConfig((p) => ({
                      ...p,
                      ctaTitle: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-[#e2dfd7] bg-[#faf8f4] px-3 py-1.5 text-xs text-[#102019]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#4e5e56] mb-1">
                  CTA Description
                </label>
                <textarea
                  rows={3}
                  disabled={!canWrite}
                  value={partnerConfig.ctaDescription}
                  onChange={(e) =>
                    setPartnerConfig((p) => ({
                      ...p,
                      ctaDescription: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-[#e2dfd7] bg-[#faf8f4] px-3 py-1.5 text-xs text-[#102019]"
                />
              </div>
            </div>
          </div>

          {canWrite && (
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-[#f7841e] hover:bg-[#de7110] disabled:opacity-60 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition-colors cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>
                  {saving ? "Saving..." : "Save All Company & Partner Settings"}
                </span>
              </button>
            </div>
          )}
        </section>
      </form>
    </AdminShell>
  );
}
