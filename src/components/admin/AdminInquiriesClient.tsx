"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  Mail,
  MessageCircle,
  MessageSquare,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import AdminShell, { type AdminIdentityDTO } from "./AdminShell";

export interface LeadActivityDTO {
  id: string;
  type: string;
  content: string;
  createdAt: string;
}

export interface AdminInquiryDTO {
  id: string;
  reference: string;
  type: string;
  status: string;
  priority: string;
  fullName: string;
  email: string;
  phone: string | null;
  whatsapp: string | null;
  country: string | null;
  interest: string | null;
  preferredDate: string | null;
  groupSize: number | null;
  budget: string | null;
  message: string | null;
  estimatedValue: number | null;
  followUpAt: string | null;
  sourcePage: string | null;
  createdAt: string;
  activities: LeadActivityDTO[];
}

export interface InquiryCountsDTO {
  total: number;
  NEW: number;
  CONTACTED: number;
  QUOTED: number;
  NEGOTIATION: number;
  WON: number;
  LOST: number;
  ARCHIVED: number;
  urgentOpen: number;
}

const INQUIRY_STATUSES = [
  "NEW",
  "CONTACTED",
  "QUOTED",
  "NEGOTIATION",
  "WON",
  "LOST",
  "ARCHIVED",
] as const;

const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;

export function inquiryStatusBadge(status: string): string {
  switch (status) {
    case "WON":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "CONTACTED":
    case "QUOTED":
    case "NEGOTIATION":
      return "border-sky-200 bg-sky-50 text-sky-800";
    case "LOST":
    case "ARCHIVED":
      return "border-slate-200 bg-slate-100 text-slate-600";
    default:
      return "border-amber-200 bg-amber-50 text-amber-800";
  }
}

export function priorityBadge(priority: string): string {
  switch (priority) {
    case "URGENT":
      return "border-rose-200 bg-rose-50 text-rose-700";
    case "HIGH":
      return "border-orange-200 bg-orange-50 text-[#de7110]";
    case "LOW":
      return "border-slate-200 bg-slate-50 text-slate-600";
    default:
      return "border-amber-200 bg-amber-50 text-amber-800";
  }
}

export default function AdminInquiriesClient({
  admin,
  permissions,
  canWrite,
  initialCounts,
  initialInquiries,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  canWrite: boolean;
  initialCounts: InquiryCountsDTO;
  initialInquiries: AdminInquiryDTO[];
}) {
  const [inquiries, setInquiries] =
    useState<AdminInquiryDTO[]>(initialInquiries);
  const [counts, setCounts] = useState<InquiryCountsDTO>(initialCounts);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [selected, setSelected] = useState<AdminInquiryDTO | null>(null);
  const [activityNote, setActivityNote] = useState("");
  const [activityType, setActivityType] = useState<"NOTE" | "CALL" | "EMAIL">(
    "NOTE"
  );
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    whatsapp: "",
    country: "",
    interest: "",
    preferredDate: "",
    groupSize: "2",
    priority: "HIGH",
    message: "",
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (statusFilter && inq.status !== statusFilter) return false;
      if (priorityFilter && inq.priority !== priorityFilter) return false;
      if (!q) return true;
      return (
        inq.reference.toLowerCase().includes(q) ||
        inq.fullName.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        (inq.whatsapp ?? "").toLowerCase().includes(q) ||
        (inq.interest ?? "").toLowerCase().includes(q) ||
        (inq.country ?? "").toLowerCase().includes(q)
      );
    });
  }, [inquiries, query, statusFilter, priorityFilter]);

  const refreshList = async () => {
    const res = await authFetch("/api/admin/inquiries");
    if (!res.ok) return;
    const json = (await res.json()) as {
      ok?: boolean;
      inquiries?: AdminInquiryDTO[];
      counts?: InquiryCountsDTO;
    };
    if (json.ok && json.inquiries && json.counts) {
      setInquiries(json.inquiries);
      setCounts(json.counts);
    }
  };

  const updateInquiry = async (
    id: string,
    payload: Record<string, unknown>,
    successMsg: string
  ) => {
    if (!canWrite) return;
    setSavingId(id);
    setNotice(null);
    try {
      const res = await authFetch(`/api/admin/inquiries/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        inquiry?: AdminInquiryDTO;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.inquiry) {
        setNotice(json.error || "Failed to update inquiry.");
        return;
      }
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? json.inquiry! : item))
      );
      if (selected?.id === id) setSelected(json.inquiry);
      setNotice(successMsg);
      void refreshList();
    } finally {
      setSavingId(null);
    }
  };

  const deleteInquiry = async (inq: AdminInquiryDTO) => {
    if (!canWrite) return;
    if (!window.confirm(`Delete inquiry ${inq.reference} (${inq.fullName})?`)) {
      return;
    }
    setSavingId(inq.id);
    try {
      const res = await authFetch(`/api/admin/inquiries/${inq.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setInquiries((prev) => prev.filter((item) => item.id !== inq.id));
        if (selected?.id === inq.id) setSelected(null);
        setNotice(`Deleted inquiry ${inq.reference}.`);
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
      const res = await authFetch("/api/admin/inquiries", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          groupSize: Number(form.groupSize) || undefined,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        inquiry?: AdminInquiryDTO;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.inquiry) {
        setNotice(json.error || "Failed to log inquiry.");
        return;
      }
      setCreateOpen(false);
      setForm({
        fullName: "",
        email: "",
        whatsapp: "",
        country: "",
        interest: "",
        preferredDate: "",
        groupSize: "2",
        priority: "HIGH",
        message: "",
      });
      setNotice(`Logged lead ${json.inquiry.reference}.`);
      await refreshList();
    } finally {
      setCreating(false);
    }
  };

  const exportCsv = () => {
    const header = [
      "Reference",
      "Guest Name",
      "Email",
      "WhatsApp",
      "Country",
      "Interest",
      "Status",
      "Priority",
      "Preferred Date",
      "Group Size",
      "Created At",
    ];
    const rows = filtered.map((i) => [
      i.reference,
      i.fullName,
      i.email,
      i.whatsapp ?? i.phone ?? "",
      i.country ?? "",
      i.interest ?? i.type,
      i.status,
      i.priority,
      i.preferredDate ? i.preferredDate.slice(0, 10) : "",
      i.groupSize ? String(i.groupSize) : "",
      i.createdAt.slice(0, 10),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Inquiries & Lead CRM"
      subtitle="Manage custom trip leads, partner requests, follow-up timelines, and WhatsApp conversations."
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
              <span>Log WhatsApp / Phone Lead</span>
            </button>
          )}
        </div>
      }
    >
      {/* KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-[#e2dfd7] bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4e5e56]">
            Total Leads
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#102019] tabular-nums">
            {counts.total}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e2dfd7] bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
            New Unread
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-amber-700 tabular-nums">
            {counts.NEW}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e2dfd7] bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-700">
            Quoted / Active
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-sky-700 tabular-nums">
            {counts.CONTACTED + counts.QUOTED + counts.NEGOTIATION}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e2dfd7] bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            Won Deals
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-emerald-700 tabular-nums">
            {counts.WON}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e2dfd7] bg-[#091e15] p-4 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
            High / Urgent Open
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#f7841e] tabular-nums">
            {counts.urgentOpen}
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
            placeholder="Search by ref, name, email, WhatsApp, country, or trip interest..."
            className="w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] pl-9 pr-3 py-2 text-xs text-[#102019] focus:border-[#f7841e] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2 text-xs text-[#102019] focus:border-[#f7841e] focus:outline-none"
        >
          <option value="">All Lead Statuses</option>
          {INQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2 text-xs text-[#102019] focus:border-[#f7841e] focus:outline-none"
        >
          <option value="">All Priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#e2dfd7] bg-white overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <MessageSquare className="h-8 w-8 mx-auto text-[#f7841e]/70" />
            <p className="text-sm font-medium text-[#102019]">
              No matching inquiries found
            </p>
            <p className="text-xs text-[#4e5e56]">
              Contact form submissions and manually logged WhatsApp leads will appear here.
            </p>
            {canWrite && (
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#f7841e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#de7110] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Log First Lead</span>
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
                  <th className="px-4 py-3">Interest / Date</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eae6dd]">
                {filtered.map((inq) => {
                  const waNum = (inq.whatsapp || inq.phone || "").replace(
                    /[^\d]/g,
                    ""
                  );
                  return (
                    <tr key={inq.id} className="hover:bg-[#faf8f4]/70">
                      <td className="px-4 py-3 font-mono font-semibold text-[#de7110] whitespace-nowrap">
                        {inq.reference}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#102019]">
                          {inq.fullName}
                        </p>
                        <p className="text-[11px] text-[#4e5e56]">
                          {inq.email}
                          {inq.country ? ` · ${inq.country}` : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#102019] max-w-[220px] truncate">
                          {inq.interest || inq.type}
                        </p>
                        <p className="text-[11px] text-[#4e5e56]">
                          {inq.preferredDate
                            ? `Pref: ${inq.preferredDate.slice(0, 10)}`
                            : "Flexible date"}
                          {inq.groupSize ? ` · ${inq.groupSize} pax` : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        {canWrite ? (
                          <select
                            disabled={savingId === inq.id}
                            value={inq.priority}
                            onChange={(e) =>
                              void updateInquiry(
                                inq.id,
                                { priority: e.target.value },
                                `Updated ${inq.reference} priority.`
                              )
                            }
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${priorityBadge(
                              inq.priority
                            )}`}
                          >
                            {PRIORITIES.map((p) => (
                              <option key={p} value={p}>
                                {p}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${priorityBadge(
                              inq.priority
                            )}`}
                          >
                            {inq.priority}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {canWrite ? (
                          <select
                            disabled={savingId === inq.id}
                            value={inq.status}
                            onChange={(e) =>
                              void updateInquiry(
                                inq.id,
                                { status: e.target.value },
                                `Updated ${inq.reference} status to ${e.target.value}.`
                              )
                            }
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${inquiryStatusBadge(
                              inq.status
                            )}`}
                          >
                            {INQUIRY_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${inquiryStatusBadge(
                              inq.status
                            )}`}
                          >
                            {inq.status}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {waNum && (
                            <a
                              href={`https://wa.me/${waNum}?text=${encodeURIComponent(
                                `Namaste ${inq.fullName}, thank you for contacting Nepal Frontier Trek (${inq.reference}).`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="WhatsApp Lead"
                              className="rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                            </a>
                          )}
                          <a
                            href={`mailto:${inq.email}?subject=${encodeURIComponent(
                              `Re: ${inq.interest || "Himalayan Trek Inquiry"} (${inq.reference})`
                            )}`}
                            title="Email Lead"
                            className="rounded-lg border border-[#e2dfd7] bg-white p-1.5 text-[#102019] hover:border-[#f7841e]"
                          >
                            <Mail className="h-3.5 w-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              setSelected(inq);
                              setActivityNote("");
                            }}
                            className="rounded-lg border border-[#e2dfd7] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#102019] hover:border-[#f7841e] cursor-pointer"
                          >
                            Activity ({inq.activities.length})
                          </button>
                          {canWrite && (
                            <button
                              type="button"
                              onClick={() => void deleteInquiry(inq)}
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

      {/* Lead Detail & Activity Timeline Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-[#eae6dd] pb-3">
              <div>
                <p className="font-mono text-xs font-semibold text-[#de7110]">
                  {selected.reference} · {selected.type}
                </p>
                <h3 className="font-heading text-xl font-bold text-[#102019]">
                  {selected.fullName}
                </h3>
                <p className="text-xs text-[#4e5e56]">
                  {selected.interest || "General Inquiry"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-[#4e5e56] hover:bg-[#f2efe9] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selected.message && (
              <div className="rounded-xl border border-[#e2dfd7] bg-[#faf8f4] p-3 text-xs text-[#102019]">
                <p className="font-semibold text-[#4e5e56] mb-1">
                  Guest Message
                </p>
                <p className="whitespace-pre-wrap">{selected.message}</p>
              </div>
            )}

            {canWrite && (
              <div className="space-y-2 rounded-xl border border-[#e2dfd7] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#102019]">
                    Log Follow-Up Activity
                  </span>
                  <select
                    value={activityType}
                    onChange={(e) =>
                      setActivityType(
                        e.target.value as "NOTE" | "CALL" | "EMAIL"
                      )
                    }
                    className="rounded-lg border border-[#e2dfd7] bg-[#faf8f4] px-2 py-1 text-[11px]"
                  >
                    <option value="NOTE">Note</option>
                    <option value="CALL">Call / WhatsApp</option>
                    <option value="EMAIL">Email</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={activityNote}
                  onChange={(e) => setActivityNote(e.target.value)}
                  placeholder="Sent custom quote on WhatsApp, waiting for flight confirmation..."
                  className="w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] p-2.5 text-xs focus:border-[#f7841e] focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!activityNote.trim() || savingId === selected.id}
                    onClick={() => {
                      const note = activityNote.trim();
                      setActivityNote("");
                      void updateInquiry(
                        selected.id,
                        { activityNote: note, activityType },
                        `Logged ${activityType} for ${selected.reference}.`
                      );
                    }}
                    className="rounded-xl bg-[#f7841e] hover:bg-[#de7110] disabled:opacity-50 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    Add Activity
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#4e5e56]">
                Activity Timeline ({selected.activities.length})
              </p>
              {selected.activities.length === 0 ? (
                <p className="text-xs text-[#4e5e56]">No activity logged yet.</p>
              ) : (
                <div className="space-y-2">
                  {selected.activities.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-xl border border-[#eae6dd] bg-[#faf8f4] p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between text-[11px] text-[#4e5e56]">
                        <span className="font-semibold text-[#de7110]">
                          {a.type}
                        </span>
                        <span>{a.createdAt.slice(0, 16).replace("T", " ")}</span>
                      </div>
                      <p className="mt-1 text-[#102019]">{a.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Manual Lead Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#eae6dd] pb-3">
              <h3 className="font-heading text-lg font-bold text-[#102019]">
                Log WhatsApp / Phone Lead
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
              <div>
                <label className="font-semibold text-[#102019]">
                  Full Name *
                </label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-[#102019]">Email *</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-[#102019]">
                  WhatsApp / Phone
                </label>
                <input
                  value={form.whatsapp}
                  onChange={(e) =>
                    setForm({ ...form, whatsapp: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-[#102019]">Country</label>
                <input
                  value={form.country}
                  onChange={(e) =>
                    setForm({ ...form, country: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-[#102019]">
                  Trip Interest
                </label>
                <input
                  value={form.interest}
                  onChange={(e) =>
                    setForm({ ...form, interest: e.target.value })
                  }
                  placeholder="e.g. Manaslu Circuit Trek"
                  className="mt-1 w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-[#102019]">Priority</label>
                <select
                  value={form.priority}
                  onChange={(e) =>
                    setForm({ ...form, priority: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="font-semibold text-[#102019]">
                  Notes / Message
                </label>
                <textarea
                  rows={2}
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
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
                {creating ? "Saving..." : "Save Lead"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
