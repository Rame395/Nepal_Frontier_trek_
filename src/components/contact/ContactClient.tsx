"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Clock,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import type { SiteSettingDTO } from "@/lib/types";
import {
  getStoredUtmParams,
  trackGenerateLead,
  trackWhatsAppClick,
} from "@/lib/analytics";
import { authFetch } from "@/lib/auth/client";
import { HoneypotField } from "@/components/auth/HoneypotField";

const DIAL_CODES = [
  { code: "+977", label: "+977 (NP)" },
  { code: "+1", label: "+1 (US)" },
  { code: "+44", label: "+44 (UK)" },
  { code: "+61", label: "+61 (AU)" },
  { code: "+91", label: "+91 (IN)" },
  { code: "+49", label: "+49 (DE)" },
  { code: "+33", label: "+33 (FR)" },
  { code: "+81", label: "+81 (JP)" },
  { code: "+65", label: "+65 (SG)" },
  { code: "+86", label: "+86 (CN)" },
] as const;

const TREK_INTERESTS = [
  "Everest & Khumbu",
  "Annapurna Circuit",
  "Langtang Valley",
  "Manaslu Sanctuary",
  "Upper Mustang",
  "Peak Climbing & Expeditions",
  "Custom Private Trip",
] as const;

function formatNepalTime(): string {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const nepalDate = new Date(utc + 3600000 * 5.75);
  let hours = nepalDate.getHours();
  const minutes = String(nepalDate.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, "0")}:${minutes} ${ampm}`;
}

export function ContactClient({ settings }: { settings: SiteSettingDTO }) {
  const [currentTime, setCurrentTime] = useState("");
  const [dialCode, setDialCode] = useState("+977");
  const [selectedInterest, setSelectedInterest] = useState<string>(
    TREK_INTERESTS[0]
  );

  const [formState, setFormState] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    country: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successSubmitted, setSuccessSubmitted] = useState(false);
  const [reference, setReference] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [website, setWebsite] = useState("");

  const rawWhatsappDigits = settings.whatsappNumber.replace(/[^\d]/g, "");
  const cleanWhatsapp =
    rawWhatsappDigits && rawWhatsappDigits !== "9779800000000"
      ? rawWhatsappDigits
      : "9779849762294";
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}`;
  const cleanPhoneHref = settings.contactPhone.replace(/[^+\d]/g, "");
  const displayEmail =
    settings.contactEmail &&
    settings.contactEmail !== "info@nepalfrontiertrek.com" &&
    !/brothersholidays/i.test(settings.contactEmail)
      ? settings.contactEmail
      : "info@nepalfrontiertreks.com";

  // Live Nepal Time (UTC+5:45), refreshed every 30s
  useEffect(() => {
    const update = () => setCurrentTime(formatNepalTime());
    update();
    const interval = setInterval(update, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");

    const rawPhone = formState.phone.trim();
    const combinedPhone = rawPhone.startsWith("+")
      ? rawPhone
      : `${dialCode} ${rawPhone}`.trim();
    const trimmedCity = formState.city.trim();
    const trimmedMessage = formState.message.trim();
    const formattedMessage = trimmedCity
      ? `[City: ${trimmedCity}]\n${trimmedMessage}`
      : trimmedMessage;

    try {
      const utm = getStoredUtmParams();
      const res = await authFetch("/api/inquiries", {
        method: "POST",
        body: JSON.stringify({
          type: "GENERAL",
          fullName: formState.fullName.trim(),
          email: formState.email.trim(),
          phone: combinedPhone,
          whatsapp: combinedPhone,
          country: formState.country.trim() || undefined,
          interest: selectedInterest,
          message: formattedMessage,
          sourcePage: "/contact",
          website,
          ...utm,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        reference?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setErrorMsg(json.error || "Unable to transmit inquiry right now.");
        return;
      }

      trackGenerateLead({
        leadType: "contact_form",
        interest: selectedInterest,
        sourcePage: "/contact",
      });
      setReference(json.reference || "");
      setSuccessSubmitted(true);
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSuccessSubmitted(false);
    setReference("");
    setErrorMsg("");
    setDialCode("+977");
    setSelectedInterest(TREK_INTERESTS[0]);
    setFormState({
      fullName: "",
      email: "",
      phone: "",
      city: "",
      country: "",
      message: "",
    });
  };

  return (
    <div className="min-h-screen w-full bg-[#fcfbf9] text-[#102019]">
      {/* 1. FIXED / STICKY PHOTOGRAPHIC HERO */}
      <section className="sticky top-0 z-0 w-full min-h-[320px] sm:min-h-[360px] lg:min-h-[390px] bg-[#091e15] flex flex-col items-center justify-center overflow-hidden pt-24 pb-10 px-4 sm:px-6 text-center">
        <Image
          src="/images/himalaya-suspension-bridge-trekkers.jpg"
          alt="Trekkers crossing a Himalayan suspension bridge in Nepal"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#091e15]/70 via-[#091e15]/60 to-[#091e15]/85"
        />

        <div className="relative z-10 max-w-3xl mx-auto space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#f7841e]">
            Kathmandu Liaison Desk · Nepal
          </p>

          <h1 className="font-heading text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.05]">
            Contact Us
          </h1>

          <p className="text-sm sm:text-base text-white/85 max-w-xl mx-auto leading-relaxed">
            Tell us when and where you&apos;d like to trek — our Kathmandu
            planners confirm availability and route notes within 24 hours.
          </p>

          <div className="pt-1">
            <span className="inline-flex items-center gap-2 rounded-[6px] border border-white/20 bg-white/10 backdrop-blur-md px-3 py-1 text-xs font-medium text-white/90 tabular-nums">
              <span className="h-2 w-2 rounded-full bg-[#f7841e] animate-pulse" />
              <span>Kathmandu · {currentTime || "09:42 AM"} NPT</span>
            </span>
          </div>
        </div>
      </section>

      {/* 2. CURTAIN-REVEAL CONTACT SECTION SLIDING OVER HERO */}
      <div className="relative z-20 bg-[#fcfbf9] shadow-[0_-8px_30px_rgba(9,30,21,0.18)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: Kathmandu Office & Map Card */}
            <aside className="lg:col-span-5 rounded-[14px] border border-[#e7e3dc] bg-white overflow-hidden shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
              <div className="px-6 py-4 border-b border-[#efece6] flex items-center justify-between gap-3">
                <h2 className="font-heading text-xl font-bold uppercase tracking-wide text-[#102019]">
                  Our Kathmandu Desk
                </h2>
                <a
                  href="https://maps.google.com/?q=Thamel,Kathmandu,Nepal"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#f7841e] hover:text-[#de7110] transition-colors"
                >
                  <span>Open in Maps</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>

              <iframe
                title="Nepal Frontier Trek Kathmandu Office Map"
                src="https://www.google.com/maps?q=Thamel,+Kathmandu,+Nepal&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[230px] sm:h-[250px] w-full border-0 bg-[#f4f0e8]"
              />

              <div className="divide-y divide-[#efece6] px-6 py-2">
                {/* Address */}
                <div className="py-3.5 flex items-start gap-3.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[8px] bg-[#fdf4ec] text-[#f7841e]">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6b665f]">
                      Office Address
                    </p>
                    <p className="text-sm font-semibold text-[#102019] mt-0.5 leading-snug">
                      {settings.officeAddress}
                    </p>
                  </div>
                </div>

                {/* Phone & WhatsApp */}
                <div className="py-3.5 flex items-start gap-3.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[8px] bg-[#fdf4ec] text-[#f7841e]">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6b665f]">
                      Phone &amp; WhatsApp
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={`tel:${cleanPhoneHref}`}
                        className="text-sm font-semibold text-[#102019] hover:text-[#f7841e] tabular-nums transition-colors"
                      >
                        {settings.contactPhone}
                      </a>
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackWhatsAppClick("contact_card")}
                        className="inline-flex items-center gap-1 rounded-[6px] bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 transition-colors"
                      >
                        <MessageCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>WhatsApp Chat</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Official Email */}
                <div className="py-3.5 flex items-start gap-3.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[8px] bg-[#fdf4ec] text-[#f7841e]">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6b665f]">
                      Official Email
                    </p>
                    <a
                      href={`mailto:${displayEmail}`}
                      className="block text-sm font-semibold text-[#102019] hover:text-[#f7841e] mt-0.5 break-all transition-colors"
                    >
                      {displayEmail}
                    </a>
                  </div>
                </div>

                {/* Office Hours */}
                <div className="py-3.5 flex items-start gap-3.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[8px] bg-[#fdf4ec] text-[#f7841e]">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6b665f]">
                      Office Hours
                    </p>
                    <p className="text-sm font-semibold text-[#102019] mt-0.5">
                      Sun – Fri · 9:00 AM – 6:00 PM NPT
                    </p>
                  </div>
                </div>
              </div>
            </aside>

            {/* RIGHT COLUMN: Get in Touch Form Card */}
            <div
              id="inquiry-form"
              className="lg:col-span-7 rounded-[14px] border border-[#e7e3dc] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(28,25,23,0.04)]"
            >
              <div className="border-b border-[#efece6] pb-4 mb-6 space-y-1">
                <h2 className="font-heading text-2xl sm:text-[26px] font-bold uppercase tracking-wide text-[#102019]">
                  Send an Enquiry
                </h2>
                <p className="text-sm text-[#57534e]">
                  Direct to our Thamel route planners — zero middlemen or
                  booking brokers.
                </p>
              </div>

              {!successSubmitted ? (
                <form
                  onSubmit={handleSubmit}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5"
                >
                  <HoneypotField value={website} onChange={setWebsite} />
                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-full-name"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#57534e]"
                    >
                      Full Name <span className="text-[#f7841e]">*</span>
                    </label>
                    <input
                      id="contact-full-name"
                      type="text"
                      required
                      placeholder="Your full name"
                      value={formState.fullName}
                      onChange={(e) =>
                        setFormState({ ...formState, fullName: e.target.value })
                      }
                      className="w-full h-12 px-4 rounded-[8px] bg-[#faf8f4] border border-[#e3ddd3] text-sm text-[#102019] placeholder:text-[#6b665f] focus:bg-white focus:border-[#f7841e] focus:ring-2 focus:ring-[#f7841e]/20 outline-none transition"
                    />
                  </div>

                  {/* Email Address */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#57534e]"
                    >
                      Email Address <span className="text-[#f7841e]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={formState.email}
                      onChange={(e) =>
                        setFormState({ ...formState, email: e.target.value })
                      }
                      className="w-full h-12 px-4 rounded-[8px] bg-[#faf8f4] border border-[#e3ddd3] text-sm text-[#102019] placeholder:text-[#6b665f] focus:bg-white focus:border-[#f7841e] focus:ring-2 focus:ring-[#f7841e]/20 outline-none transition"
                    />
                  </div>

                  {/* Phone / WhatsApp with Dial Code */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#57534e]"
                    >
                      Phone / WhatsApp <span className="text-[#f7841e]">*</span>
                    </label>
                    <div className="flex items-center h-12 rounded-[8px] bg-[#faf8f4] border border-[#e3ddd3] focus-within:bg-white focus-within:border-[#f7841e] focus-within:ring-2 focus-within:ring-[#f7841e]/20 transition overflow-hidden">
                      <select
                        aria-label="Country dial code"
                        value={dialCode}
                        onChange={(e) => setDialCode(e.target.value)}
                        className="h-full bg-transparent pl-3 pr-2 text-xs font-semibold text-[#102019] outline-none cursor-pointer shrink-0"
                      >
                        {DIAL_CODES.map((d) => (
                          <option key={d.code} value={d.code}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                      <span
                        className="h-5 w-px bg-[#e3ddd3] shrink-0"
                        aria-hidden="true"
                      />
                      <input
                        id="contact-phone"
                        type="tel"
                        required
                        placeholder="980XXXXXXX"
                        value={formState.phone}
                        onChange={(e) =>
                          setFormState({ ...formState, phone: e.target.value })
                        }
                        className="w-full h-full px-3.5 bg-transparent text-sm text-[#102019] placeholder:text-[#6b665f] outline-none"
                      />
                    </div>
                  </div>

                  {/* Trekking Interest */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-interest"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#57534e]"
                    >
                      Trekking Interest
                    </label>
                    <select
                      id="contact-interest"
                      value={selectedInterest}
                      onChange={(e) => setSelectedInterest(e.target.value)}
                      className="w-full h-12 px-4 rounded-[8px] bg-[#faf8f4] border border-[#e3ddd3] text-sm text-[#102019] focus:bg-white focus:border-[#f7841e] focus:ring-2 focus:ring-[#f7841e]/20 outline-none transition cursor-pointer"
                    >
                      {TREK_INTERESTS.map((interest) => (
                        <option key={interest} value={interest}>
                          {interest}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* City */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-city"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#57534e]"
                    >
                      City
                    </label>
                    <input
                      id="contact-city"
                      type="text"
                      placeholder="Kathmandu"
                      value={formState.city}
                      onChange={(e) =>
                        setFormState({ ...formState, city: e.target.value })
                      }
                      className="w-full h-12 px-4 rounded-[8px] bg-[#faf8f4] border border-[#e3ddd3] text-sm text-[#102019] placeholder:text-[#6b665f] focus:bg-white focus:border-[#f7841e] focus:ring-2 focus:ring-[#f7841e]/20 outline-none transition"
                    />
                  </div>

                  {/* Country */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-country"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#57534e]"
                    >
                      Country
                    </label>
                    <input
                      id="contact-country"
                      type="text"
                      placeholder="Nepal"
                      value={formState.country}
                      onChange={(e) =>
                        setFormState({ ...formState, country: e.target.value })
                      }
                      className="w-full h-12 px-4 rounded-[8px] bg-[#faf8f4] border border-[#e3ddd3] text-sm text-[#102019] placeholder:text-[#6b665f] focus:bg-white focus:border-[#f7841e] focus:ring-2 focus:ring-[#f7841e]/20 outline-none transition"
                    />
                  </div>

                  {/* Message / Special Requests */}
                  <div className="sm:col-span-2 space-y-1.5">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#57534e]"
                    >
                      Message / Special Requests{" "}
                      <span className="text-[#f7841e]">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      placeholder="Share your preferred dates, group size, or any questions about permits and routes..."
                      value={formState.message}
                      onChange={(e) =>
                        setFormState({ ...formState, message: e.target.value })
                      }
                      className="w-full p-4 rounded-[8px] bg-[#faf8f4] border border-[#e3ddd3] text-sm text-[#102019] placeholder:text-[#6b665f] focus:bg-white focus:border-[#f7841e] focus:ring-2 focus:ring-[#f7841e]/20 outline-none transition resize-y"
                    />
                  </div>

                  {errorMsg && (
                    <p className="sm:col-span-2 text-xs font-medium text-red-600">
                      {errorMsg}
                    </p>
                  )}

                  {/* Submit Row */}
                  <div className="sm:col-span-2 pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-[#f7841e] hover:bg-[#de7110] text-white rounded-[8px] px-7 py-3 text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2.5 transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                    >
                      <span>
                        {isSubmitting ? "Sending Enquiry..." : "Send Enquiry"}
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>

                    <div className="inline-flex items-center gap-2 text-xs text-[#6b665f]">
                      <Lock
                        className="h-3.5 w-3.5 shrink-0 text-[#f7841e]"
                        aria-hidden="true"
                      />
                      <span>Direct to our Thamel desk · Zero booking fees</span>
                    </div>
                  </div>
                </form>
              ) : (
                <div
                  id="success-state"
                  className="rounded-[12px] bg-[#faf8f4] border border-[#e3ddd3] p-8 space-y-5"
                >
                  <div className="flex items-center gap-3 text-[#102019]">
                    <BadgeCheck
                      className="h-8 w-8 shrink-0 text-[#f7841e]"
                      aria-hidden="true"
                    />
                    <h3 className="font-heading text-2xl font-bold">
                      Enquiry Logged with Our Kathmandu Desk
                    </h3>
                  </div>

                  {reference && (
                    <span className="inline-block rounded-[6px] bg-white px-3 py-1 font-mono text-xs font-semibold text-[#f7841e] border border-[#e3ddd3]">
                      Ref · {reference}
                    </span>
                  )}

                  <p className="text-sm sm:text-base text-[#57534e] leading-relaxed">
                    Tashi Delek, <strong className="text-[#102019]">{formState.fullName}</strong>. Your
                    message regarding <em>{selectedInterest}</em> is now with
                    our route planners in Thamel. We&apos;ll reply to{" "}
                    <strong className="text-[#102019]">{formState.email}</strong> within 24 hours.
                  </p>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="bg-[#f7841e] hover:bg-[#de7110] text-white rounded-[8px] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
