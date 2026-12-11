"use client";

import { usePathname } from "next/navigation";
import { trackWhatsAppClick } from "@/lib/analytics";

interface FloatingWhatsAppProps {
  whatsappNumber?: string | null;
}

export default function FloatingWhatsApp({
  whatsappNumber,
}: FloatingWhatsAppProps) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const isTripDetail = Boolean(
    pathname &&
      pathname.startsWith("/destinations/") &&
      pathname.length > "/destinations/".length
  );

  const rawDigits = (whatsappNumber || "").replace(/[^\d]/g, "");
  const cleanDigits =
    rawDigits && rawDigits !== "9779800000000" ? rawDigits : "9779849762294";

  const whatsappUrl = `https://wa.me/${cleanDigits}?text=${encodeURIComponent(
    "Hi Nepal Frontier Treks, I would like to inquire about a trek."
  )}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackWhatsAppClick("floating_widget")}
      aria-label="Chat with Nepal Frontier Treks on WhatsApp"
      title="Chat on WhatsApp"
      className={`fixed right-4 sm:right-6 z-40 inline-flex items-center justify-center h-[52px] w-[52px] sm:h-14 sm:w-14 rounded-full bg-[#25D366] hover:bg-[#1ebe57] text-white shadow-[0_10px_25px_rgba(37,211,102,0.38)] hover:shadow-[0_12px_30px_rgba(37,211,102,0.5)] transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 ${
        isTripDetail ? "bottom-20 lg:bottom-6" : "bottom-6"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-6 w-6 sm:h-7 sm:w-7 shrink-0"
        aria-hidden="true"
      >
        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .16 5.33.16 11.9c0 2.1.55 4.15 1.59 5.96L0 24l6.31-1.65a11.84 11.84 0 0 0 5.74 1.46h.01c6.57 0 11.9-5.33 11.9-11.9 0-3.18-1.24-6.17-3.44-8.43Zm-8.46 18.32h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.85 9.85 0 0 1-1.51-5.27c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.9 6.99c0 5.45-4.44 9.9-9.9 9.9Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
      </svg>
    </a>
  );
}
