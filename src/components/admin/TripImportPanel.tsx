"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardPaste,
  Eraser,
  Sparkles,
} from "lucide-react";

export interface ImportFeedback {
  applied: boolean;
  summary: string;
  missingRequired: string[];
  reviewFlags: string[];
  unmatched: string[];
  warnings: string[];
}

export default function TripImportPanel({
  canWrite,
  defaultOpen = true,
  onApply,
}: {
  canWrite: boolean;
  defaultOpen?: boolean;
  onApply: (raw: string) => ImportFeedback;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [raw, setRaw] = useState("");
  const [fb, setFb] = useState<ImportFeedback | null>(null);

  const run = () => {
    if (!raw.trim()) return;
    setFb(onApply(raw));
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
            Import from ChatGPT
          </span>
          <span className="rounded-full bg-[#f2efe9] px-2.5 py-0.5 text-[11px] font-medium text-[#4e5e56]">
            paste tagged text → auto-fills every tab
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
          <p className="text-xs text-[#4e5e56]">
            Paste the tagged output ChatGPT produced from the client PDF (using{" "}
            <code className="rounded bg-[#f2efe9] px-1 py-0.5 font-mono text-[11px]">
              docs/trip-import/MASTER_PROMPT.md
            </code>
            ). It fills all 8 tabs. <strong>Nothing is published</strong> —
            review each tab, then Save as Draft.
          </p>
          <textarea
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            disabled={!canWrite}
            rows={8}
            placeholder={"[[NAME]]...[[/NAME]]\n[[OVERVIEW]]...[[/OVERVIEW]]\n[[STAGE]]...[[/STAGE]]\n..."}
            className="w-full rounded-xl border border-[#e2dfd7] bg-white px-3 py-2.5 font-mono text-xs text-[#102019] outline-none focus:border-[#f7841e]"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={run}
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
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2dfd7] bg-white px-3.5 py-2 text-sm font-medium text-[#102019] hover:border-[#f7841e] cursor-pointer"
            >
              <Eraser className="h-4 w-4" />
              <span>Clear</span>
            </button>
          </div>

          {fb && (
            <div className="space-y-3 pt-1">
              <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{fb.summary}</span>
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
                    Review flags ({fb.reviewFlags.length + fb.warnings.length}) — verify these:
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
