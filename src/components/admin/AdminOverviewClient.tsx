"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Globe2,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Mountain,
  Plus,
  ShieldCheck,
} from "lucide-react";
import {
  bookingStatusBadge,
  paymentStatusBadge,
} from "./AdminBookingsClient";
import {
  inquiryStatusBadge,
  priorityBadge,
} from "./AdminInquiriesClient";
import AdminShell, { type AdminIdentityDTO } from "./AdminShell";

export interface AdminOverviewStatsDTO {
  countriesActive: number;
  countriesTotal: number;
  categoriesActive: number;
  categoriesTotal: number;
  regionsActive: number;
  regionsTotal: number;
  tripsPublished: number;
  tripsTotal: number;
  bookingsPending: number;
  bookingsTotal: number;
  inquiriesNew: number;
  inquiriesTotal: number;
  subscribersActive: number;
}

export interface RecentBookingDTO {
  id: string;
  reference: string;
  tripName: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  travellers: number;
  totalAmount: number;
  currency: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

export interface RecentInquiryDTO {
  id: string;
  reference: string;
  fullName: string;
  email: string;
  phone: string | null;
  whatsapp: string | null;
  country: string | null;
  interest: string | null;
  type: string;
  status: string;
  priority: string;
  createdAt: string;
}

export default function AdminOverviewClient({
  admin,
  permissions,
  stats,
  recentBookings,
  recentInquiries,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  stats: AdminOverviewStatsDTO;
  recentBookings: RecentBookingDTO[];
  recentInquiries: RecentInquiryDTO[];
}) {
  const canReadTrips = permissions.includes("trips:read");
  const canReadBookings = permissions.includes("bookings:read");
  const canReadCrm = permissions.includes("crm:read");

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Operations Overview"
      subtitle="Manage countries, categories, regions, expedition packages, and live guest bookings."
      actions={
        <>
          {canReadTrips && (
            <Link
              href="/admin/taxonomy"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2dfd7] bg-white px-4 py-2 text-sm font-medium text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e] transition-colors"
            >
              <Globe2 className="h-4 w-4 text-[#f7841e]" />
              <span>Countries &amp; Regions</span>
            </Link>
          )}
          {canReadTrips && (
            <Link
              href="/admin/categories"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2dfd7] bg-white px-4 py-2 text-sm font-medium text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e] transition-colors"
            >
              <Layers className="h-4 w-4 text-[#f7841e]" />
              <span>Categories</span>
            </Link>
          )}
          {canReadTrips && (
            <Link
              href="/admin/trips"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f7841e] hover:bg-[#de7110] px-4 py-2 text-sm font-semibold text-white transition-colors shadow-xs"
            >
              <Mountain className="h-4 w-4" />
              <span>Manage Trips</span>
            </Link>
          )}
        </>
      }
    >
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4e5e56]">
              Countries &amp; Regions
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f7841e]/10 text-[#f7841e]">
              <Globe2 className="h-4 w-4" />
            </span>
          </div>
          <p className="font-heading font-bold text-3xl sm:text-4xl text-[#102019] tabular-nums">
            {stats.countriesActive}{" "}
            <span className="font-sans text-base font-normal text-[#4e5e56]">
              / {stats.regionsActive} regions
            </span>
          </p>
          <p className="text-sm text-[#4e5e56] tabular-nums">
            {stats.countriesTotal} total countries · {stats.regionsTotal} total regions
          </p>
        </div>

        <div className="rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4e5e56]">
              Published Trips
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f7841e]/10 text-[#f7841e]">
              <Mountain className="h-4 w-4" />
            </span>
          </div>
          <p className="font-heading font-bold text-3xl sm:text-4xl text-[#102019] tabular-nums">
            {stats.tripsPublished}{" "}
            <span className="font-sans text-base font-normal text-[#4e5e56]">
              / {stats.tripsTotal} total
            </span>
          </p>
          <p className="text-sm text-[#4e5e56] tabular-nums">
            {stats.categoriesActive} active trip categories
          </p>
        </div>

        <div className="rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4e5e56]">
              Booking Pipeline
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <CalendarClock className="h-4 w-4" />
            </span>
          </div>
          <p className="font-heading font-bold text-3xl sm:text-4xl text-[#102019] tabular-nums">
            {stats.bookingsPending}{" "}
            <span className="font-sans text-base font-normal text-[#4e5e56]">
              pending
            </span>
          </p>
          <p className="text-sm text-[#4e5e56] tabular-nums">
            {stats.bookingsTotal} total expedition bookings
          </p>
        </div>

        <div className="rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4e5e56]">
              Leads &amp; Subscribers
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-[#f7841e]">
              <MessageSquare className="h-4 w-4" />
            </span>
          </div>
          <p className="font-heading font-bold text-3xl sm:text-4xl text-[#102019] tabular-nums">
            {stats.inquiriesNew}{" "}
            <span className="font-sans text-base font-normal text-[#4e5e56]">
              new leads
            </span>
          </p>
          <p className="text-sm text-[#4e5e56] tabular-nums">
            {stats.inquiriesTotal} inquiries · {stats.subscribersActive} subscribers
          </p>
        </div>
      </div>

      {/* Quick Action Modules */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {canReadTrips && (
          <Link
            href="/admin/taxonomy"
            className="group rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs transition-all hover:border-[#f7841e] hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7841e]/10 text-[#f7841e]">
                <Globe2 className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-[#4e5e56]/75 transition-transform group-hover:translate-x-1 group-hover:text-[#f7841e]" />
            </div>
            <h2 className="mt-4 font-heading font-bold text-xl text-[#102019]">
              Countries &amp; Regions
            </h2>
            <p className="mt-1.5 text-sm text-[#4e5e56] leading-relaxed">
              Add destination countries and organize regional sub-groups displayed in the live navbar mega-menu.
            </p>
          </Link>
        )}

        {canReadTrips && (
          <Link
            href="/admin/categories"
            className="group rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs transition-all hover:border-[#f7841e] hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7841e]/10 text-[#f7841e]">
                <Layers className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-[#4e5e56]/75 transition-transform group-hover:translate-x-1 group-hover:text-[#f7841e]" />
            </div>
            <h2 className="mt-4 font-heading font-bold text-xl text-[#102019]">
              Trip Categories
            </h2>
            <p className="mt-1.5 text-sm text-[#4e5e56] leading-relaxed">
              Manage mega-menu categories like Trekking Routes, Tours, Peak Climbing, and Short Treks.
            </p>
          </Link>
        )}

        {canReadTrips && (
          <Link
            href="/admin/trips"
            className="group rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs transition-all hover:border-[#f7841e] hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7841e]/10 text-[#f7841e]">
                <MapPin className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-[#4e5e56]/75 transition-transform group-hover:translate-x-1 group-hover:text-[#f7841e]" />
            </div>
            <h2 className="mt-4 font-heading font-bold text-xl text-[#102019]">
              Trips &amp; Itineraries
            </h2>
            <p className="mt-1.5 text-sm text-[#4e5e56] leading-relaxed">
              Publish trekking packages, upload photos &amp; route maps, update tariffs, FAQs, and itineraries.
            </p>
          </Link>
        )}

        <Link
          href="/admin/security"
          className="group rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs transition-all hover:border-emerald-600 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <ArrowRight className="h-4 w-4 text-[#4e5e56]/75 transition-transform group-hover:translate-x-1 group-hover:text-emerald-700" />
          </div>
          <h2 className="mt-4 font-heading font-bold text-xl text-[#102019]">
            Security &amp; Audit Trail
          </h2>
          <p className="mt-1.5 text-sm text-[#4e5e56] leading-relaxed">
            Inspect active administrator sessions, update your Argon2id password, and review audit logs.
          </p>
        </Link>
      </div>

      {/* Live Pipeline Previews */}
      {(canReadBookings || canReadCrm) && (
        <div className="grid gap-6 lg:grid-cols-2">
          {canReadBookings && (
            <section className="rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eae6dd] pb-3">
                <div className="flex items-center gap-2 text-[#f7841e]">
                  <CalendarClock className="h-4 w-4 text-[#f7841e]" />
                  <h2 className="font-heading font-bold text-lg text-[#102019]">
                    Recent Bookings
                  </h2>
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                    {stats.bookingsPending} pending
                  </span>
                </div>
                <Link
                  href="/admin/bookings"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#de7110] hover:underline"
                >
                  <span>Manage All ({stats.bookingsTotal})</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {recentBookings.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#e2dfd7] text-xs font-semibold uppercase tracking-wider text-[#4e5e56]">
                        <th className="pb-2.5 pr-3">Ref</th>
                        <th className="pb-2.5 pr-3">Trip &amp; Guest</th>
                        <th className="pb-2.5 pr-3">Tariff</th>
                        <th className="pb-2.5 pr-3">Status</th>
                        <th className="pb-2.5 text-right">Contact</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eae6dd]">
                      {recentBookings.map((b) => {
                        const waNum = (b.customerPhone ?? "").replace(/[^\d]/g, "");
                        return (
                          <tr key={b.id} className="hover:bg-[#f7f6f2]/80">
                            <td className="py-3 pr-3 font-mono text-xs font-medium text-[#f7841e] whitespace-nowrap">
                              {b.reference}
                            </td>
                            <td className="py-3 pr-3">
                              <p className="font-medium text-[#102019] truncate max-w-[170px]">
                                {b.tripName}
                              </p>
                              <p className="text-xs text-[#4e5e56] truncate max-w-[170px]">
                                {b.customerName} · {b.travellers} pax
                              </p>
                            </td>
                            <td className="py-3 pr-3 whitespace-nowrap">
                              <p className="font-semibold text-[#102019] tabular-nums">
                                {b.currency} {b.totalAmount.toLocaleString("en-US")}
                              </p>
                              <span
                                className={`inline-block rounded-full border px-1.5 py-0.2 text-[10px] font-semibold ${paymentStatusBadge(
                                  b.paymentStatus
                                )}`}
                              >
                                {b.paymentStatus}
                              </span>
                            </td>
                            <td className="py-3 pr-3">
                              <span
                                className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${bookingStatusBadge(
                                  b.status
                                )}`}
                              >
                                {b.status}
                              </span>
                            </td>
                            <td className="py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                {waNum && (
                                  <a
                                    href={`https://wa.me/${waNum}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="WhatsApp Guest"
                                    className="rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                                  >
                                    <MessageCircle className="h-3.5 w-3.5" />
                                  </a>
                                )}
                                <a
                                  href={`mailto:${b.customerEmail}`}
                                  title="Email Guest"
                                  className="rounded-lg border border-[#e2dfd7] bg-white p-1.5 text-[#102019] hover:border-[#f7841e]"
                                >
                                  <Mail className="h-3.5 w-3.5" />
                                </a>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-6 text-center space-y-3">
                  <p className="text-sm text-[#4e5e56]">
                    No booking requests recorded yet.
                  </p>
                  <Link
                    href="/admin/bookings"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3.5 py-2 text-xs font-semibold text-[#102019] hover:border-[#f7841e] hover:text-[#de7110] transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#f7841e]" />
                    <span>Open Bookings Desk / Log WhatsApp Booking</span>
                  </Link>
                </div>
              )}
            </section>
          )}

          {canReadCrm && (
            <section className="rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eae6dd] pb-3">
                <div className="flex items-center gap-2 text-[#f7841e]">
                  <Mail className="h-4 w-4 text-[#f7841e]" />
                  <h2 className="font-heading font-bold text-lg text-[#102019]">
                    Recent Inquiries
                  </h2>
                  <span className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
                    {stats.inquiriesNew} new
                  </span>
                </div>
                <Link
                  href="/admin/inquiries"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#de7110] hover:underline"
                >
                  <span>Open CRM ({stats.inquiriesTotal})</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {recentInquiries.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#e2dfd7] text-xs font-semibold uppercase tracking-wider text-[#4e5e56]">
                        <th className="pb-2.5 pr-3">Ref</th>
                        <th className="pb-2.5 pr-3">Guest &amp; Interest</th>
                        <th className="pb-2.5 pr-3">Priority</th>
                        <th className="pb-2.5 pr-3">Status</th>
                        <th className="pb-2.5 text-right">Contact</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eae6dd]">
                      {recentInquiries.map((inq) => {
                        const waNum = (inq.whatsapp || inq.phone || "").replace(
                          /[^\d]/g,
                          ""
                        );
                        return (
                          <tr key={inq.id} className="hover:bg-[#f7f6f2]/80">
                            <td className="py-3 pr-3 font-mono text-xs font-medium text-[#f7841e] whitespace-nowrap">
                              {inq.reference}
                            </td>
                            <td className="py-3 pr-3">
                              <p className="font-medium text-[#102019] truncate max-w-[170px]">
                                {inq.fullName}
                                {inq.country ? ` (${inq.country})` : ""}
                              </p>
                              <p className="text-xs text-[#4e5e56] truncate max-w-[170px]">
                                {inq.interest || inq.type}
                              </p>
                            </td>
                            <td className="py-3 pr-3">
                              <span
                                className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${priorityBadge(
                                  inq.priority
                                )}`}
                              >
                                {inq.priority}
                              </span>
                            </td>
                            <td className="py-3 pr-3">
                              <span
                                className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${inquiryStatusBadge(
                                  inq.status
                                )}`}
                              >
                                {inq.status}
                              </span>
                            </td>
                            <td className="py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                {waNum && (
                                  <a
                                    href={`https://wa.me/${waNum}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="WhatsApp Lead"
                                    className="rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                                  >
                                    <MessageCircle className="h-3.5 w-3.5" />
                                  </a>
                                )}
                                <a
                                  href={`mailto:${inq.email}`}
                                  title="Email Lead"
                                  className="rounded-lg border border-[#e2dfd7] bg-white p-1.5 text-[#102019] hover:border-[#f7841e]"
                                >
                                  <Mail className="h-3.5 w-3.5" />
                                </a>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-6 text-center space-y-3">
                  <p className="text-sm text-[#4e5e56]">
                    No customer inquiries recorded yet.
                  </p>
                  <Link
                    href="/admin/inquiries"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3.5 py-2 text-xs font-semibold text-[#102019] hover:border-[#f7841e] hover:text-[#de7110] transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#f7841e]" />
                    <span>Open Inquiries CRM / Log WhatsApp Lead</span>
                  </Link>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </AdminShell>
  );
}
