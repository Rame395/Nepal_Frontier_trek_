"use client";

import { useMemo, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  Download,
  Mail,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import AdminShell, { type AdminIdentityDTO } from "./AdminShell";

export interface AdminBookingDTO {
  id: string;
  reference: string;
  tripId: string;
  tripSlug: string;
  tripName: string;
  departureDate: string | null;
  travellers: number;
  pricePerPerson: number;
  totalAmount: number;
  currency: string;
  status: string;
  paymentStatus: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  specialNotes: string | null;
  adminNotes: string | null;
  sourcePage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BookingCountsDTO {
  total: number;
  PENDING: number;
  CONFIRMED: number;
  DEPOSIT_PAID: number;
  PAID: number;
  COMPLETED: number;
  CANCELLED: number;
  pipelineRevenue: number;
}

interface TripOption {
  id: string;
  name: string;
  slug: string;
  price: number;
}

const BOOKING_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "DEPOSIT_PAID",
  "PAID",
  "COMPLETED",
  "CANCELLED",
] as const;

const PAYMENT_STATUSES = ["UNPAID", "PARTIAL", "PAID", "REFUNDED"] as const;

export function bookingStatusBadge(status: string): string {
  switch (status) {
    case "CONFIRMED":
    case "PAID":
    case "COMPLETED":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "DEPOSIT_PAID":
      return "border-sky-200 bg-sky-50 text-sky-800";
    case "CANCELLED":
      return "border-rose-200 bg-rose-50 text-rose-700";
    default:
      return "border-amber-200 bg-amber-50 text-amber-800";
  }
}

export function paymentStatusBadge(status: string): string {
  switch (status) {
    case "PAID":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "PARTIAL":
      return "border-sky-200 bg-sky-50 text-sky-700";
    case "REFUNDED":
      return "border-slate-200 bg-slate-100 text-slate-700";
    default:
      return "border-rose-200 bg-rose-50 text-rose-700";
  }
}

export default function AdminBookingsClient({
  admin,
  permissions,
  canWrite,
  initialCounts,
  initialBookings,
  trips,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  canWrite: boolean;
  initialCounts: BookingCountsDTO;
  initialBookings: AdminBookingDTO[];
  trips: TripOption[];
}) {
  const [bookings, setBookings] = useState<AdminBookingDTO[]>(initialBookings);
  const [counts, setCounts] = useState<BookingCountsDTO>(initialCounts);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [selected, setSelected] = useState<AdminBookingDTO | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    tripId: trips[0]?.id || "",
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    departureDate: "",
    travellers: "2",
    pricePerPerson: "",
    totalAmount: "",
    currency: "USD" as "USD" | "NPR",
    status: "CONFIRMED",
    paymentStatus: "UNPAID",
    specialNotes: "",
    adminNotes: "",
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter && b.status !== statusFilter) return false;
      if (paymentFilter && b.paymentStatus !== paymentFilter) return false;
      if (!q) return true;
      return (
        b.reference.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerEmail.toLowerCase().includes(q) ||
        (b.customerPhone ?? "").toLowerCase().includes(q) ||
        b.tripName.toLowerCase().includes(q)
      );
    });
  }, [bookings, query, statusFilter, paymentFilter]);

  const refreshList = async () => {
    const res = await authFetch("/api/admin/bookings");
    if (!res.ok) return;
    const json = (await res.json()) as {
      ok?: boolean;
      bookings?: AdminBookingDTO[];
      counts?: BookingCountsDTO;
    };
    if (json.ok && json.bookings && json.counts) {
      setBookings(json.bookings);
      setCounts(json.counts);
    }
  };

  const updateBooking = async (
    id: string,
    payload: Record<string, unknown>,
    successMsg: string
  ) => {
    if (!canWrite) return;
    setSavingId(id);
    setNotice(null);
    try {
      const res = await authFetch(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        booking?: AdminBookingDTO;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.booking) {
        setNotice(json.error || "Failed to update booking.");
        return;
      }
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? json.booking! : b))
      );
      if (selected?.id === id) {
        setSelected(json.booking);
        setNotesDraft(json.booking.adminNotes ?? "");
      }
      setNotice(successMsg);
      void refreshList();
    } finally {
      setSavingId(null);
    }
  };

  const deleteBooking = async (b: AdminBookingDTO) => {
    if (!canWrite) return;
    if (!window.confirm(`Delete booking ${b.reference} (${b.customerName})?`)) {
      return;
    }
    setSavingId(b.id);
    try {
      const res = await authFetch(`/api/admin/bookings/${b.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setBookings((prev) => prev.filter((item) => item.id !== b.id));
        if (selected?.id === b.id) setSelected(null);
        setNotice(`Deleted booking ${b.reference}.`);
        void refreshList();
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite) return;
    setCreating(true);
    setNotice(null);
    try {
      const res = await authFetch("/api/admin/bookings", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          travellers: Number(form.travellers) || 1,
          pricePerPerson: Number(form.pricePerPerson) || 0,
          totalAmount: Number(form.totalAmount) || 0,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        booking?: AdminBookingDTO;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.booking) {
        setNotice(json.error || "Failed to log booking.");
        return;
      }
      setCreateOpen(false);
      setForm({
        tripId: trips[0]?.id || "",
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        departureDate: "",
        travellers: "2",
        pricePerPerson: "",
        totalAmount: "",
        currency: "USD",
        status: "CONFIRMED",
        paymentStatus: "UNPAID",
        specialNotes: "",
        adminNotes: "",
      });
      setNotice(`Logged booking ${json.booking.reference}.`);
      await refreshList();
    } finally {
      setCreating(false);
    }
  };

  const exportCsv = () => {
    const header = [
      "Reference",
      "Trip",
      "Guest Name",
      "Email",
      "Phone",
      "Departure Date",
      "Travellers",
      "Currency",
      "Total Amount",
      "Status",
      "Payment Status",
      "Created At",
    ];
    const rows = filtered.map((b) => [
      b.reference,
      b.tripName,
      b.customerName,
      b.customerEmail,
      b.customerPhone ?? "",
      b.departureDate ? b.departureDate.slice(0, 10) : "",
      String(b.travellers),
      b.currency,
      String(b.totalAmount),
      b.status,
      b.paymentStatus,
      b.createdAt.slice(0, 10),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Bookings & Departures Desk"
      subtitle="Track online and WhatsApp expedition bookings, update payment status, and manage guest notes."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2dfd7] bg-white px-3.5 py-2 text-xs font-semibold text-[#102019] hover:border-[#f7841e] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-[#f7841e]" />
            <span>Export CSV</span>
          </button>
          {canWrite && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f7841e] hover:bg-[#de7110] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log WhatsApp / Manual Booking</span>
            </button>
          )}
        </div>
      }
    >
      {/* KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-[#e2dfd7] bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4e5e56]">
            Total Bookings
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#102019] tabular-nums">
            {counts.total}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e2dfd7] bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
            Pending Review
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-amber-700 tabular-nums">
            {counts.PENDING}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e2dfd7] bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            Confirmed / Paid
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-emerald-700 tabular-nums">
            {counts.CONFIRMED + counts.DEPOSIT_PAID + counts.PAID + counts.COMPLETED}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e2dfd7] bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-700">
            Cancelled
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-rose-700 tabular-nums">
            {counts.CANCELLED}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e2dfd7] bg-[#091e15] p-4 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
            Active Pipeline Value
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#f7841e] tabular-nums">
            {counts.pipelineRevenue.toLocaleString("en-US")}
          </p>
        </div>
      </div>

      {notice && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="font-semibold text-emerald-700 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#e2dfd7] bg-white p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4e5e56]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by ref, guest name, email, phone, or trip..."
            className="w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] pl-9 pr-3 py-2 text-xs text-[#102019] focus:border-[#f7841e] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2 text-xs text-[#102019] focus:border-[#f7841e] focus:outline-none"
        >
          <option value="">All Booking Statuses</option>
          {BOOKING_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2 text-xs text-[#102019] focus:border-[#f7841e] focus:outline-none"
        >
          <option value="">All Payment Statuses</option>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#e2dfd7] bg-white overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <CalendarClock className="h-8 w-8 mx-auto text-[#f7841e]/70" />
            <p className="text-sm font-medium text-[#102019]">
              No matching bookings found
            </p>
            <p className="text-xs text-[#4e5e56]">
              New website bookings and manually logged WhatsApp reservations will appear here.
            </p>
            {canWrite && (
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#f7841e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#de7110] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Log First Booking</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e2dfd7] bg-[#faf8f4] text-[11px] font-semibold uppercase tracking-wider text-[#4e5e56]">
                <tr>
                  <th className="px-4 py-3">Ref</th>
                  <th className="px-4 py-3">Guest</th>
                  <th className="px-4 py-3">Trip &amp; Date</th>
                  <th className="px-4 py-3">Pax / Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eae6dd]">
                {filtered.map((b) => {
                  const waNum = (b.customerPhone ?? "").replace(/[^\d]/g, "");
                  return (
                    <tr key={b.id} className="hover:bg-[#faf8f4]/70">
                      <td className="px-4 py-3 font-mono font-semibold text-[#de7110] whitespace-nowrap">
                        {b.reference}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#102019]">
                          {b.customerName}
                        </p>
                        <p className="text-[11px] text-[#4e5e56]">
                          {b.customerEmail}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#102019] max-w-[210px] truncate">
                          {b.tripName}
                        </p>
                        <p className="text-[11px] text-[#4e5e56]">
                          {b.departureDate
                            ? `Dep: ${b.departureDate.slice(0, 10)}`
                            : "Flexible date"}
                        </p>
                      </td>
                      <td className="px-4 py-3 tabular-nums whitespace-nowrap">
                        <p className="font-semibold text-[#102019]">
                          {b.currency} {b.totalAmount.toLocaleString("en-US")}
                        </p>
                        <p className="text-[11px] text-[#4e5e56]">
                          {b.travellers} pax
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        {canWrite ? (
                          <select
                            disabled={savingId === b.id}
                            value={b.status}
                            onChange={(e) =>
                              void updateBooking(
                                b.id,
                                { status: e.target.value },
                                `Updated ${b.reference} status to ${e.target.value}.`
                              )
                            }
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${bookingStatusBadge(
                              b.status
                            )}`}
                          >
                            {BOOKING_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${bookingStatusBadge(
                              b.status
                            )}`}
                          >
                            {b.status}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {canWrite ? (
                          <select
                            disabled={savingId === b.id}
                            value={b.paymentStatus}
                            onChange={(e) =>
                              void updateBooking(
                                b.id,
                                { paymentStatus: e.target.value },
                                `Updated ${b.reference} payment to ${e.target.value}.`
                              )
                            }
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${paymentStatusBadge(
                              b.paymentStatus
                            )}`}
                          >
                            {PAYMENT_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${paymentStatusBadge(
                              b.paymentStatus
                            )}`}
                          >
                            {b.paymentStatus}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {waNum && (
                            <a
                              href={`https://wa.me/${waNum}?text=${encodeURIComponent(
                                `Namaste ${b.customerName}, regarding your booking ${b.reference} for ${b.tripName}.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="WhatsApp Guest"
                              className="rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                            </a>
                          )}
                          <a
                            href={`mailto:${b.customerEmail}?subject=${encodeURIComponent(
                              `Booking ${b.reference} — ${b.tripName}`
                            )}`}
                            title="Email Guest"
                            className="rounded-lg border border-[#e2dfd7] bg-white p-1.5 text-[#102019] hover:border-[#f7841e]"
                          >
                            <Mail className="h-3.5 w-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              setSelected(b);
                              setNotesDraft(b.adminNotes ?? "");
                            }}
                            className="rounded-lg border border-[#e2dfd7] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#102019] hover:border-[#f7841e] cursor-pointer"
                          >
                            Details
                          </button>
                          {canWrite && (
                            <button
                              type="button"
                              onClick={() => void deleteBooking(b)}
                              title="Delete"
                              className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#eae6dd] pb-3">
              <div>
                <p className="font-mono text-xs font-semibold text-[#de7110]">
                  {selected.reference}
                </p>
                <h3 className="font-heading text-xl font-bold text-[#102019]">
                  {selected.customerName}
                </h3>
                <p className="text-xs text-[#4e5e56]">{selected.tripName}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-[#4e5e56] hover:bg-[#f2efe9] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#4e5e56]">Email:</span>{" "}
                <strong className="text-[#102019]">{selected.customerEmail}</strong>
              </div>
              <div>
                <span className="text-[#4e5e56]">Phone:</span>{" "}
                <strong className="text-[#102019]">
                  {selected.customerPhone || "—"}
                </strong>
              </div>
              <div>
                <span className="text-[#4e5e56]">Departure:</span>{" "}
                <strong className="text-[#102019]">
                  {selected.departureDate
                    ? selected.departureDate.slice(0, 10)
                    : "Flexible"}
                </strong>
              </div>
              <div>
                <span className="text-[#4e5e56]">Total:</span>{" "}
                <strong className="text-[#102019]">
                  {selected.currency}{" "}
                  {selected.totalAmount.toLocaleString("en-US")} (
                  {selected.travellers} pax)
                </strong>
              </div>
            </div>

            {selected.specialNotes && (
              <div className="rounded-xl border border-[#e2dfd7] bg-[#faf8f4] p-3 text-xs text-[#102019]">
                <p className="font-semibold text-[#4e5e56] mb-1">
                  Guest Special Notes
                </p>
                <p className="whitespace-pre-wrap">{selected.specialNotes}</p>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#102019]">
                Internal Admin Notes
              </label>
              <textarea
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                disabled={!canWrite}
                placeholder="Flight confirmation, deposit receipt, guide assignment..."
                className="w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] p-3 text-xs text-[#102019] focus:border-[#f7841e] focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl border border-[#e2dfd7] px-4 py-2 text-xs font-semibold text-[#4e5e56] cursor-pointer"
              >
                Close
              </button>
              {canWrite && (
                <button
                  type="button"
                  disabled={savingId === selected.id}
                  onClick={() =>
                    void updateBooking(
                      selected.id,
                      { adminNotes: notesDraft },
                      `Saved notes for ${selected.reference}.`
                    )
                  }
                  className="rounded-xl bg-[#f7841e] hover:bg-[#de7110] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Save Notes
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Manual Booking Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#eae6dd] pb-3">
              <h3 className="font-heading text-lg font-bold text-[#102019]">
                Log WhatsApp / Manual Booking
              </h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg p-1 text-[#4e5e56] hover:bg-[#f2efe9] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <div className="sm:col-span-2">
                <label className="font-semibold text-[#102019]">Trip *</label>
                <select
                  required
                  value={form.tripId}
                  onChange={(e) => setForm({ ...form, tripId: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2"
                >
                  {trips.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-[#102019]">
                  Guest Full Name *
                </label>
                <input
                  required
                  value={form.customerName}
                  onChange={(e) =>
                    setForm({ ...form, customerName: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-[#102019]">
                  Guest Email *
                </label>
                <input
                  required
                  type="email"
                  value={form.customerEmail}
                  onChange={(e) =>
                    setForm({ ...form, customerEmail: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-[#102019]">
                  WhatsApp / Phone
                </label>
                <input
                  value={form.customerPhone}
                  onChange={(e) =>
                    setForm({ ...form, customerPhone: e.target.value })
                  }
                  placeholder="+1 555..."
                  className="mt-1 w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-[#102019]">
                  Departure Date
                </label>
                <input
                  type="date"
                  value={form.departureDate}
                  onChange={(e) =>
                    setForm({ ...form, departureDate: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-[#102019]">
                  Travellers
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.travellers}
                  onChange={(e) =>
                    setForm({ ...form, travellers: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-[#102019]">
                  Total Amount ({form.currency})
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.totalAmount}
                  onChange={(e) =>
                    setForm({ ...form, totalAmount: e.target.value })
                  }
                  placeholder="e.g. 2700"
                  className="mt-1 w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-semibold text-[#102019]">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={form.specialNotes}
                  onChange={(e) =>
                    setForm({ ...form, specialNotes: e.target.value })
                  }
                  placeholder="Agreed WhatsApp rate, hotel upgrade, airport pickup..."
                  className="mt-1 w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-xl border border-[#e2dfd7] px-4 py-2 text-xs font-semibold text-[#4e5e56] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="rounded-xl bg-[#f7841e] hover:bg-[#de7110] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                {creating ? "Saving..." : "Save Booking"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
