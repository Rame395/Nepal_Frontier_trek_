"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ArrowUp,
  Clock,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import type { SiteSettingDTO } from "@/lib/types";
import { authFetch } from "@/lib/auth/client";
import { HoneypotField } from "@/components/auth/HoneypotField";
import AssociatedPartners from "@/components/AssociatedPartners";

const TREK_LINKS = [
  { name: "Everest Base Camp", href: "/destinations/everest-base-camp-trek" },
  { name: "Annapurna Circuit", href: "/destinations/annapurna-circuit-trek" },
  { name: "Langtang Valley", href: "/destinations/langtang-valley-trek" },
  { name: "Manaslu Circuit", href: "/destinations/manaslu-circuit-trek" },
  { name: "Upper Mustang", href: "/destinations/upper-mustang-trek" },
  { name: "All Destinations", href: "/destinations" },
];

const COMPANY_GUIDE_LINKS = [
  { name: "About Us", href: "/about" },
  { name: "Safety Charter", href: "/why-nepal-frontier-trek" },
  { name: "Travel Guides", href: "/guides" },
  { name: "Field Journal", href: "/journal" },
  { name: "Booking Policy", href: "/booking-policy" },
  { name: "Payment Methods", href: "/payment-procedure" },
  { name: "Legal Documents", href: "/legal-documents" },
  { name: "Terms", href: "/terms-and-conditions" },
  { name: "Privacy", href: "/privacy-policy" },
  { name: "Contact", href: "/contact" },
];

function FooterHorizonSilhouette() {
  return (
    <div
      aria-hidden="true"
      className="relative w-full bg-[#faf8f4] overflow-hidden leading-none select-none pointer-events-none"
    >
      <svg
        viewBox="0 0 1440 260"
        preserveAspectRatio="xMidYMax slice"
        className="w-full h-[120px] sm:h-[185px] lg:h-[235px] block"
        fill="none"
      >
        {/* Concentric Alpine Sunrise Halo */}
        <circle cx="720" cy="248" r="320" fill="#d9e3de" />
        <circle cx="720" cy="248" r="252" fill="#e5ece8" />
        <circle cx="720" cy="248" r="186" fill="#eff4f1" />
        <circle cx="720" cy="248" r="122" fill="#fdf4ec" />

        {/* Subtle Distant Himalayan Ridge */}
        <path
          d="M0 232 L95 162 L175 198 L265 148 L340 192 L430 165 L520 205 L930 205 L1035 145 L1125 188 L1220 132 L1310 184 L1390 152 L1440 185 L1440 260 L0 260 Z"
          fill="#c7d5ce"
          opacity="0.65"
        />

        {/* Soaring Birds */}
        <g fill="#091e15">
          <path d="M622 108c4-5 9-6 14-3-4 0-8 2-11 6-3-3-7-5-11-5 4-2 7-1 8 2Z" />
          <path d="M652 96c3-4 8-5 12-2-3 0-7 2-9 5-3-2-6-4-10-4 3-2 6-1 7 1Z" />
          <path d="M674 114c3-4 7-4 11-2-3 0-6 1-8 4-2-2-5-3-9-3 3-1 5-1 6 1Z" />
          <path d="M1110 72c4-5 9-6 14-3-4 0-8 2-11 6-3-3-7-5-11-5 4-2 7-1 8 2Z" />
          <path d="M1142 62c3-4 7-4 11-2-3 0-6 1-8 4-2-2-5-3-9-3 3-1 5-1 6 1Z" />
          <path d="M1166 78c3-3 6-4 10-2-3 0-5 1-7 4-2-2-5-3-8-3 2-1 4-1 5 1Z" />
        </g>

        {/* Main Dark-Pine Skyline Silhouette */}
        <g fill="#091e15">
          {/* Far-left conifer ridge & shrine */}
          <path d="M0 260 V222 L24 202 L48 222 L70 194 L94 222 L116 204 L140 226 L165 215 V260 Z" />

          {/* Left Pagoda Temple */}
          <path d="M188 232 H256 V222 H188 Z" />
          <path d="M196 222 V198 H248 V222 Z" />
          <path d="M184 198 L222 178 L260 198 Z" />
          <path d="M202 180 V162 H242 V180 Z" />
          <path d="M192 162 L222 142 L252 162 Z" />
          <path d="M208 144 V130 H236 V144 Z" />
          <path d="M200 130 L222 108 L244 130 Z" />
          <rect x="220" y="96" width="4" height="14" />

          {/* Chorten / Heritage Gate */}
          <rect x="278" y="192" width="38" height="40" />
          <path d="M272 192 L297 168 L322 192 Z" />
          <rect x="294" y="156" width="6" height="14" />

          {/* Mid-Left Stepped Shrine */}
          <rect x="342" y="206" width="68" height="26" />
          <rect x="354" y="186" width="44" height="20" />
          <path d="M348 186 L376 156 L404 186 Z" />
          <path d="M364 158 L376 136 L388 158 Z" />

          {/* Valley & Small Roofs */}
          <path d="M420 232 V196 L446 180 L472 196 V232 Z" />
          <rect x="486" y="202" width="46" height="30" />
          <path d="M478 202 L509 182 L540 202 Z" />

          {/* Center Boudhanath Stupa */}
          <rect x="598" y="216" width="244" height="18" />
          <rect x="618" y="202" width="204" height="16" />
          <path d="M645 202 C645 158 678 134 720 134 C762 134 795 158 795 202 Z" />
          <rect x="704" y="118" width="32" height="18" />
          <polygon points="708,118 732,118 720,84" />
          <rect x="718" y="74" width="4" height="12" />

          {/* Prayer Flags from Stupa */}
          <path
            d="M720 92 Q635 130 554 152"
            stroke="#091e15"
            strokeWidth="1.6"
            fill="none"
          />
          <path
            d="M720 92 Q805 130 886 152"
            stroke="#091e15"
            strokeWidth="1.6"
            fill="none"
          />
          <path
            d="M720 100 Q638 142 554 166"
            stroke="#091e15"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            fill="none"
          />
          <path
            d="M720 100 Q802 142 886 166"
            stroke="#091e15"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            fill="none"
          />
          <rect x="550" y="148" width="4" height="86" />
          <rect x="886" y="148" width="4" height="86" />

          {/* Right Courtyard Palace & Monasteries */}
          <rect x="910" y="182" width="150" height="52" />
          <path d="M902 182 L942 156 L982 182 Z" />
          <path d="M976 182 L1022 152 L1068 182 Z" />
          <path d="M946 164 L985 132 L1024 164 Z" />
          <rect x="983" y="120" width="4" height="14" />

          <rect x="1074" y="194" width="84" height="40" />
          <path d="M1066 194 L1116 166 L1166 194 Z" />

          {/* Far-Right 5-Tier Nyatapola Pagoda */}
          <rect x="1220" y="218" width="112" height="16" />
          <rect x="1234" y="204" width="84" height="14" />
          <rect x="1246" y="190" width="60" height="14" />
          <rect x="1252" y="168" width="48" height="22" />
          <path d="M1228 168 L1276 144 L1324 168 Z" />
          <rect x="1256" y="132" width="40" height="14" />
          <path d="M1236 132 L1276 110 L1316 132 Z" />
          <rect x="1260" y="98" width="32" height="14" />
          <path d="M1244 98 L1276 78 L1308 98 Z" />
          <rect x="1264" y="68" width="24" height="12" />
          <path d="M1252 68 L1276 50 L1300 68 Z" />
          <path d="M1260 50 L1276 30 L1292 50 Z" />
          <rect x="1274" y="18" width="4" height="14" />

          {/* Far-right trees & mountain tail */}
          <path d="M1344 234 L1366 200 L1388 234 L1412 196 L1440 230 V260 H1344 Z" />

          {/* Trekkers & Yaks Foreground Silhouettes with Warm Paper Highlights */}
          <g transform="translate(804, 198)">
            <ellipse cx="18" cy="14" rx="13" ry="8" fill="#091e15" stroke="#faf8f4" strokeWidth="1.2" />
            <path d="M8 10 Q14 2 22 6 L28 9 L31 14" stroke="#faf8f4" strokeWidth="1.1" fill="none" />
            <line x1="10" y1="20" x2="10" y2="27" stroke="#faf8f4" strokeWidth="1.4" />
            <line x1="25" y1="20" x2="25" y2="27" stroke="#faf8f4" strokeWidth="1.4" />
          </g>
          <g transform="translate(842, 204)">
            <ellipse cx="14" cy="11" rx="10" ry="6.5" fill="#091e15" stroke="#faf8f4" strokeWidth="1.1" />
            <line x1="8" y1="16" x2="8" y2="22" stroke="#faf8f4" strokeWidth="1.2" />
            <line x1="20" y1="16" x2="20" y2="22" stroke="#faf8f4" strokeWidth="1.2" />
          </g>

          {/* Seamless Footer Base */}
          <rect x="0" y="232" width="1440" height="28" />
        </g>
      </svg>
    </div>
  );
}

export default function Footer({ settings }: { settings?: SiteSettingDTO }) {
  const pathname = usePathname();
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterState, setNewsletterState] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [newsletterMsg, setNewsletterMsg] = useState<string>("");
  const [website, setWebsite] = useState("");

  const rawEmail = settings?.contactEmail?.trim();
  const contactEmail =
    rawEmail &&
    rawEmail !== "info@nepalfrontiertrek.com" &&
    !rawEmail.toLowerCase().includes("brothersholidays")
      ? rawEmail
      : "info@nepalfrontiertreks.com";
  const contactPhone = settings?.contactPhone || "+977-1-4700000";
  const rawWhatsapp = settings?.whatsappNumber?.trim();
  const whatsappNumber =
    rawWhatsapp && rawWhatsapp.replace(/[^\d]/g, "") !== "9779800000000"
      ? rawWhatsapp
      : "+977 984-9762294";
  const whatsappDigits = whatsappNumber.replace(/[^\d]/g, "");
  const whatsappUrl = whatsappDigits ? `https://wa.me/${whatsappDigits}` : "";
  const officeAddress =
    settings?.officeAddress || "Thamel, Kathmandu 44600, Nepal";
  const officeHours = settings?.officeHours || "Sun–Fri · 9 AM – 6 PM NPT";
  const footerDescription =
    settings?.footerDescription ||
    "Kathmandu-based trekking and mountaineering outfitter leading small groups across Nepal, Tibet, and Bhutan with local Himalayan leadership.";
  const registrationNo =
    settings?.registrationNo || "Govt. Regd. 58177/068/069 · TAAN · NMA · NTB";

  const facebookUrl = settings?.facebookUrl?.trim() || "https://facebook.com";
  const instagramUrl = settings?.instagramUrl?.trim() || "https://instagram.com";
  const youtubeUrl = settings?.youtubeUrl?.trim() || "https://youtube.com";

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim().includes("@")) {
      setNewsletterState("error");
      setNewsletterMsg("Please enter a valid email address.");
      return;
    }
    setNewsletterState("loading");
    setNewsletterMsg("");
    try {
      const res = await authFetch("/api/newsletter", {
        method: "POST",
        body: JSON.stringify({
          email: newsletterEmail.trim(),
          source: "footer",
          website,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        alreadySubscribed?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setNewsletterState("error");
        setNewsletterMsg(data.error || "Unable to subscribe right now.");
      } else {
        setNewsletterState("success");
        setNewsletterMsg(
          data.alreadySubscribed
            ? "You are already subscribed to trail updates."
            : "Subscribed to seasonal trail updates."
        );
        setNewsletterEmail("");
      }
    } catch {
      setNewsletterState("error");
      setNewsletterMsg("Network error. Please try again.");
    }
  };

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="w-full text-white text-sm">
      {/* Vector Himalayan & Kathmandu Heritage Horizon */}
      <FooterHorizonSilhouette />

      {/* Calm Dark-Pine Footer Body */}
      <div className="relative z-10 -mt-px bg-[#091e15] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20 sm:pb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-x-10 gap-y-10">
            {/* Col 1 (4 cols): Brand & Kathmandu Contact */}
            <div className="lg:col-span-4 space-y-5">
              <Link
                href="/"
                className="inline-block"
                aria-label="Nepal Frontier Trek Home"
              >
                <Image
                  src="/images/nepal-frontier-trek-logo-light.png"
                  alt="Nepal Frontier Trek"
                  width={180}
                  height={52}
                  className="h-10 w-auto object-contain"
                />
              </Link>

              <p className="text-white/75 text-[13px] leading-relaxed max-w-sm">
                {footerDescription}
              </p>

              <div className="space-y-2.5 text-[13px] text-white/80">
                <p className="flex items-center gap-2.5">
                  <MapPin
                    className="w-4 h-4 text-[#f7841e] shrink-0"
                    strokeWidth={1.7}
                  />
                  <span>{officeAddress}</span>
                </p>

                <p className="tabular-nums">
                  <a
                    href={`tel:${contactPhone.replace(/[^+\d]/g, "")}`}
                    className="inline-flex items-center gap-2.5 hover:text-[#f7841e] transition-colors"
                  >
                    <Phone
                      className="w-4 h-4 text-white/70 shrink-0"
                      strokeWidth={1.7}
                    />
                    <span>{contactPhone}</span>
                  </a>
                </p>

                <p>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="inline-flex items-center gap-2.5 hover:text-[#f7841e] transition-colors"
                  >
                    <Mail
                      className="w-4 h-4 text-white/70 shrink-0"
                      strokeWidth={1.7}
                    />
                    <span>{contactEmail}</span>
                  </a>
                </p>

                <p className="flex items-center gap-2.5 text-xs text-white/60">
                  <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                  <span>{officeHours}</span>
                </p>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-9 h-9 rounded-[10px] bg-[#1877F2] text-white flex items-center justify-center hover:-translate-y-0.5 hover:brightness-110 transition-transform"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M13.6 21v-8.1h2.72l.41-3.16H13.6V7.72c0-.91.25-1.54 1.57-1.54h1.68V3.36A22.5 22.5 0 0 0 14.4 3c-2.42 0-4.08 1.48-4.08 4.2v2.34H7.58v3.16h2.74V21h3.28Z" />
                  </svg>
                </a>

                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 107%, #f9ce34 0%, #f9ce34 5%, #ee2a7b 45%, #6228d7 90%)",
                  }}
                  className="w-9 h-9 rounded-[10px] text-white flex items-center justify-center hover:-translate-y-0.5 hover:brightness-110 transition-transform"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle
                      cx="17.3"
                      cy="6.7"
                      r="1.1"
                      fill="currentColor"
                      stroke="none"
                    />
                  </svg>
                </a>

                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                    className="w-9 h-9 rounded-[10px] bg-[#25D366] text-white flex items-center justify-center hover:-translate-y-0.5 hover:brightness-110 transition-transform"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-5 h-5 fill-current"
                      aria-hidden="true"
                    >
                      <path d="M12.04 2a9.9 9.9 0 0 0-8.57 14.87L2 22l5.3-1.39A9.93 9.93 0 1 0 12.04 2Zm0 18.08a8.18 8.18 0 0 1-4.17-1.14l-.3-.18-3.14.82.84-3.06-.2-.31a8.18 8.18 0 1 1 6.97 3.87Zm4.49-6.13c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12-.17.25-.63.8-.78.97-.14.17-.29.19-.54.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.71-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.17 0-.43.06-.66.31-.23.25-.86.84-.86 2.05s.88 2.38 1.01 2.54c.12.17 1.74 2.66 4.22 3.73.59.25 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.46-.6 1.67-1.17.2-.58.2-1.07.14-1.17-.06-.1-.22-.16-.47-.29Z" />
                    </svg>
                  </a>
                )}

                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-9 h-9 rounded-[10px] bg-[#FF0000] text-white flex items-center justify-center hover:-translate-y-0.5 hover:brightness-110 transition-transform"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46A2.75 2.75 0 0 0 2.42 7.19C1.96 8.91 1.96 12 1.96 12s0 3.09.46 4.81a2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95c.46-1.72.46-4.81.46-4.81s0-3.09-.46-4.81ZM10 15.1V8.9L15.45 12 10 15.1Z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Col 2 (2 cols): TREKS */}
            <div className="lg:col-span-2 space-y-3.5">
              <h4 className="text-[11px] font-semibold tracking-[0.14em] uppercase text-white/50">
                Treks
              </h4>
              <ul className="space-y-2 text-[13px] text-white/80">
                {TREK_LINKS.map((trek) => (
                  <li key={trek.href}>
                    <Link
                      href={trek.href}
                      className="hover:text-[#f7841e] transition-colors"
                    >
                      {trek.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3 (3 cols): COMPANY & GUIDES */}
            <div className="lg:col-span-3 space-y-3.5">
              <h4 className="text-[11px] font-semibold tracking-[0.14em] uppercase text-white/50">
                Company &amp; guides
              </h4>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-[13px] text-white/80">
                {COMPANY_GUIDE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="hover:text-[#f7841e] transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 4 (3 cols): SEASON DISPATCHES */}
            <div className="lg:col-span-3 space-y-3.5">
              <h4 className="text-[11px] font-semibold tracking-[0.14em] uppercase text-white/50">
                Season dispatches
              </h4>
              <p className="text-[13px] text-white/70 leading-relaxed">
                Spring &amp; Autumn trail conditions and open Kathmandu group
                dates.
              </p>

              <form onSubmit={handleSubscribe} className="space-y-2.5">
                <HoneypotField value={website} onChange={setWebsite} />
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="you@example.com"
                  aria-label="Email address for newsletter"
                  className="w-full rounded-[8px] border border-white/15 bg-white/5 px-3.5 py-2 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#f7841e]"
                />
                <button
                  type="submit"
                  disabled={newsletterState === "loading"}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-[8px] bg-[#f7841e] hover:bg-[#de7110] disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white transition-colors cursor-pointer"
                >
                  <span>
                    {newsletterState === "loading" ? "Saving..." : "Subscribe"}
                  </span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.85} />
                </button>
              </form>

              {newsletterMsg && (
                <p
                  className={`text-xs ${
                    newsletterState === "error"
                      ? "text-[#ffb4ab]"
                      : "text-[#f7841e]"
                  }`}
                >
                  {newsletterMsg}
                </p>
              )}
            </div>
          </div>

          {/* Official Partnerships & Accreditations */}
          <AssociatedPartners variant="dark" />

          {/* Minimal Bottom Bar */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
            <p className="text-center sm:text-left">
              © 2026 {settings?.siteName || "Nepal Frontier Trek"} ·{" "}
              {registrationNo}
            </p>

            <div className="flex items-center gap-4">
              <span>Visa · Mastercard · Bank Wire</span>
              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Back to top"
                className="inline-flex items-center gap-1 text-white/75 hover:text-[#f7841e] transition-colors cursor-pointer"
              >
                <span>Top</span>
                <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
