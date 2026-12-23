"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import AdminShell, { type AdminIdentityDTO } from "@/components/admin/AdminShell";
import { authFetch } from "@/lib/auth/client";
import type { TeamMemberDTO } from "@/lib/types";

interface TeamFormState {
  name: string;
  role: string;
  experience: string;
  quote: string;
  imageUrl: string;
  sortOrder: number;
  isPublished: boolean;
}

const EMPTY_FORM: TeamFormState = {
  name: "",
  role: "",
  experience: "",
  quote: "",
  imageUrl: "",
  sortOrder: 0,
  isPublished: true,
};

export default function AdminTeamClient({
  admin,
  permissions,
  initialMembers,
  canWrite,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  initialMembers: TeamMemberDTO[];
  canWrite: boolean;
}) {
  const router = useRouter();
  const [members, setMembers] = useState<TeamMemberDTO[]>(initialMembers);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<TeamFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const openCreateForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      sortOrder: members.length + 1,
    });
    setFormOpen(true);
    setFeedback(null);
  };

  const openEditForm = (m: TeamMemberDTO) => {
    setEditingId(m.id);
    setForm({
      name: m.name,
      role: m.role,
      experience: m.experience ?? "",
      quote: m.quote ?? "",
      imageUrl: m.imageUrl,
      sortOrder: m.sortOrder,
      isPublished: m.isPublished,
    });
    setFormOpen(true);
    setFeedback(null);
  };

  const handleImageUpload = async (file: File | null) => {
    if (!file || !canWrite) return;
    setUploading(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "team");
      const res = await authFetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as {
        ok?: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !json.url) {
        setFeedback({
          type: "err",
          text: json.error || "Portrait upload failed.",
        });
        return;
      }
      setForm((prev) => ({ ...prev, imageUrl: json.url! }));
      setFeedback({ type: "ok", text: "Team portrait uploaded." });
    } catch {
      setFeedback({
        type: "err",
        text: "Network error while uploading portrait.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite || saving) return;

    if (!form.name.trim() || !form.role.trim()) {
      setFeedback({ type: "err", text: "Name and Role are required." });
      return;
    }
    if (!form.imageUrl.trim()) {
      setFeedback({ type: "err", text: "Please upload a portrait photo." });
      return;
    }

    setSaving(true);
    setFeedback(null);

    try {
      const payload = {
        name: form.name.trim(),
        role: form.role.trim(),
        experience: form.experience.trim() || null,
        quote: form.quote.trim() || null,
        imageUrl: form.imageUrl.trim(),
        sortOrder: Number.isFinite(form.sortOrder) ? form.sortOrder : 0,
        isPublished: form.isPublished,
      };

      const url = editingId
        ? `/api/admin/team/${editingId}`
        : "/api/admin/team";
      const method = editingId ? "PATCH" : "POST";

      const res = await authFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        member?: TeamMemberDTO;
        error?: string;
      };

      if (!res.ok || !json.ok || !json.member) {
        setFeedback({
          type: "err",
          text: json.error || "Unable to save team member.",
        });
        return;
      }

      const saved = json.member;
      setMembers((prev) => {
        const updated = editingId
          ? prev.map((m) => (m.id === saved.id ? saved : m))
          : [...prev, saved];
        return [...updated].sort((a, b) => a.sortOrder - b.sortOrder);
      });
      setFormOpen(false);
      setEditingId(null);
      setFeedback({
        type: "ok",
        text: editingId
          ? "Team member updated."
          : "Team member added and live on /our-team.",
      });
      router.refresh();
    } catch {
      setFeedback({ type: "err", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (member: TeamMemberDTO) => {
    if (!canWrite || busyId) return;
    setBusyId(member.id);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/team/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !member.isPublished }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        member?: TeamMemberDTO;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.member) {
        setFeedback({
          type: "err",
          text: json.error || "Could not update status.",
        });
        return;
      }
      setMembers((prev) =>
        prev.map((item) => (item.id === member.id ? json.member! : item))
      );
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (member: TeamMemberDTO) => {
    if (!canWrite || busyId) return;
    if (!window.confirm(`Remove "${member.name}" from Our Team?`)) return;
    setBusyId(member.id);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/team/${member.id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback({
          type: "err",
          text: json.error || "Could not delete team member.",
        });
        return;
      }
      setMembers((prev) => prev.filter((item) => item.id !== member.id));
      setFeedback({ type: "ok", text: "Team member removed." });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Our Team Members"
      subtitle="Manage guides, expedition leaders, and operations team members displayed on /our-team."
      actions={
        canWrite ? (
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 rounded-[10px] bg-[#f7841e] hover:bg-[#de7110] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Team Member</span>
          </button>
        ) : undefined
      }
    >
      <div className="space-y-6">
        {feedback && (
          <div
            className={`flex items-center justify-between gap-3 rounded-[12px] border px-4 py-3 text-sm font-medium ${
              feedback.type === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Dismiss notification"
              className="text-current/70 hover:text-current cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Create / Edit Member Form */}
        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="rounded-[14px] border border-[#e2dfd7] bg-white p-6 shadow-xs space-y-5"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-100">
              <h2 className="font-heading text-xl font-bold text-[#102019]">
                {editingId ? "Edit Team Member" : "Add Team Member"}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                }}
                aria-label="Close form"
                className="grid h-8 w-8 place-items-center rounded-full border border-[#e2dfd7] text-stone-500 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Photo Upload */}
              <div className="lg:col-span-5 space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4e5e56]">
                  Member Photo *
                </label>

                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px] border-2 border-dashed border-stone-300 bg-[#f7f6f2] flex items-center justify-center">
                  {form.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={form.imageUrl}
                      alt={form.name || "Team portrait"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-center space-y-2 p-4">
                      <Users className="w-8 h-8 mx-auto text-stone-400" />
                      <p className="text-xs font-medium text-[#4e5e56]">
                        Upload JPG, PNG, or WebP portrait (max 5 MB)
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="inline-flex items-center gap-2 rounded-[10px] border border-stone-300 bg-white hover:border-[#f7841e] px-3.5 py-2 text-xs font-semibold text-[#102019] cursor-pointer transition-colors">
                    {uploading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#f7841e]" />
                    ) : (
                      <Upload className="w-3.5 h-3.5 text-[#f7841e]" />
                    )}
                    <span>
                      {uploading
                        ? "Uploading..."
                        : form.imageUrl
                        ? "Change Photo"
                        : "Upload Photo"}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0] ?? null)
                      }
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="Or paste /api/uploads/... or /images/..."
                    value={form.imageUrl}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                    }
                    className="rounded-none flex-1 min-w-[180px] rounded-[10px] border border-[#e2dfd7] px-3 py-2 text-xs text-[#102019] focus:border-[#f7841e] focus:outline-none"
                  />
                </div>
              </div>

              {/* Right: Member Fields */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pasang Dawa Sherpa"
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="rounded-none w-full rounded-[10px] border border-stone-300 px-3.5 py-2.5 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                    Role / Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior Trekking Lead · Everest"
                    value={form.role}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, role: e.target.value }))
                    }
                    className="rounded-none w-full rounded-[10px] border border-stone-300 px-3.5 py-2.5 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                    Experience / Credentials
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 14 Years Guiding · NNMGA Certified"
                    value={form.experience}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        experience: e.target.value,
                      }))
                    }
                    className="rounded-none w-full rounded-[10px] border border-stone-300 px-3.5 py-2.5 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                    Bio / Field Quote
                  </label>
                  <textarea
                    rows={6}
                    placeholder="Write a full biography, guiding background, or personal quote from the team member..."
                    value={form.quote}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, quote: e.target.value }))
                    }
                    className="w-full rounded-[10px] border border-stone-300 px-3.5 py-2.5 text-sm text-[#102019] leading-relaxed focus:border-[#f7841e] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        sortOrder: Number(e.target.value) || 0,
                      }))
                    }
                    className="rounded-none w-full rounded-[10px] border border-stone-300 px-3.5 py-2.5 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
                  />
                </div>

                <div className="flex items-end pb-1">
                  <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-sm font-semibold text-[#102019]">
                    <input
                      type="checkbox"
                      checked={form.isPublished}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          isPublished: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[#f7841e]"
                    />
                    <span>Show on public About page</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-stone-100">
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                }}
                className="rounded-[10px] border border-stone-300 px-4 py-2 text-xs font-semibold text-[#4e5e56] hover:bg-stone-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#f7841e] hover:bg-[#de7110] px-5 py-2 text-xs font-semibold text-white disabled:opacity-60 cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>{editingId ? "Save Changes" : "Add Team Member"}</span>
              </button>
            </div>
          </form>
        )}

        {/* Team Members Grid */}
        {members.length === 0 ? (
          <div className="rounded-[14px] border border-dashed border-stone-300 bg-white p-12 text-center space-y-3">
            <Users className="w-10 h-10 mx-auto text-stone-400" />
            <h3 className="font-heading text-xl font-bold text-[#102019]">
              No team members added yet
            </h3>
            <p className="text-sm text-[#4e5e56] max-w-md mx-auto">
              Add your Sherpa guides, operations staff, and mountaineering leaders to showcase them dynamically on /our-team.
            </p>
            {canWrite && (
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#f7841e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#de7110] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Member</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {members.map((m) => (
              <article
                key={m.id}
                className="rounded-[14px] border border-[#e2dfd7] bg-white overflow-hidden shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full bg-stone-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.imageUrl}
                      alt={m.name}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={`absolute top-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        m.isPublished
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-stone-200 text-stone-700"
                      }`}
                    >
                      {m.isPublished ? "Published" : "Hidden"}
                    </span>
                  </div>

                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#4e5e56]">
                      <span className="truncate">
                        {m.experience || "Field Crew"}
                      </span>
                      <span className="tabular-nums shrink-0">#{m.sortOrder}</span>
                    </div>
                    <h3 className="font-heading text-lg font-bold text-[#102019]">
                      {m.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#f7841e]">
                      {m.role}
                    </p>
                    {m.quote && (
                      <p className="text-xs italic text-[#4e5e56] line-clamp-2 pt-1.5 border-t border-stone-100">
                        &ldquo;{m.quote}&rdquo;
                      </p>
                    )}
                  </div>
                </div>

                {canWrite && (
                  <div className="px-4 py-3 border-t border-stone-100 bg-[#f7f6f2] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openEditForm(m)}
                      className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#e2dfd7] bg-white px-3 py-1.5 text-xs font-semibold text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busyId === m.id}
                        onClick={() => handleTogglePublished(m)}
                        className="inline-flex items-center gap-1 rounded-[8px] border border-[#e2dfd7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#4e5e56] hover:border-stone-400 cursor-pointer"
                      >
                        {m.isPublished ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                        <span>{m.isPublished ? "Hide" : "Publish"}</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyId === m.id}
                        onClick={() => handleDelete(m)}
                        aria-label={`Delete ${m.name}`}
                        className="inline-flex items-center justify-center rounded-[8px] border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
