import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

const ALL_COMPANY_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Our Team", href: "/our-team" },
  { label: "Our Vision", href: "/our-vision" },
  { label: "Legal Documents", href: "/legal-documents" },
  { label: "Why Nepal Frontier Trek", href: "/why-nepal-frontier-trek" },
  { label: "Responsible Travel", href: "/responsible-travel" },
  { label: "Partner With Us", href: "/partner-with-us" },
  { label: "Terms and Conditions", href: "/terms-and-conditions" },
  { label: "Payment Procedure", href: "/payment-procedure" },
  { label: "Privacy Policy", href: "/privacy-policy" },
];

export function CompanyPagesFooterNav({
  currentPath,
  className = "",
}: {
  currentPath: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[16px] bg-[#091e15] text-white p-6 sm:p-8 space-y-4 ${className}`}
    >
      <div className="space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7841e]">
          Nepal Frontier Trek · Company
        </p>
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-white">
          Explore More About Us
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
        {ALL_COMPANY_LINKS.map((item) => {
          const isCurrent = item.href === currentPath;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent ? "page" : undefined}
              className={`flex items-center justify-between rounded-[8px] px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                isCurrent
                  ? "bg-[#f7841e] text-white"
                  : "border border-white/12 bg-white/5 text-white/85 hover:border-[#f7841e] hover:bg-white/10 hover:text-white"
              }`}
            >
              <span>{item.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-75" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
