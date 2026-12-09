"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import type { SiteSettingDTO } from "@/lib/types";
import { authFetch } from "@/lib/auth/client";
import { HoneypotField } from "@/components/auth/HoneypotField";

export default function HomeContactCtaSection({
  settings,
  tripNames,
}: {
  settings: SiteSettingDTO;
  tripNames: string[];
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [routeName, setRouteName] = useState(tripNames[0] || "Custom Himalayan Trek");
  const [preferredDate, setPreferredDate] = useState("");
  const [groupSize, setGroupSize] = useState("2");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [website, setWebsite] = useState("");

  const rawWhatsappDigits = (settings.whatsappNumber || "").replace(/[^\d]/g, "");
  const whatsappDigits =
    rawWhatsappDigits && rawWhatsappDigits !== "9779800000000"
      ? rawWhatsappDigits
      : "9779849762294";
  const whatsappUrl = whatsappDigits ? `https://wa.me/${whatsappDigits}` : "";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!email.trim().includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await authFetch("/api/inquiries", {
        method: "POST",
        body: JSON.stringify({
          type: "CUSTOM_TRIP",
          fullName: fullName.trim(),
          email: email.trim(),
          routeName: routeName.trim(),
          preferredDate: preferredDate.trim() || null,
          groupSize: Number(groupSize) || 2,
          message: message.trim() || null,
          sourcePage: "/",
          website,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        reference?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to send inquiry right now.");
      } else {
        setReference(data.reference || "CONFIRMED");
        setFullName("");
        setEmail("");
        setPreferredDate("");
        setMessage("");
      }
    } catch {
      setError("Network error while sending inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="plan-your-trek"
      aria-label="Plan your trek with our Kathmandu team"
      className="w-full bg-[#0f2e21] text-white py-16 lg:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left Column: Direct Kathmandu Desk Info */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-[36px] font-semibold tracking-tight leading-tight text-white">
              Plan your trek with our Kathmandu team
            </h2>
            <p className="text-[15px] text-white/80 leading-relaxed">
              Speak directly with our Thamel operations desk for custom dates,
              private Sherpa guides, Lukla flight schedules, and transparent
              itemized USD quotes.
            </p>
          </div>

          <div className="border-t border-white/15 pt-6 space-y-4 text-sm">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 text-white/90 hover:text-[#e68122] transition-colors"
              >
                <MessageCircle
                  className="w-4 h-4 text-[#e68122] mt-0.5 shrink-0"
                  strokeWidth={1.6}
                />
                <div>
                  <span className="block text-xs text-white/60">WhatsApp</span>
                  <span className="font-medium tabular-nums">
                    {settings.whatsappNumber &&
                    settings.whatsappNumber.replace(/[^\d]/g, "") !== "9779800000000"
                      ? settings.whatsappNumber
                      : "+977 984-9762294"}
                  </span>
                </div>
              </a>
            )}

            <a
              href={`tel:${settings.contactPhone.replace(/[^+\d]/g, "")}`}
              className="flex items-start gap-3 text-white/90 hover:text-[#e68122] transition-colors"
            >
              <Phone
                className="w-4 h-4 text-[#52a6cc] mt-0.5 shrink-0"
                strokeWidth={1.6}
              />
              <div>
                <span className="block text-xs text-white/60">Phone</span>
                <span className="font-medium tabular-nums">
                  {settings.contactPhone}
                </span>
              </div>
            </a>

            <a
              href={`mailto:${settings.contactEmail}`}
              className="flex items-start gap-3 text-white/90 hover:text-[#e68122] transition-colors"
            >
              <Mail
                className="w-4 h-4 text-[#52a6cc] mt-0.5 shrink-0"
                strokeWidth={1.6}
              />
              <div>
                <span className="block text-xs text-white/60">Email</span>
                <span className="font-medium">{settings.contactEmail}</span>
              </div>
            </a>

            <div className="flex items-start gap-3 text-white/90">
              <MapPin
                className="w-4 h-4 text-[#e68122] mt-0.5 shrink-0"
                strokeWidth={1.6}
              />
              <div>
                <span className="block text-xs text-white/60">
                  Thamel Head Office
                </span>
                <span className="font-medium">{settings.officeAddress}</span>
                <span className="block text-xs text-white/60 mt-0.5">
                  {settings.officeHours}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Clean White Direct Inquiry Card */}
        <div className="lg:col-span-7">
          <div className="rounded-xl bg-white text-[#0f2e21] p-6 sm:p-8 border border-[#e3ddd3]">
            {reference ? (
              <div className="py-6 space-y-4">
                <div className="w-11 h-11 rounded-lg bg-[#fbf5ee] text-[#f7841e] flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" strokeWidth={1.75} />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-heading text-2xl font-semibold text-[#0f2e21]">
                    Inquiry received
                  </h3>
                  <p className="text-sm text-[#57534e] leading-relaxed">
                    Our Kathmandu trip coordinator will reply within 24 hours
                    with your itinerary outline and pricing breakdown. Reference:{" "}
                    <span className="font-mono font-semibold text-[#0f2e21]">
                      {reference}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReference(null)}
                  className="inline-flex items-center justify-center rounded-lg border border-[#e3ddd3] px-4 py-2 text-sm font-medium text-[#0f2e21] hover:border-[#0f2e21] cursor-pointer"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <HoneypotField value={website} onChange={setWebsite} />
                <div className="space-y-1 pb-2 border-b border-[#efeae0]">
                  <h3 className="font-heading text-xl font-semibold text-[#0f2e21]">
                    Request a custom itinerary or quote
                  </h3>
                  <p className="text-xs text-[#6b665f]">
                    Direct response from our licensed Kathmandu guides — no
                    obligation.
                  </p>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-lg border border-[#ba1a1a]/30 bg-[#ffdad6]/40 px-3.5 py-2.5 text-xs font-medium text-[#93000a]"
                  >
                    {error}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#57534e] block">
                      Full name
                    </span>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-lg border border-[#e3ddd3] bg-[#f8f6f2] px-3.5 py-2.5 text-sm text-[#0f2e21] placeholder:text-[#52615a] focus:outline-none focus:border-[#0f2e21]"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#57534e] block">
                      Email address
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-lg border border-[#e3ddd3] bg-[#f8f6f2] px-3.5 py-2.5 text-sm text-[#0f2e21] placeholder:text-[#52615a] focus:outline-none focus:border-[#0f2e21]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block space-y-1.5 sm:col-span-1">
                    <span className="text-xs font-medium text-[#57534e] block">
                      Route or region
                    </span>
                    <select
                      value={routeName}
                      onChange={(e) => setRouteName(e.target.value)}
                      className="w-full rounded-lg border border-[#e3ddd3] bg-[#f8f6f2] px-3 py-2.5 text-sm text-[#0f2e21] focus:outline-none focus:border-[#0f2e21]"
                    >
                      <option value="Custom Himalayan Trek">
                        Custom Himalayan Trek
                      </option>
                      {tripNames.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#57534e] block">
                      Preferred month / date
                    </span>
                    <input
                      type="text"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      placeholder="e.g. Oct 2026"
                      className="w-full rounded-lg border border-[#e3ddd3] bg-[#f8f6f2] px-3.5 py-2.5 text-sm text-[#0f2e21] placeholder:text-[#52615a] focus:outline-none focus:border-[#0f2e21]"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#57534e] block">
                      Trekkers
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={40}
                      value={groupSize}
                      onChange={(e) => setGroupSize(e.target.value)}
                      className="w-full rounded-lg border border-[#e3ddd3] bg-[#f8f6f2] px-3.5 py-2.5 text-sm text-[#0f2e21] tabular-nums focus:outline-none focus:border-[#0f2e21]"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#57534e] block">
                    Trip notes or questions
                  </span>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your walking pace, hotel preferences, or side-trip interests"
                    className="w-full rounded-lg border border-[#e3ddd3] bg-[#f8f6f2] px-3.5 py-2.5 text-sm text-[#0f2e21] placeholder:text-[#52615a] focus:outline-none focus:border-[#0f2e21] resize-none"
                  />
                </label>

                <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs text-[#6b665f]">
                    Itemized USD permit &amp; guide quote within 24 hours
                  </span>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#f7841e] hover:bg-[#de7110] disabled:opacity-60 px-6 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer shrink-0"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending</span>
                      </>
                    ) : (
                      <>
                        <span>Send inquiry</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
