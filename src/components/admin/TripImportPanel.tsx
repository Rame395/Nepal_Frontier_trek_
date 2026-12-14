"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardPaste,
  Eraser,
  FileUp,
  Globe,
  Loader2,
  Sparkles,
} from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import {
  BOT_TONE_PRESETS,
  type BotToneId,
} from "@/lib/trip-import/botTonePresets";
import type { ParsedTrip } from "@/lib/trip-import/parseTaggedTrip";

export interface ImportFeedback {
  applied: boolean;
  summary: string;
  readinessScore?: number;
  missingRequired: string[];
  reviewFlags: string[];
  unmatched: string[];
  warnings: string[];
}

export interface BotPreviewPayload {
  trip: ParsedTrip;
  reviewFlags: string[];
  missingRequired: string[];
  warnings: string[];
  linkedGuidesCount?: number;
  linkedImagesCount?: number;
  readinessScore?: number;
}

export default function TripImportPanel({
  canWrite,
  defaultOpen = true,
  onApply,
  onApplyParsed,
}: {
  canWrite: boolean;
  defaultOpen?: boolean;
  onApply: (raw: string) => ImportFeedback;
  onApplyParsed?: (payload: BotPreviewPayload) => ImportFeedback;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [mode, setMode] = useState<"ai" | "tagged">("ai");
  const [file, setFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [tone, setTone] = useState<BotToneId>("editorial");
  const [customTone, setCustomTone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [raw, setRaw] = useState("");
  const [fb, setFb] = useState<ImportFeedback | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const runTagged = () => {
    if (!raw.trim()) return;
    setError(null);
    setFb(onApply(raw));
  };

  const runAiImport = async () => {
    if (!canWrite || loading || !onApplyParsed) return;
    if (!file && !sourceUrl.trim()) {
      setError("Upload a PDF/DOCX file or enter a webpage URL first.");
      return;
    }

    setLoading(true);
    setError(null);
    setFb(null);

    try {
      let res: Response;
      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("tone", tone);
        if (customTone.trim()) formData.append("customTone", customTone.trim());
        formData.append("mode", "preview");
        res = await authFetch("/api/admin/trips/bot-import", {
          method: "POST",
          body: formData,
        });
      } else {
        res = await authFetch("/api/admin/trips/bot-import", {
          method: "POST",
          body: JSON.stringify({
            url: sourceUrl.trim(),
            tone,
            customTone: customTone.trim(),
            mode: "preview",
          }),
        });
      }

      const rawBody = await res.text();
      let json: ({
        ok?: boolean;
        error?: string;
      } & Partial<BotPreviewPayload>) = {};
      try {
        json = JSON.parse(rawBody);
      } catch {
        setError(
          `Server returned non-JSON response (HTTP ${res.status}). If this was a 502/504 gateway timeout, please retry.`
        );
        return;
      }

      if (!res.ok || !json.ok || !json.trip) {
        setError(json.error || `Failed to extract trip content (HTTP ${res.status}).`);
        return;
      }

      setFb(
        onApplyParsed({
          trip: json.trip,
          reviewFlags: json.reviewFlags ?? [],
          missingRequired: json.missingRequired ?? [],
          warnings: json.warnings ?? [],
          linkedGuidesCount: json.linkedGuidesCount ?? 0,
          linkedImagesCount: json.linkedImagesCount ?? 0,
          readinessScore: json.readinessScore,
        })
      );
    } catch {
      setError("Network error while extracting trip content.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[#f7841e]/40 bg-gradient-to-br from-[#fff7ef] to-white shadow-xs">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 cursor-pointer"
      >
        <span className="flex items-center gap-2.5 flex-wrap text-left">
          <Sparkles className="h-5 w-5 text-[#f7841e] shrink-0" />
          <span className="text-sm font-semibold text-[#102019]">
            KUSHAL&apos;S BOT
          </span>
          <span className="rounded-full bg-[#f2efe9] px-2.5 py-0.5 text-[11px] font-medium text-[#4e5e56]">
            PDF / DOCX / URL → AI auto-fills every tab + links media &amp; guides
          </span>
        </span>
        {open ? (
          <ChevronDown className="h-4 w-4 text-[#4e5e56] shrink-0" />
        ) : (
          <ChevronRight className="h-4 w-4 text-[#4e5e56] shrink-0" />
        )}
      </button>

      {open && (
        <div className="space-y-4 px-5 pb-5">
          {/* Mode Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f7841e]/15 pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode("ai");
                  setError(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === "ai"
                    ? "bg-[#102019] text-white"
                    : "bg-white border border-[#e2dfd7] text-[#4e5e56] hover:border-[#f7841e]"
                }`}
              >
                <FileUp className="h-3.5 w-3.5" />
                <span>AI Auto-Import (PDF / DOCX / URL)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("tagged");
                  setError(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === "tagged"
                    ? "bg-[#102019] text-white"
                    : "bg-white border border-[#e2dfd7] text-[#4e5e56] hover:border-[#f7841e]"
                }`}
              >
                <ClipboardPaste className="h-3.5 w-3.5" />
                <span>Paste Tagged Text</span>
              </button>
            </div>
            <Link
              href="/admin/bot"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#f7841e] hover:text-[#de7110]"
            >
              <span>Open Batch Studio</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {mode === "ai" ? (
            <div className="space-y-3.5">
              <div className="grid gap-3 md:grid-cols-2">
                {/* File Drop / Picker */}
                <div className="rounded-xl border border-dashed border-[#d8d0c3] bg-white p-3.5 space-y-2">
                  <label className="block text-xs font-semibold text-[#102019]">
                    Upload Client PDF or Word (.docx)
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    disabled={!canWrite || loading}
                    onChange={(e) => {
                      const picked = e.target.files?.[0] ?? null;
                      setFile(picked);
                      if (picked) setSourceUrl("");
                    }}
                    className="block w-full text-xs text-[#4e5e56] file:mr-3 file:rounded-lg file:border-0 file:bg-[#fff7ef] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#d4660c] hover:file:bg-[#fde9d4] cursor-pointer"
                  />
                  {file && (
                    <p className="text-[11px] text-emerald-700 font-medium truncate">
                      Selected: {file.name} ({Math.round(file.size / 1024)} KB)
                    </p>
                  )}
                </div>

                {/* URL Input */}
                <div className="rounded-xl border border-[#e2dfd7] bg-white p-3.5 space-y-2">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#102019]">
                    <Globe className="h-3.5 w-3.5 text-[#f7841e]" />
                    <span>Or Extract From Existing Trip URL</span>
                  </label>
                  <input
                    type="url"
                    value={sourceUrl}
                    disabled={!canWrite || loading}
                    onChange={(e) => {
                      setSourceUrl(e.target.value);
                      if (e.target.value.trim()) {
                        setFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }
                    }}
                    placeholder="https://example-agency.com/treks/mera-peak"
                    className="w-full rounded-lg border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2 text-xs text-[#102019] outline-none focus:border-[#f7841e]"
                  />
                </div>
              </div>

              {/* Tone Selector */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#102019] mb-1">
                    Brand Writing Tone
                  </label>
                  <select
                    value={tone}
                    disabled={!canWrite || loading}
                    onChange={(e) => setTone(e.target.value as BotToneId)}
                    className="w-full rounded-xl border border-[#e2dfd7] bg-white px-3 py-2 text-xs font-medium text-[#102019] outline-none focus:border-[#f7841e]"
                  >
                    {BOT_TONE_PRESETS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                {tone === "custom" ? (
                  <div>
                    <label className="block text-xs font-semibold text-[#102019] mb-1">
                      Custom Tone Instructions
                    </label>
                    <input
                      type="text"
                      value={customTone}
                      disabled={!canWrite || loading}
                      onChange={(e) => setCustomTone(e.target.value)}
                      placeholder="e.g. Concise Swiss alpine guide style, UK spelling..."
                      className="w-full rounded-xl border border-[#e2dfd7] bg-white px-3 py-2 text-xs text-[#102019] outline-none focus:border-[#f7841e]"
                    />
                  </div>
                ) : (
                  <div className="flex items-end pb-1">
                    <p className="text-[11.5px] text-[#4e5e56]">
                      {BOT_TONE_PRESETS.find((t) => t.id === tone)?.description}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void runAiImport()}
                  disabled={!canWrite || loading || (!file && !sourceUrl.trim())}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#f7841e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#de7110] disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  <span>
                    {loading
                      ? "Extracting & Fact-Checking..."
                      : "Extract & Fill Form"}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setFile(null);
                    setSourceUrl("");
                    setError(null);
                    setFb(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2dfd7] bg-white px-3.5 py-2 text-sm font-medium text-[#102019] hover:border-[#f7841e] cursor-pointer"
                >
                  <Eraser className="h-4 w-4" />
                  <span>Clear</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-[#4e5e56]">
                Paste the tagged output generated using{" "}
                <code className="rounded bg-[#f2efe9] px-1 py-0.5 font-mono text-[11px]">
                  docs/trip-import/MASTER_PROMPT.md
                </code>
                . It fills all 8 tabs as a Draft.
              </p>
              <textarea
                value={raw}
                onChange={(e) => setRaw(e.target.value)}
                disabled={!canWrite}
                rows={7}
                placeholder={
                  "[[NAME]]...[[/NAME]]\n[[OVERVIEW]]...[[/OVERVIEW]]\n[[STAGE]]...[[/STAGE]]\n..."
                }
                className="w-full rounded-xl border border-[#e2dfd7] bg-white px-3 py-2.5 font-mono text-xs text-[#102019] outline-none focus:border-[#f7841e]"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={runTagged}
                  disabled={!canWrite || !raw.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#f7841e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#de7110] disabled:opacity-60 cursor-pointer"
                >
                  <ClipboardPaste className="h-4 w-4" />
                  <span>Parse &amp; fill form</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRaw("");
                    setFb(null);
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2dfd7] bg-white px-3.5 py-2 text-sm font-medium text-[#102019] hover:border-[#f7841e] cursor-pointer"
                >
                  <Eraser className="h-4 w-4" />
                  <span>Clear</span>
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {fb && (
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
                <span className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{fb.summary}</span>
                </span>
                {typeof fb.readinessScore === "number" && (
                  <span className="rounded-full bg-white border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700 tabular-nums">
                    {fb.readinessScore}% Ready
                  </span>
                )}
              </div>

              {fb.missingRequired.length > 0 && (
                <div className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-rose-700">
                    <AlertTriangle className="h-4 w-4" />
                    Required fields still empty — fill before publishing:
                  </p>
                  <ul className="mt-1.5 flex flex-wrap gap-1.5">
                    {fb.missingRequired.map((m) => (
                      <li
                        key={m}
                        className="rounded-full border border-rose-300 bg-white px-2.5 py-0.5 text-xs font-semibold text-rose-700"
                      >
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {fb.unmatched.length > 0 && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-amber-800">
                    <AlertTriangle className="h-4 w-4" />
                    Taxonomy not matched — pick manually (or add in Taxonomy):
                  </p>
                  <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-xs text-amber-900">
                    {fb.unmatched.map((u, i) => (
                      <li key={i}>{u}</li>
                    ))}
                  </ul>
                </div>
              )}

              {(fb.reviewFlags.length > 0 || fb.warnings.length > 0) && (
                <div className="rounded-xl border border-[#e2dfd7] bg-white px-3.5 py-2.5">
                  <p className="text-sm font-semibold text-[#102019]">
                    Fact-Check &amp; Review Flags (
                    {fb.reviewFlags.length + fb.warnings.length}) — verify these:
                  </p>
                  <ul className="mt-1.5 max-h-56 space-y-1 overflow-y-auto pl-5 text-xs text-[#4e5e56] list-disc">
                    {fb.warnings.map((w, i) => (
                      <li key={`w${i}`} className="text-rose-700">
                        {w}
                      </li>
                    ))}
                    {fb.reviewFlags.map((f, i) => (
                      <li key={`f${i}`}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
