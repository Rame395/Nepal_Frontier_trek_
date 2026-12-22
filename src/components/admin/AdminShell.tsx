"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  CalendarClock,
  FileCheck2,
  FileText,
  Globe2,
  HelpCircle,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  MessageSquareQuote,
  Mountain,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { authFetch } from "@/lib/auth/client";

export interface AdminIdentityDTO {
  id?: string;
  name: string;
  email: string;
  role: string;
}

export default function AdminShell({
  admin,
  permissions,
  title,
  subtitle,
  actions,
  children,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const canReadTrips = permissions.includes("trips:read");
  const canWriteTrips = permissions.includes("trips:write");
  const canWriteJournal = permissions.includes("journal:write");
  const canWriteSeo = permissions.includes("seo:write");
  const canReadBookings = permissions.includes("bookings:read");
  const canReadCrm = permissions.includes("crm:read");

  const navItems = [
    {
      href: "/admin",
      label: "Overview",
      icon: LayoutDashboard,
      visible: true,
      exact: true,
    },
    {
      href: "/admin/bookings",
      label: "Bookings Desk",
      icon: CalendarClock,
      visible: canReadBookings,
      exact: false,
    },
    {
      href: "/admin/inquiries",
      label: "Inquiries & CRM",
      icon: MessageSquare,
      visible: canReadCrm,
      exact: false,
    },
    {
      href: "/admin/taxonomy",
      label: "Countries & Regions",
      icon: Globe2,
      visible: canReadTrips,
      exact: false,
    },
    {
      href: "/admin/categories",
      label: "Categories",
      icon: Layers,
      visible: canReadTrips,
      exact: false,
    },
    {
      href: "/admin/trips",
      label: "Trips & Packages",
      icon: Mountain,
      visible: canReadTrips,
      exact: false,
    },
    {
      href: "/admin/bot",
      label: "KUSHAL'S BOT",
      icon: Sparkles,
      visible: canWriteTrips || canWriteJournal,
      exact: false,
    },
    {
      href: "/admin/guides",
      label: "Travel Guides",
      icon: BookOpen,
      visible: canReadTrips,
      exact: false,
    },
    {
      href: "/admin/blog",
      label: "Blog / Journal",
      icon: FileText,
      visible: canReadTrips,
      exact: false,
    },
    {
      href: "/admin/reviews",
      label: "Reviews",
      icon: MessageSquareQuote,
      visible: canReadTrips,
      exact: false,
    },
    {
      href: "/admin/team",
      label: "Team Members",
      icon: Users,
      visible: canReadTrips,
      exact: false,
    },
    {
      href: "/admin/legal-documents",
      label: "Legal Documents",
      icon: FileCheck2,
      visible: canReadTrips,
      exact: false,
    },
    {
      href: "/admin/company",
      label: "Company & Social",
      icon: Building2,
      visible: canWriteSeo,
      exact: false,
    },
    {
      href: "/admin/seo",
      label: "SEO & Settings",
      icon: Search,
      visible: canWriteSeo,
      exact: false,
    },
    {
      href: "/admin/security",
      label: "Security & Audit",
      icon: ShieldCheck,
      visible: true,
      exact: false,
    },
    {
      href: "/admin/guide",
      label: "Quick Guide",
      icon: HelpCircle,
      visible: true,
      exact: false,
    },
  ].filter((item) => item.visible);

  async function handleLogout() {
    setSigningOut(true);
    try {
      await authFetch("/api/admin/auth/logout", { method: "POST" });
    } finally {
      router.push("/");
      router.refresh();
    }
  }

  const sidebarContent = (
    <div className="flex min-h-full flex-col justify-between gap-4">
      <div className="space-y-4">
        <Link
          href="/admin"
          onClick={() => setMobileNavOpen(false)}
          className="block rounded-[6px] border border-white/10 bg-[#113224]/70 px-3 py-2.5 space-y-1 hover:border-[#f7841e]/50 transition-colors"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/nepal-frontier-trek-logo-light.png"
            alt="Nepal Frontier Trek"
            className="h-7 w-auto max-w-[165px] object-contain"
          />
          <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[#f7841e]">
            Admin Command Portal
          </p>
        </Link>

        <nav className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className={`flex items-center gap-2.5 rounded-[6px] px-3 py-2 text-[13.5px] font-medium transition-all ${
                  isActive
                    ? "bg-[#f7841e] text-white font-semibold shadow-sm"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? "text-white" : "text-[#f7841e]/85"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-3">
        <div className="rounded-[6px] border border-white/10 bg-white/[0.06] px-3 py-2 space-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-heading text-sm font-semibold tracking-wide text-white truncate">
              {admin.name}
            </span>
            <span className="shrink-0 rounded-[4px] border border-[#f7841e]/40 bg-[#f7841e]/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#ffb370]">
              {admin.role}
            </span>
          </div>
          <p className="text-[11px] text-white/65 truncate">{admin.email}</p>
        </div>

        <Link
          href="/"
          className="flex w-full items-center justify-between rounded-[6px] border border-white/15 px-3 py-2 text-[13px] font-medium text-white/85 hover:bg-white/10 hover:text-white transition-colors"
        >
          <span>View Live Site</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[#f7841e]" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          disabled={signingOut}
          className="flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#113224] hover:bg-[#1d4d38] border border-white/15 px-3 py-2 text-[13px] font-semibold text-white disabled:opacity-60 cursor-pointer transition-colors shadow-sm"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>{signingOut ? "Signing Out..." : "Sign Out"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f6f2] font-sans text-[#102019] flex flex-col lg:flex-row">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-white/10 bg-[#102019] p-3.5 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Header */}
      <div className="flex items-center justify-between border-b border-white/10 bg-[#102019] px-4 py-3 text-white lg:hidden sticky top-0 z-40">
        <div className="flex items-center gap-3 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/nepal-frontier-trek-logo-light.png"
            alt="Nepal Frontier Trek"
            className="h-7 w-auto object-contain shrink-0"
          />
          <span className="font-heading font-bold text-base text-white truncate">
            {title}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((v) => !v)}
          aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white cursor-pointer"
        >
          {mobileNavOpen ? (
            <X className="h-4 w-4 text-[#f7841e]" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="border-b border-white/15 bg-[#102019] p-4 text-white lg:hidden">
          {sidebarContent}
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="border-b border-[#e2dfd7] bg-white px-5 sm:px-8 py-6">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#f7841e]">
                Operations &amp; Catalog Control
              </p>
              <h1 className="mt-1 font-heading font-bold text-2xl sm:text-3xl text-[#102019] tracking-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-sm text-[#4e5e56]">{subtitle}</p>
              )}
            </div>
            {actions && (
              <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
            )}
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8">
          <div className="max-w-7xl mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
