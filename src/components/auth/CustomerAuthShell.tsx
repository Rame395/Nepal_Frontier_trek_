import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Check, ShieldCheck } from "lucide-react";

const PORTAL_BENEFITS = [
  "Track bookings, departures & permits",
  "Direct messaging with our Kathmandu crew",
  "Saved wishlist & side-by-side route compare",
];

export default function CustomerAuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="min-h-screen bg-[#f4f0e8] text-[#102019] px-4 sm:px-6 pt-28 pb-16 flex items-center justify-center">
      <div className="w-full max-w-5xl rounded-[16px] border border-[#e3ddd3] bg-white shadow-[0_24px_60px_-24px_rgba(9,30,21,0.22)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Atmospheric Mountain Brand Panel */}
        <div className="hidden lg:flex lg:col-span-5 relative bg-[#091e15] text-white flex-col justify-between p-8 overflow-hidden">
          <Image
            src="/images/trips/hero-ama-dablam.jpg"
            alt="Ama Dablam rising above the Khumbu valley"
            fill
            priority
            sizes="42vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#091e15]/75 via-[#091e15]/55 to-[#091e15]/92"
          />

          <div className="relative z-10 flex items-center justify-between gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/nepal-frontier-trek-logo-light.png"
              alt="Nepal Frontier Trek"
              className="h-9 w-auto object-contain"
            />
            <span className="rounded-[6px] bg-[#f7841e] px-2.5 py-1 text-[11px] font-semibold text-white">
              Nepal Frontier Trek
            </span>
          </div>

          <div className="relative z-10 space-y-5">
            <h2 className="font-heading text-2xl font-bold uppercase leading-tight text-white">
              Your Himalayan Expedition Portal
            </h2>

            <ul className="space-y-2.5">
              {PORTAL_BENEFITS.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-2.5 text-xs sm:text-[13px] text-white/85 leading-snug"
                >
                  <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#f7841e] text-white">
                    <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                  </span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2 border-t border-white/15">
              <Link
                href="/destinations"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/80 hover:text-[#f7841e] transition-colors"
              >
                ← Explore Treks
              </Link>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="h-[2px] w-6 bg-[#f7841e] shrink-0" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7841e]">
                {eyebrow}
              </p>
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#102019] leading-[1.06]">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-[#57534e] leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          <div>{children}</div>

          <div className="pt-4 border-t border-[#efece6] flex flex-wrap items-center justify-between gap-3 text-xs text-[#6b665f] font-medium">
            <div>{footer}</div>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#f7841e]" aria-hidden="true" />
              <span>Secure Traveler Authentication</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
