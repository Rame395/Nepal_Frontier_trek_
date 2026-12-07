"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  FileCheck2,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import AdminShell, { type AdminIdentityDTO } from "@/components/admin/AdminShell";
import { authFetch } from "@/lib/auth/client";
import type { LegalDocumentDTO } from "@/lib/types";

interface LegalDocFormState {
  title: string;
  imageUrl: string;
  authority: string;
  regNumber: string;
  description: string;
  sortOrder: number;
  isPublished: boolean;
}

const EMPTY_FORM: LegalDocFormState = {
  title: "",
  imageUrl: "",
  authority: "",
  regNumber: "",
  description: "",
  sortOrder: 0,
  isPublished: true,
};

export default function AdminLegalDocumentsClient({
  admin,
  permissions,
  initialDocuments,
  canWrite,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  initialDocuments: LegalDocumentDTO[];
  canWrite: boolean;
}) {
  const router = useRouter();
  const [documents, setDocuments] = useState<LegalDocumentDTO[]>(initialDocuments);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<LegalDocFormState>(EMPTY_FORM);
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
      sortOrder: documents.length + 1,
    });
    setFormOpen(true);
    setFeedback(null);
  };

  const openEditForm = (doc: LegalDocumentDTO) => {
    setEditingId(doc.id);
    setForm({
      title: doc.title,
      imageUrl: doc.imageUrl,
      authority: doc.authority ?? "",
      regNumber: doc.regNumber ?? "",
      description: doc.description ?? "",
      sortOrder: doc.sortOrder,
      isPublished: doc.isPublished,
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
      fd.append("folder", "legal");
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
          text: json.error || "Image upload failed.",
        });
        return;
      }
      setForm((prev) => ({ ...prev, imageUrl: json.url! }));
      setFeedback({ type: "ok", text: "Certificate image uploaded." });
    } catch {
      setFeedback({
        type: "err",
        text: "Network error while uploading certificate image.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite || saving) return;

    if (!form.title.trim()) {
      setFeedback({ type: "err", text: "Document title is required." });
      return;
    }
    if (!form.imageUrl.trim()) {
      setFeedback({ type: "err", text: "Please upload a certificate image." });
      return;
    }

    setSaving(true);
    setFeedback(null);

    try {
      const payload = {
        title: form.title.trim(),
        imageUrl: form.imageUrl.trim(),
        authority: form.authority.trim() || null,
        regNumber: form.regNumber.trim() || null,
        description: form.description.trim() || null,
        sortOrder: Number.isFinite(form.sortOrder) ? form.sortOrder : 0,
        isPublished: form.isPublished,
      };

      const url = editingId
        ? `/api/admin/legal-documents/${editingId}`
        : "/api/admin/legal-documents";
      const method = editingId ? "PATCH" : "POST";

      const res = await authFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        document?: LegalDocumentDTO;
        error?: string;
      };

      if (!res.ok || !json.ok || !json.document) {
        setFeedback({
          type: "err",
          text: json.error || "Unable to save legal document.",
        });
        return;
      }

      const saved = json.document;
      setDocuments((prev) => {
        const updated = editingId
          ? prev.map((d) => (d.id === saved.id ? saved : d))
          : [...prev, saved];
        return [...updated].sort((a, b) => a.sortOrder - b.sortOrder);
      });
      setFormOpen(false);
      setEditingId(null);
      setFeedback({
        type: "ok",
        text: editingId
          ? "Legal document updated."
          : "Legal document added and live on /legal-documents.",
      });
      router.refresh();
    } catch {
      setFeedback({ type: "err", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (doc: LegalDocumentDTO) => {
    if (!canWrite || busyId) return;
    setBusyId(doc.id);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/legal-documents/${doc.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !doc.isPublished }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        document?: LegalDocumentDTO;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.document) {
        setFeedback({
          type: "err",
          text: json.error || "Could not update status.",
        });
        return;
      }
      setDocuments((prev) =>
        prev.map((item) => (item.id === doc.id ? json.document! : item))
      );
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (doc: LegalDocumentDTO) => {
    if (!canWrite || busyId) return;
    if (!window.confirm(`Delete "${doc.title}"? This cannot be undone.`)) return;
    setBusyId(doc.id);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/legal-documents/${doc.id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback({
          type: "err",
          text: json.error || "Could not delete document.",
        });
        return;
      }
      setDocuments((prev) => prev.filter((item) => item.id !== doc.id));
      setFeedback({ type: "ok", text: "Legal document removed." });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Legal Documents"
      subtitle="Upload company registration, VAT/PAN, TAAN, NMA, and tourism license certificate scans shown on /legal-documents."
      actions={
        canWrite ? (
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 rounded-[10px] bg-[#f7841e] hover:bg-[#de7110] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Certificate</span>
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

        {/* Create / Edit Certificate Form */}
        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="rounded-[14px] border border-[#e2dfd7] bg-white p-6 shadow-xs space-y-5"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-100">
              <h2 className="font-heading text-xl font-bold text-[#102019]">
                {editingId ? "Edit Legal Document" : "Add Legal Document"}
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
              {/* Left: Certificate Image Upload + Preview */}
              <div className="lg:col-span-5 space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4e5e56]">
                  Certificate Scan / Image *
                </label>

                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px] border-2 border-dashed border-stone-300 bg-[#f7f6f2] flex items-center justify-center p-2">
                  {form.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={form.imageUrl}
                      alt={form.title || "Certificate preview"}
                      className="h-full w-full object-contain rounded-[8px]"
                    />
                  ) : (
                    <div className="text-center space-y-2 p-4">
                      <FileCheck2 className="w-8 h-8 mx-auto text-stone-400" />
                      <p className="text-xs font-medium text-[#4e5e56]">
                        Upload JPG, PNG, or WebP scan (max 5 MB)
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
                        ? "Replace Scan"
                        : "Upload Scan"}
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

              {/* Right: Certificate Metadata Fields */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                    Document Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. VAT / PAN Registration"
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    className="rounded-none w-full rounded-[10px] border border-stone-300 px-3.5 py-2.5 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                    Issuing Authority
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Office of the Company Registrar"
                    value={form.authority}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, authority: e.target.value }))
                    }
                    className="rounded-none w-full rounded-[10px] border border-stone-300 px-3.5 py-2.5 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                    Registration Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 58177/068/069"
                    value={form.regNumber}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, regNumber: e.target.value }))
                    }
                    className="rounded-none w-full rounded-[10px] border border-stone-300 px-3.5 py-2.5 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#4e5e56] mb-1.5">
                    Short Description (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Brief note about what this registration covers..."
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    className="rounded-none w-full rounded-[10px] border border-stone-300 px-3.5 py-2 text-sm text-[#102019] focus:border-[#f7841e] focus:outline-none"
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
                    <span>Show on public Legal Documents page</span>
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
                <span>{editingId ? "Save Changes" : "Publish Certificate"}</span>
              </button>
            </div>
          </form>
        )}

        {/* Certificates Grid */}
        {documents.length === 0 ? (
          <div className="rounded-[14px] border border-dashed border-stone-300 bg-white p-12 text-center space-y-3">
            <FileCheck2 className="w-10 h-10 mx-auto text-stone-400" />
            <h3 className="font-heading text-xl font-bold text-[#102019]">
              No legal document scans uploaded yet
            </h3>
            <p className="text-sm text-[#4e5e56] max-w-md mx-auto">
              Upload scans of your Company Registration, VAT/PAN Certificate, Tourism License, NTB, TAAN, or NMA certificates to display them cleanly on the public page.
            </p>
            {canWrite && (
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#f7841e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#de7110] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Certificate</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {documents.map((doc) => (
              <article
                key={doc.id}
                className="rounded-[14px] border border-[#e2dfd7] bg-white overflow-hidden shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full bg-[#f7f6f2] border-b border-stone-100 p-3 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={doc.imageUrl}
                      alt={doc.title}
                      className="h-full w-full object-contain rounded-[8px]"
                    />
                    <span
                      className={`absolute top-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        doc.isPublished
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-stone-200 text-stone-700"
                      }`}
                    >
                      {doc.isPublished ? "Published" : "Hidden"}
                    </span>
                  </div>

                  <div className="p-4 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#f7841e]">
                      <span className="truncate">
                        {doc.authority || "Official Certificate"}
                      </span>
                      <span className="text-[#4e5e56] tabular-nums shrink-0">
                        #{doc.sortOrder}
                      </span>
                    </div>
                    <h3 className="font-heading text-lg font-bold text-[#102019]">
                      {doc.title}
                    </h3>
                    {doc.regNumber && (
                      <p className="text-xs font-medium text-[#4e5e56]">
                        Reg. No: {doc.regNumber}
                      </p>
                    )}
                    {doc.description && (
                      <p className="text-xs text-[#4e5e56] line-clamp-2 pt-1">
                        {doc.description}
                      </p>
                    )}
                  </div>
                </div>

                {canWrite && (
                  <div className="px-4 py-3 border-t border-stone-100 bg-[#f7f6f2] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openEditForm(doc)}
                      className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#e2dfd7] bg-white px-3 py-1.5 text-xs font-semibold text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busyId === doc.id}
                        onClick={() => handleTogglePublished(doc)}
                        title={doc.isPublished ? "Hide from site" : "Publish to site"}
                        className="inline-flex items-center gap-1 rounded-[8px] border border-[#e2dfd7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#4e5e56] hover:border-stone-400 cursor-pointer"
                      >
                        {doc.isPublished ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                        <span>{doc.isPublished ? "Hide" : "Publish"}</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyId === doc.id}
                        onClick={() => handleDelete(doc)}
                        aria-label={`Delete ${doc.title}`}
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
