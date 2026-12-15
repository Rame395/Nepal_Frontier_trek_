"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  FileText,
  FileUp,
  History,
  KeyRound,
  Loader2,
  Mountain,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import {
  BOT_TONE_PRESETS,
  type BotToneId,
} from "@/lib/trip-import/botTonePresets";
import type { ReadinessCheckItem } from "@/lib/trip-import/factChecker";
import type { BotMaskedSettings } from "@/lib/trip-import/botConfig";
import AdminShell, { type AdminIdentityDTO } from "./AdminShell";

type BotContentType = "trip" | "guide" | "journal";
type DuplicatePolicy = "update_draft" | "skip" | "create_new";

interface StudioQueueItem {
  id: string;
  label: string;
  contentType: BotContentType;
  file?: File;
  url?: string;
  status: "queued" | "running" | "done" | "skipped" | "error";
  action?: "created" | "updated" | "skipped";
  reason?: string;
  createdId?: string;
  createdName?: string;
  createdSlug?: string;
  editHref?: string;
  readinessScore?: number;
  readinessChecks?: ReadinessCheckItem[];
  missingRequired?: string[];
  reviewFlags?: string[];
  warnings?: string[];
  linkedGuidesCount?: number;
  linkedImagesCount?: number;
  error?: string;
  expanded?: boolean;
}

interface StudioHistoryEntry {
  id: string;
  timestamp: string;
  contentType: BotContentType;
  name: string;
  slug: string;
  action: "created" | "updated" | "skipped";
  readinessScore: number;
  editHref: string;
}

const HISTORY_STORAGE_KEY = "kushals_bot_v3_history";
const HISTORY_EVENT = "kushals-bot-history-change";
const MAX_HISTORY = 20;

const subscribeHistory = (cb: () => void) => {
  window.addEventListener(HISTORY_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(HISTORY_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};

const getHistorySnapshot = () => {
  try {
    return window.localStorage.getItem(HISTORY_STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
};

const getServerHistorySnapshot = () => "[]";

function pushHistoryEntry(entry: StudioHistoryEntry) {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY) ?? "[]";
    const parsed = JSON.parse(raw) as StudioHistoryEntry[];
    const prev = Array.isArray(parsed) ? parsed : [];
    const next = [entry, ...prev].slice(0, MAX_HISTORY);
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(HISTORY_EVENT));
  } catch {}
}

function clearHistoryEntries() {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, "[]");
    window.dispatchEvent(new Event(HISTORY_EVENT));
  } catch {}
}

function readinessBadgeClass(score: number): string {
  if (score >= 85) return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (score >= 60) return "border-amber-200 bg-amber-50 text-amber-800";
  return "border-rose-200 bg-rose-50 text-rose-700";
}

export default function AdminBotStudioClient({
  admin,
  permissions,
  canWriteTrips,
  canWriteJournal,
  hasGeminiKey,
  hasOpenAiFallback,
  initialBotSettings,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  canWriteTrips: boolean;
  canWriteJournal: boolean;
  hasGeminiKey: boolean;
  hasOpenAiFallback: boolean;
  initialBotSettings: BotMaskedSettings;
}) {
  const defaultType: BotContentType = canWriteTrips ? "trip" : "journal";
  const [botSettings, setBotSettings] = useState<BotMaskedSettings>(initialBotSettings);
  const [keysPanelOpen, setKeysPanelOpen] = useState(
    !hasGeminiKey
  );
  const [geminiKeysInput, setGeminiKeysInput] = useState("");
  const [openaiKeyInput, setOpenaiKeyInput] = useState("");
  const [selectedModel, setSelectedModel] = useState(
    initialBotSettings.geminiModel || "gemini-2.5-flash"
  );
  const [savingKeys, setSavingKeys] = useState(false);
  const [testingKey, setTestingKey] = useState(false);
  const [keyStatusMsg, setKeyStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [contentType, setContentType] = useState<BotContentType>(defaultType);
  const [tone, setTone] = useState<BotToneId>("editorial");
  const [customTone, setCustomTone] = useState("");
  const [duplicatePolicy, setDuplicatePolicy] =
    useState<DuplicatePolicy>("update_draft");
  const [autoLinkMedia, setAutoLinkMedia] = useState(true);
  const [autoLinkGuides, setAutoLinkGuides] = useState(true);

  const [urlLines, setUrlLines] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [queue, setQueue] = useState<StudioQueueItem[]>([]);
  const [queueNotice, setQueueNotice] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const rawHistory = useSyncExternalStore(
    subscribeHistory,
    getHistorySnapshot,
    getServerHistorySnapshot
  );
  const history: StudioHistoryEntry[] = (() => {
    try {
      const parsed = JSON.parse(rawHistory);
      return Array.isArray(parsed) ? (parsed as StudioHistoryEntry[]) : [];
    } catch {
      return [];
    }
  })();

  const addFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const valid = Array.from(files).filter((f) =>
        /\.(pdf|docx)$/i.test(f.name)
      );
      if (valid.length === 0) {
        setQueueNotice("Only .pdf and .docx files are supported.");
        return;
      }

      const existingKeys = new Set(
        queue
          .filter((q) => q.file)
          .map((q) => `${q.file!.name.toLowerCase()}::${q.file!.size}::${q.contentType}`)
      );

      const next: StudioQueueItem[] = [];
      let skippedDup = 0;
      for (let idx = 0; idx < valid.length; idx++) {
        const f = valid[idx];
        const key = `${f.name.toLowerCase()}::${f.size}::${contentType}`;
        if (existingKeys.has(key)) {
          skippedDup += 1;
          continue;
        }
        existingKeys.add(key);
        next.push({
          id: `file-${Date.now()}-${idx}-${f.name}`,
          label: f.name,
          contentType,
          file: f,
          status: "queued",
        });
      }

      if (next.length > 0) {
        setQueue((prev) => [...prev, ...next]);
      }
      setQueueNotice(
        skippedDup > 0
          ? `Pre-flight guardrail: skipped ${skippedDup} duplicate file(s) already in queue.`
          : null
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    [contentType, queue]
  );

  const addUrls = () => {
    const urls = urlLines
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => /^https?:\/\//i.test(l));
    if (urls.length === 0) return;

    const existingUrls = new Set(
      queue
        .filter((q) => q.url)
        .map((q) => `${q.url!.toLowerCase()}::${q.contentType}`)
    );

    const next: StudioQueueItem[] = [];
    let skippedDup = 0;
    for (let idx = 0; idx < urls.length; idx++) {
      const u = urls[idx];
      const key = `${u.toLowerCase()}::${contentType}`;
      if (existingUrls.has(key)) {
        skippedDup += 1;
        continue;
      }
      existingUrls.add(key);
      next.push({
        id: `url-${Date.now()}-${idx}`,
        label: u,
        contentType,
        url: u,
        status: "queued",
      });
    }

    if (next.length > 0) {
      setQueue((prev) => [...prev, ...next]);
    }
    setQueueNotice(
      skippedDup > 0
        ? `Pre-flight guardrail: skipped ${skippedDup} duplicate URL(s) already in queue.`
        : null
    );
    setUrlLines("");
  };

  const processItems = async (targetStatuses: Array<StudioQueueItem["status"]>) => {
    if (running) return;
    const candidates = queue.filter((item) =>
      targetStatuses.includes(item.status)
    );
    if (candidates.length === 0) return;

    pausedRef.current = false;
    setPaused(false);
    setRunning(true);

    for (const item of candidates) {
      if (pausedRef.current) break;

      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? { ...q, status: "running", error: undefined }
            : q
        )
      );

      try {
        let res: Response;
        if (item.file) {
          const fd = new FormData();
          fd.append("file", item.file);
          fd.append("contentType", item.contentType);
          fd.append("tone", tone);
          if (customTone.trim()) fd.append("customTone", customTone.trim());
          fd.append("duplicatePolicy", duplicatePolicy);
          fd.append("autoLinkMedia", String(autoLinkMedia));
          fd.append("autoLinkGuides", String(autoLinkGuides));
          fd.append("mode", "create_draft");
          res = await authFetch("/api/admin/trips/bot-import", {
            method: "POST",
            body: fd,
          });
        } else {
          res = await authFetch("/api/admin/trips/bot-import", {
            method: "POST",
            body: JSON.stringify({
              url: item.url,
              contentType: item.contentType,
              tone,
              customTone: customTone.trim(),
              duplicatePolicy,
              autoLinkMedia,
              autoLinkGuides,
              mode: "create_draft",
            }),
          });
        }

        const json = (await res.json()) as {
          ok?: boolean;
          error?: string;
          action?: "created" | "updated" | "skipped";
          reason?: string;
          created?: { id: string; name: string; slug: string };
          editHref?: string;
          readinessScore?: number;
          readinessChecks?: ReadinessCheckItem[];
          missingRequired?: string[];
          reviewFlags?: string[];
          warnings?: string[];
          linkedGuidesCount?: number;
          linkedImagesCount?: number;
        };

        if (!res.ok || !json.ok || !json.created) {
          setQueue((prev) =>
            prev.map((q) =>
              q.id === item.id
                ? { ...q, status: "error", error: json.error || "Import failed" }
                : q
            )
          );
          continue;
        }

        const finalStatus = json.action === "skipped" ? "skipped" : "done";
        const editHref = json.editHref || `/admin/trips/${json.created.id}`;

        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? {
                  ...q,
                  status: finalStatus,
                  action: json.action ?? "created",
                  reason: json.reason,
                  createdId: json.created!.id,
                  createdName: json.created!.name,
                  createdSlug: json.created!.slug,
                  editHref,
                  readinessScore: json.readinessScore ?? 0,
                  readinessChecks: json.readinessChecks ?? [],
                  missingRequired: json.missingRequired ?? [],
                  reviewFlags: json.reviewFlags ?? [],
                  warnings: json.warnings ?? [],
                  linkedGuidesCount: json.linkedGuidesCount ?? 0,
                  linkedImagesCount: json.linkedImagesCount ?? 0,
                }
              : q
          )
        );

        pushHistoryEntry({
          id: `${json.created.id}-${Date.now()}`,
          timestamp: new Date().toISOString(),
          contentType: item.contentType,
          name: json.created.name,
          slug: json.created.slug,
          action: json.action ?? "created",
          readinessScore: json.readinessScore ?? 0,
          editHref,
        });
      } catch {
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? { ...q, status: "error", error: "Network error during extraction" }
              : q
          )
        );
      }
    }

    setRunning(false);
  };

  const togglePause = () => {
    const next = !paused;
    pausedRef.current = next;
    setPaused(next);
  };

  const exportSignOffReport = () => {
    const completed = queue.filter(
      (q) => q.status === "done" || q.status === "skipped"
    );
    if (completed.length === 0) return;

    const lines: string[] = [
      "# KUSHAL'S BOT — Client Content Sign-Off Report",
      `Generated: ${new Date().toLocaleString()}`,
      `Total Processed: ${completed.length}`,
      "",
    ];

    for (const item of completed) {
      lines.push(
        `## ${item.createdName || item.label} (${item.contentType.toUpperCase()})`
      );
      lines.push(`- Status: ${item.action ?? item.status}`);
      if (item.createdSlug) lines.push(`- Slug: \`/${item.createdSlug}\``);
      lines.push(`- Readiness Score: ${item.readinessScore ?? 0}%`);
      if (item.missingRequired && item.missingRequired.length > 0) {
        lines.push(
          `- Needs Client / Admin Input: ${item.missingRequired.join(", ")}`
        );
      }
      if (item.reviewFlags && item.reviewFlags.length > 0) {
        lines.push("- Fact-Check Notes:");
        for (const f of item.reviewFlags) lines.push(`  - ${f}`);
      }
      lines.push("");
    }

    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kushals-bot-signoff-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const effectiveGeminiReady =
    botSettings.geminiKeysMasked.length > 0 || botSettings.hasEnvGeminiKey || hasGeminiKey;
  const effectiveOpenAiReady =
    botSettings.hasOpenAiKey || botSettings.hasEnvOpenAiKey || hasOpenAiFallback;

  const handleSaveKeys = async (clearGemini = false) => {
    setSavingKeys(true);
    setKeyStatusMsg(null);
    try {
      const res = await authFetch("/api/admin/bot/settings", {
        method: "POST",
        body: JSON.stringify({
          action: "save",
          geminiKeysText: clearGemini ? "" : geminiKeysInput,
          clearGeminiKeys: clearGemini,
          openaiKey: openaiKeyInput.trim() || undefined,
          geminiModel: selectedModel,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        settings?: BotMaskedSettings;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.settings) {
        setKeyStatusMsg({
          type: "err",
          text: json.error || "Could not save AI keys.",
        });
        return;
      }
      setBotSettings(json.settings);
      setGeminiKeysInput("");
      setOpenaiKeyInput("");
      setKeyStatusMsg({
        type: "ok",
        text: clearGemini
          ? "Cleared UI-saved Gemini keys (using .env if present)."
          : "Encrypted & saved AI keys + model preference.",
      });
    } finally {
      setSavingKeys(false);
    }
  };

  const handleTestKey = async () => {
    setTestingKey(true);
    setKeyStatusMsg(null);
    try {
      const firstPasted = geminiKeysInput
        .split(/[\r\n,]+/)
        .map((s) => s.trim())
        .find(Boolean);
      const res = await authFetch("/api/admin/bot/settings", {
        method: "POST",
        body: JSON.stringify({
          action: "test",
          testKey: firstPasted || undefined,
          geminiModel: selectedModel,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      setKeyStatusMsg({
        type: json.ok ? "ok" : "err",
        text: json.ok
          ? json.message || "Key is active!"
          : json.error || "Key test failed.",
      });
    } finally {
      setTestingKey(false);
    }
  };

  const pendingCount = queue.filter((q) => q.status === "queued").length;
  const failedCount = queue.filter((q) => q.status === "error").length;
  const doneCount = queue.filter(
    (q) => q.status === "done" || q.status === "skipped"
  ).length;

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="KUSHAL'S BOT Studio"
      subtitle="Bulk AI content migration & SEO workstation: ingest PDFs, Word (.docx) brochures, or web URLs into verified Drafts."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setKeysPanelOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e2dfd7] bg-white px-3 py-1 text-xs font-semibold text-[#102019] hover:border-[#f7841e] cursor-pointer"
          >
            <KeyRound className="h-3.5 w-3.5 text-[#f7841e]" />
            <span>AI Keys &amp; Quota</span>
          </button>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              effectiveGeminiReady
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>
              {effectiveGeminiReady ? "Gemini Engine Ready" : "Missing GEMINI_API_KEY"}
            </span>
          </span>
          {effectiveOpenAiReady && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#e2dfd7] bg-white px-3 py-1 text-xs font-medium text-[#4e5e56]">
              OpenAI Failover Active
            </span>
          )}
        </div>
      }
    >
      {/* AI Keys & Multi-Key Rotation Manager */}
      {keysPanelOpen && (
        <section className="rounded-2xl border border-[#e2dfd7] bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eae6dd] pb-3">
            <div>
              <h2 className="font-heading text-base font-bold text-[#102019]">
                AI Keys &amp; Quota Manager
              </h2>
              <p className="text-xs text-[#4e5e56]">
                Paste 1 or multiple Gemini API keys (one per line). If a key hits its daily quota, the bot automatically rotates to the next key.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              {botSettings.geminiKeysMasked.map((m, idx) => (
                <span
                  key={`${m}-${idx}`}
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono font-semibold text-emerald-800"
                >
                  UI Key #{idx + 1}: {m}
                </span>
              ))}
              {botSettings.hasEnvGeminiKey && (
                <span className="rounded-full border border-[#e2dfd7] bg-[#faf8f4] px-2.5 py-0.5 font-semibold text-[#4e5e56]">
                  .env Backup Active
                </span>
              )}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#102019]">
                Gemini API Key(s) — one per line
              </label>
              <textarea
                rows={3}
                value={geminiKeysInput}
                onChange={(e) => setGeminiKeysInput(e.target.value)}
                placeholder={"AIzaSy... (Key 1)\nAIzaSy... (Optional Backup Key 2)"}
                className="w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] p-2.5 font-mono text-xs text-[#102019] focus:border-[#f7841e] focus:outline-none"
              />
            </div>
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#102019]">
                  Preferred Gemini Model
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2 text-xs text-[#102019] focus:border-[#f7841e] focus:outline-none"
                >
                  <option value="gemini-2.5-flash">
                    gemini-2.5-flash (Best Quality &amp; Accuracy)
                  </option>
                  <option value="gemini-3.5-flash-lite">
                    gemini-3.5-flash-lite (Fast &amp; High Free Quota)
                  </option>
                  <option value="gemini-2.5-pro">
                    gemini-2.5-pro (Heavy Reasoning)
                  </option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#102019]">
                  Optional OpenAI Fallback Key (DOCX / URLs)
                </label>
                <input
                  type="password"
                  value={openaiKeyInput}
                  onChange={(e) => setOpenaiKeyInput(e.target.value)}
                  placeholder={
                    botSettings.openaiKeyMasked
                      ? `Saved: ${botSettings.openaiKeyMasked}`
                      : "sk-..."
                  }
                  className="w-full rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3 py-2 font-mono text-xs text-[#102019] focus:border-[#f7841e] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {keyStatusMsg && (
            <div
              className={`rounded-xl border px-3.5 py-2 text-xs font-medium ${
                keyStatusMsg.type === "ok"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-800"
              }`}
            >
              {keyStatusMsg.text}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={savingKeys}
                onClick={() => void handleSaveKeys(false)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#f7841e] hover:bg-[#de7110] disabled:opacity-50 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                {savingKeys ? "Saving..." : "Save Keys & Model"}
              </button>
              <button
                type="button"
                disabled={testingKey}
                onClick={() => void handleTestKey()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2dfd7] bg-white hover:border-[#f7841e] disabled:opacity-50 px-4 py-2 text-xs font-semibold text-[#102019] cursor-pointer"
              >
                {testingKey ? "Testing..." : "Test Key & Quota"}
              </button>
            </div>
            {botSettings.geminiKeysMasked.length > 0 && (
              <button
                type="button"
                disabled={savingKeys}
                onClick={() => void handleSaveKeys(true)}
                className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
              >
                Clear UI-Saved Keys
              </button>
            )}
          </div>
        </section>
      )}

      {/* Content Type Tabs */}
      <section className="rounded-2xl border border-[#e2dfd7] bg-white p-5 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eae6dd] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {canWriteTrips && (
              <>
                <button
                  type="button"
                  onClick={() => setContentType("trip")}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    contentType === "trip"
                      ? "bg-[#102019] text-white"
                      : "border border-[#e2dfd7] bg-[#faf8f4] text-[#4e5e56] hover:border-[#f7841e]"
                  }`}
                >
                  <Mountain className="h-4 w-4" />
                  <span>Trips &amp; Expeditions</span>
                </button>
                <button
                  type="button"
                  onClick={() => setContentType("guide")}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    contentType === "guide"
                      ? "bg-[#102019] text-white"
                      : "border border-[#e2dfd7] bg-[#faf8f4] text-[#4e5e56] hover:border-[#f7841e]"
                  }`}
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Travel Guides</span>
                </button>
              </>
            )}
            {canWriteJournal && (
              <button
                type="button"
                onClick={() => setContentType("journal")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  contentType === "journal"
                    ? "bg-[#102019] text-white"
                    : "border border-[#e2dfd7] bg-[#faf8f4] text-[#4e5e56] hover:border-[#f7841e]"
                }`}
              >
                <FileText className="h-4 w-4" />
                <span>Blog / Journal</span>
              </button>
            )}
          </div>

          <span className="text-xs text-[#4e5e56]">
            New files added below will be queued as{" "}
            <strong className="text-[#102019] uppercase">{contentType}</strong> drafts
          </span>
        </div>

        {/* Step 1: Dropzone & URLs */}
        {queueNotice && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900">
            <span>{queueNotice}</span>
            <button
              type="button"
              onClick={() => setQueueNotice(null)}
              className="text-amber-700 hover:text-amber-950 font-semibold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
        <div className="grid gap-4 lg:grid-cols-2">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              addFiles(e.dataTransfer.files);
            }}
            className={`rounded-2xl border-2 border-dashed p-5 transition-colors flex flex-col justify-between gap-3 ${
              dragOver
                ? "border-[#f7841e] bg-[#fff7ef]"
                : "border-[#d8d0c3] bg-[#faf8f4]"
            }`}
          >
            <div className="space-y-1">
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#102019]">
                <FileUp className="h-4 w-4 text-[#f7841e]" />
                <span>1. Drag &amp; Drop PDFs or Word (.docx) Files</span>
              </p>
              <p className="text-xs text-[#4e5e56]">
                Supports client itineraries with pricing, scanned brochures, and Google Docs / Word Online exports (up to 15 MB each).
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              disabled={running}
              onChange={(e) => addFiles(e.target.files)}
              className="block w-full text-xs text-[#4e5e56] file:mr-3 file:rounded-xl file:border-0 file:bg-[#f7841e] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#de7110] cursor-pointer"
            />
          </div>

          <div className="rounded-2xl border border-[#e2dfd7] bg-[#faf8f4] p-5 space-y-2.5">
            <p className="text-sm font-semibold text-[#102019]">
              Or Queue Old Website URLs (One Per Line)
            </p>
            <textarea
              rows={3}
              value={urlLines}
              disabled={running}
              onChange={(e) => setUrlLines(e.target.value)}
              placeholder={"https://client-old-site.com/everest-base-camp\nhttps://client-old-site.com/annapurna-circuit"}
              className="w-full rounded-xl border border-[#e2dfd7] bg-white px-3 py-2 text-xs text-[#102019] outline-none focus:border-[#f7841e]"
            />
            <button
              type="button"
              disabled={running || !urlLines.trim()}
              onClick={addUrls}
              className="rounded-xl border border-[#e2dfd7] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#102019] hover:border-[#f7841e] disabled:opacity-50 cursor-pointer"
            >
              + Add URLs to Queue
            </button>
          </div>
        </div>

        {/* Step 2: Settings */}
        <div className="grid gap-4 md:grid-cols-3 rounded-xl border border-[#e2dfd7] bg-[#faf8f4] p-4">
          <div>
            <label className="block text-xs font-semibold text-[#102019] mb-1">
              Brand Writing Tone
            </label>
            <select
              value={tone}
              disabled={running}
              onChange={(e) => setTone(e.target.value as BotToneId)}
              className="w-full rounded-xl border border-[#e2dfd7] bg-white px-3 py-2 text-xs font-medium text-[#102019] outline-none focus:border-[#f7841e]"
            >
              {BOT_TONE_PRESETS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
            {tone === "custom" && (
              <input
                type="text"
                value={customTone}
                disabled={running}
                onChange={(e) => setCustomTone(e.target.value)}
                placeholder="Custom client tone instructions..."
                className="mt-2 w-full rounded-xl border border-[#e2dfd7] bg-white px-3 py-1.5 text-xs text-[#102019] outline-none focus:border-[#f7841e]"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#102019] mb-1">
              Duplicate Slug Policy
            </label>
            <select
              value={duplicatePolicy}
              disabled={running}
              onChange={(e) =>
                setDuplicatePolicy(e.target.value as DuplicatePolicy)
              }
              className="w-full rounded-xl border border-[#e2dfd7] bg-white px-3 py-2 text-xs font-medium text-[#102019] outline-none focus:border-[#f7841e]"
            >
              <option value="update_draft">
                Update Existing Draft (Protect Published)
              </option>
              <option value="skip">Skip If Already Exists</option>
              <option value="create_new">Create New Copy (-2, -3)</option>
            </select>
          </div>

          <div className="flex flex-col justify-center gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#102019] cursor-pointer">
              <input
                type="checkbox"
                checked={autoLinkMedia}
                disabled={running}
                onChange={(e) => setAutoLinkMedia(e.target.checked)}
                className="accent-[#f7841e]"
              />
              <span>Auto-link matching Media Library photos</span>
            </label>
            {contentType === "trip" && (
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#102019] cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoLinkGuides}
                  disabled={running}
                  onChange={(e) => setAutoLinkGuides(e.target.checked)}
                  className="accent-[#f7841e]"
                />
                <span>Auto-attach published Travel Guides per stage</span>
              </label>
            )}
          </div>
        </div>
      </section>

      {/* Step 3: Live Queue & Readiness Dashboard */}
      <section className="rounded-2xl border border-[#e2dfd7] bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#102019]">
              Extraction Queue ({queue.length})
            </h2>
            <p className="text-xs text-[#4e5e56]">
              All items save strictly as Drafts so nothing goes live before review.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {running ? (
              <button
                type="button"
                onClick={togglePause}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 cursor-pointer"
              >
                <Pause className="h-3.5 w-3.5" />
                <span>{paused ? "Pausing After Current..." : "Pause Queue"}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={pendingCount === 0}
                onClick={() => void processItems(["queued"])}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#f7841e] hover:bg-[#de7110] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                <span>
                  {paused ? `Resume Queue (${pendingCount})` : `Run Queue (${pendingCount})`}
                </span>
              </button>
            )}

            {!running && failedCount > 0 && (
              <button
                type="button"
                onClick={() => void processItems(["error"])}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Retry Failed ({failedCount})</span>
              </button>
            )}

            {doneCount > 0 && (
              <button
                type="button"
                onClick={exportSignOffReport}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2dfd7] bg-[#faf8f4] px-3.5 py-2 text-xs font-semibold text-[#102019] hover:border-[#f7841e] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Sign-Off Report</span>
              </button>
            )}

            {!running && queue.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  setQueue((prev) => prev.filter((q) => q.status === "queued" || q.status === "error"))
                }
                className="rounded-xl border border-[#e2dfd7] bg-white px-3 py-2 text-xs font-medium text-[#4e5e56] hover:text-[#102019] cursor-pointer"
              >
                Clear Completed
              </button>
            )}
          </div>
        </div>

        {queue.length > 0 ? (
          <div className="divide-y divide-[#eae6dd] rounded-xl border border-[#e2dfd7]">
            {queue.map((item) => (
              <div key={item.id} className="p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#f2efe9] px-2 py-0.5 text-[10px] font-bold uppercase text-[#4e5e56]">
                        {item.contentType}
                      </span>
                      <span className="font-semibold text-sm text-[#102019] truncate">
                        {item.createdName || item.label}
                      </span>
                      {typeof item.readinessScore === "number" && (
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${readinessBadgeClass(
                            item.readinessScore
                          )}`}
                        >
                          {item.readinessScore}% Ready
                        </span>
                      )}
                    </div>

                    {item.status === "done" && (
                      <p className="text-xs text-[#4e5e56]">
                        {item.action === "updated" ? "Updated Draft" : "Created Draft"}
                        {" · "}
                        {item.linkedImagesCount ?? 0} image(s)
                        {item.contentType === "trip"
                          ? ` & ${item.linkedGuidesCount ?? 0} guide(s) auto-linked`
                          : ""}
                        {item.missingRequired && item.missingRequired.length > 0
                          ? ` · Missing: ${item.missingRequired.join(", ")}`
                          : ""}
                      </p>
                    )}

                    {item.status === "skipped" && (
                      <p className="text-xs text-amber-800">{item.reason}</p>
                    )}

                    {item.status === "error" && (
                      <p className="text-xs text-rose-600">{item.error}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.status === "queued" && (
                      <span className="rounded-full bg-[#f2efe9] px-2.5 py-0.5 text-xs font-medium text-[#4e5e56]">
                        Queued
                      </span>
                    )}
                    {item.status === "running" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#fff7ef] px-2.5 py-0.5 text-xs font-semibold text-[#d4660c]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Extracting…
                      </span>
                    )}
                    {(item.status === "done" || item.status === "skipped") &&
                      item.editHref && (
                        <Link
                          href={item.editHref}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Open Editor</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      )}
                    {item.status === "error" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Failed
                      </span>
                    )}

                    {(item.readinessChecks?.length || item.reviewFlags?.length) && (
                      <button
                        type="button"
                        onClick={() =>
                          setQueue((prev) =>
                            prev.map((q) =>
                              q.id === item.id
                                ? { ...q, expanded: !q.expanded }
                                : q
                            )
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-[#e2dfd7] px-2.5 py-1 text-xs font-medium text-[#4e5e56] hover:text-[#102019] cursor-pointer"
                      >
                        {item.expanded ? (
                          <ChevronDown className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" />
                        )}
                        <span>Checklist</span>
                      </button>
                    )}

                    {!running && item.status !== "running" && (
                      <button
                        type="button"
                        onClick={() =>
                          setQueue((prev) => prev.filter((q) => q.id !== item.id))
                        }
                        aria-label="Remove item"
                        className="p-1 text-[#6b665f] hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                {item.expanded && (
                  <div className="rounded-xl border border-[#eae6dd] bg-[#faf8f4] p-3.5 space-y-3 text-xs">
                    {item.readinessChecks && item.readinessChecks.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {item.readinessChecks.map((chk) => (
                          <span
                            key={chk.label}
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-medium ${
                              chk.passed
                                ? "border-emerald-200 bg-white text-emerald-700"
                                : "border-rose-200 bg-white text-rose-700"
                            }`}
                          >
                            <span>{chk.passed ? "✓" : "✕"}</span>
                            <span>{chk.label}</span>
                          </span>
                        ))}
                      </div>
                    )}
                    {item.reviewFlags && item.reviewFlags.length > 0 && (
                      <ul className="list-disc pl-5 space-y-0.5 text-[#4e5e56]">
                        {item.reviewFlags.map((flag, idx) => (
                          <li key={idx}>{flag}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#e2dfd7] py-10 text-center">
            <Sparkles className="mx-auto h-7 w-7 text-[#f7841e]/70" />
            <p className="mt-2 text-sm font-semibold text-[#102019]">
              Queue is empty
            </p>
            <p className="mt-1 text-xs text-[#4e5e56]">
              Drop PDF or Word files above or queue client URLs to generate verified drafts.
            </p>
          </div>
        )}
      </section>

      {/* Persisted Recent Runs */}
      {history.length > 0 && (
        <section className="rounded-2xl border border-[#e2dfd7] bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#102019]">
              <History className="h-4 w-4 text-[#f7841e]" />
              <span>Recent Studio Runs ({history.length})</span>
            </p>
            <button
              type="button"
              onClick={clearHistoryEntries}
              className="text-xs text-[#6b665f] hover:text-rose-600 cursor-pointer"
            >
              Clear History
            </button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {history.slice(0, 6).map((h) => (
              <Link
                key={h.id}
                href={h.editHref}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#eae6dd] bg-[#faf8f4] px-3.5 py-2.5 text-xs hover:border-[#f7841e] transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#102019] truncate">{h.name}</p>
                  <p className="text-[11px] text-[#4e5e56]">
                    {h.contentType} · {h.action} · {h.readinessScore}% Ready
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#f7841e] shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </AdminShell>
  );
}
