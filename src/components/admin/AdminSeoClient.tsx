"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Check,
  Globe,
  Loader2,
  Plus,
  Route,
  Search,
  Share2,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import { HERO_IMAGE_PRESETS } from "@/lib/admin-presets";
import type { PageSeoDTO, SiteSettingDTO } from "@/lib/types";
import AdminShell, { type AdminIdentityDTO } from "./AdminShell";

type SeoTab = "global" | "pages" | "redirects" | "audit";

export interface UrlRedirectDTO {
  id: string;
  sourcePath: string;
  destinationPath: string;
  statusCode: number;
  isActive: boolean;
  note: string | null;
  hitCount: number;
  createdAt: string;
}

export interface SeoAuditItemDTO {
  key: string;
  entityType: "Trip" | "Blog" | "Region" | "Guide";
  title: string;
  publicPath: string;
  editPath: string;
  metaTitle: string | null;
  issues: string[];
}

const CORE_ROUTES: { routePath: string; label: string }[] = [
  { routePath: "/", label: "Homepage" },
  { routePath: "/destinations", label: "Destinations Directory" },
  { routePath: "/treks", label: "Trekking Routes" },
  { routePath: "/expeditions", label: "High-Altitude Expeditions" },
  { routePath: "/journal", label: "Alpine Field Journal" },
  { routePath: "/about", label: "About Us" },
  { routePath: "/process", label: "Planning Process" },
  { routePath: "/archive", label: "Expedition Archive" },
  { routePath: "/contact", label: "Contact & Custom Inquiry" },
];

const INPUT_CLS =
  "w-full rounded-none border border-[#d2cec4] bg-white px-3.5 py-2.5 text-sm text-[#102019] placeholder:text-[#4e5e56]/75 focus:border-[#f7841e] focus:outline-none focus:ring-2 focus:ring-[#f7841e]/15";

const LABEL_CLS =
  "block text-xs font-semibold uppercase tracking-wider text-[#102019] mb-1.5";

function LengthBadge({
  length,
  idealMin,
  idealMax,
}: {
  length: number;
  idealMin: number;
  idealMax: number;
}) {
  const good = length >= idealMin && length <= idealMax;
  const over = length > idealMax;
  return (
    <span
      className={`rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
        good
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : over
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : "border-amber-200 bg-amber-50 text-amber-800"
      }`}
    >
      {length} / {idealMax} chars
    </span>
  );
}

function makeEmptyPageSeo(
  routePath: string,
  pageLabel: string,
  settings: SiteSettingDTO
): PageSeoDTO {
  return {
    routePath,
    pageLabel,
    metaTitle: settings.defaultMetaTitle,
    metaDescription: settings.defaultMetaDescription,
    metaKeywords: ["Nepal trekking", "Himalayan expeditions", settings.siteName],
    ogTitle: "",
    ogDescription: "",
    ogImage: settings.defaultOgImage,
    canonicalUrl: "",
    noIndex: false,
    structuredDataJson: null,
  };
}

export default function AdminSeoClient({
  admin,
  permissions,
  initialSettings,
  initialPageSeos,
  initialRedirects,
  auditItems,
  siteUrl,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  initialSettings: SiteSettingDTO;
  initialPageSeos: PageSeoDTO[];
  initialRedirects: UrlRedirectDTO[];
  auditItems: SeoAuditItemDTO[];
  siteUrl: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<SeoTab>("global");
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Redirect Manager state
  const [redirects, setRedirects] = useState<UrlRedirectDTO[]>(initialRedirects);
  const [redirectForm, setRedirectForm] = useState({
    sourcePath: "",
    destinationPath: "",
    statusCode: 301,
    note: "",
  });

  // SEO Health Audit filter
  const [auditFilter, setAuditFilter] = useState<
    "ALL" | "ISSUES" | "Trip" | "Blog" | "Region" | "Guide"
  >("ISSUES");

  // Global Site SEO & Analytics state (Company & Social live in /admin/company)
  const [settings, setSettings] = useState({
    defaultMetaTitle: initialSettings.defaultMetaTitle,
    defaultMetaDescription: initialSettings.defaultMetaDescription,
    defaultOgImage: initialSettings.defaultOgImage,
    googleSiteVerification: initialSettings.googleSiteVerification ?? "",
    bingSiteVerification: initialSettings.bingSiteVerification ?? "",
    gaMeasurementId: initialSettings.gaMeasurementId ?? "",
    gtmContainerId: initialSettings.gtmContainerId ?? "",
    facebookPixelId: initialSettings.facebookPixelId ?? "",
  });

  // Per-Page SEO state
  const [pageSeoList, setPageSeoList] = useState<PageSeoDTO[]>(initialPageSeos);
  const [selectedRoute, setSelectedRoute] = useState<string>("/");
  const [customRouteDraft, setCustomRouteDraft] = useState("");
  const [pageForm, setPageForm] = useState<PageSeoDTO>(() => {
    const found = initialPageSeos.find((p) => p.routePath === "/");
    return found ?? makeEmptyPageSeo("/", "Homepage", initialSettings);
  });
  const [keywordsDraft, setKeywordsDraft] = useState<string>(() => {
    const found = initialPageSeos.find((p) => p.routePath === "/");
    return (found?.metaKeywords ?? []).join(", ");
  });

  function selectRoute(routePath: string, labelHint?: string) {
    setSelectedRoute(routePath);
    setStatusMsg(null);
    const existing = pageSeoList.find((p) => p.routePath === routePath);
    const knownLabel =
      labelHint ||
      CORE_ROUTES.find((r) => r.routePath === routePath)?.label ||
      existing?.pageLabel ||
      routePath;

    const nextForm =
      existing ?? makeEmptyPageSeo(routePath, knownLabel, initialSettings);
    setPageForm({
      ...nextForm,
      ogTitle: nextForm.ogTitle ?? "",
      ogDescription: nextForm.ogDescription ?? "",
      ogImage: nextForm.ogImage ?? "",
      canonicalUrl: nextForm.canonicalUrl ?? "",
    });
    setKeywordsDraft((nextForm.metaKeywords ?? []).join(", "));
  }

  function addOrOpenCustomRoute() {
    const raw = customRouteDraft.trim();
    if (!raw) return;
    const normalized = raw.startsWith("/") ? raw : `/${raw}`;
    selectRoute(normalized, normalized);
    setCustomRouteDraft("");
  }

  async function saveGlobalSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    try {
      const res = await authFetch("/api/admin/seo", {
        method: "PATCH",
        body: JSON.stringify({
          type: "settings",
          ...settings,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg({
          type: "err",
          text: json.error || "Unable to save global SEO settings.",
        });
        return;
      }
      setStatusMsg({
        type: "ok",
        text: "Saved Global SEO metadata, search verification & analytics settings.",
      });
      router.refresh();
    } catch {
      setStatusMsg({ type: "err", text: "Network error saving settings." });
    } finally {
      setSaving(false);
    }
  }

  async function savePageSeo(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    const parsedKeywords = keywordsDraft
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await authFetch("/api/admin/seo", {
        method: "PATCH",
        body: JSON.stringify({
          type: "pageSeo",
          routePath: pageForm.routePath,
          pageLabel: pageForm.pageLabel,
          metaTitle: pageForm.metaTitle,
          metaDescription: pageForm.metaDescription,
          metaKeywords: parsedKeywords,
          ogTitle: pageForm.ogTitle || null,
          ogDescription: pageForm.ogDescription || null,
          ogImage: pageForm.ogImage || null,
          canonicalUrl: pageForm.canonicalUrl || null,
          noIndex: pageForm.noIndex,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        pageSeo?: PageSeoDTO;
      };
      if (!res.ok || !json.ok || !json.pageSeo) {
        setStatusMsg({
          type: "err",
          text: json.error || "Unable to save page SEO override.",
        });
        return;
      }

      const saved = json.pageSeo;
      setPageSeoList((prev) => {
        const exists = prev.some((p) => p.routePath === saved.routePath);
        return exists
          ? prev.map((p) => (p.routePath === saved.routePath ? saved : p))
          : [...prev, saved];
      });
      setStatusMsg({
        type: "ok",
        text: `Updated metadata override for "${saved.routePath}".`,
      });
      router.refresh();
    } catch {
      setStatusMsg({ type: "err", text: "Network error saving page SEO." });
    } finally {
      setSaving(false);
    }
  }

  async function createRedirectRule(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await authFetch("/api/admin/redirects", {
        method: "POST",
        body: JSON.stringify(redirectForm),
      });
      const json = (await res.json()) as {
        ok: boolean;
        redirect?: UrlRedirectDTO;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.redirect) {
        setStatusMsg({
          type: "err",
          text: json.error || "Unable to create redirect rule.",
        });
        return;
      }
      setRedirects((prev) => [json.redirect!, ...prev]);
      setRedirectForm({ sourcePath: "", destinationPath: "", statusCode: 301, note: "" });
      setStatusMsg({
        type: "ok",
        text: `Redirect ${json.redirect.sourcePath} -> ${json.redirect.destinationPath} (${json.redirect.statusCode}) activated.`,
      });
    } catch {
      setStatusMsg({ type: "err", text: "Network error creating redirect." });
    } finally {
      setSaving(false);
    }
  }

  async function toggleRedirectActive(rule: UrlRedirectDTO) {
    setStatusMsg(null);
    try {
      const res = await authFetch(`/api/admin/redirects/${rule.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !rule.isActive }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        redirect?: UrlRedirectDTO;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.redirect) {
        setStatusMsg({
          type: "err",
          text: json.error || "Unable to update redirect status.",
        });
        return;
      }
      setRedirects((prev) =>
        prev.map((r) => (r.id === rule.id ? json.redirect! : r))
      );
    } catch {
      setStatusMsg({ type: "err", text: "Network error updating redirect." });
    }
  }

  async function deleteRedirectRule(rule: UrlRedirectDTO) {
    setStatusMsg(null);
    try {
      const res = await authFetch(`/api/admin/redirects/${rule.id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg({
          type: "err",
          text: json.error || "Unable to delete redirect rule.",
        });
        return;
      }
      setRedirects((prev) => prev.filter((r) => r.id !== rule.id));
      setStatusMsg({
        type: "ok",
        text: `Deleted redirect rule for ${rule.sourcePath}.`,
      });
    } catch {
      setStatusMsg({ type: "err", text: "Network error deleting redirect." });
    }
  }

  const extraSavedRoutes = pageSeoList.filter(
    (p) => !CORE_ROUTES.some((c) => c.routePath === p.routePath)
  );

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="SEO & Search Command Center"
      subtitle="Control Google Search titles, Search Console verification, GA4 analytics, Organization Knowledge Panel links, and per-page metadata."
      actions={
        <Link
          href="/sitemap.xml"
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2dfd7] bg-white px-4 py-2 text-sm font-medium text-[#f7841e] hover:border-[#f7841e] transition-colors"
        >
          <span>View Sitemap.xml</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      }
    >
      {/* 2-Tab Switcher */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#e2dfd7] pb-4">
        <button
          type="button"
          onClick={() => {
            setTab("global");
            setStatusMsg(null);
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer transition-colors ${
            tab === "global"
              ? "bg-[#f7841e] text-white shadow-xs"
              : "border border-[#e2dfd7] bg-white text-[#4e5e56] hover:border-[#f7841e] hover:text-[#f7841e]"
          }`}
        >
          <Globe className="h-4 w-4" />
          <span>Global SEO, Verification &amp; Analytics</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setTab("pages");
            setStatusMsg(null);
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer transition-colors ${
            tab === "pages"
              ? "bg-[#f7841e] text-white shadow-xs"
              : "border border-[#e2dfd7] bg-white text-[#4e5e56] hover:border-[#f7841e] hover:text-[#f7841e]"
          }`}
        >
          <Search className="h-4 w-4" />
          <span>Per-Page Meta Overrides</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
              tab === "pages"
                ? "bg-white/20 text-white"
                : "bg-[#f2efe9] text-[#4e5e56]"
            }`}
          >
            {pageSeoList.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setTab("redirects");
            setStatusMsg(null);
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer transition-colors ${
            tab === "redirects"
              ? "bg-[#f7841e] text-white shadow-xs"
              : "border border-[#e2dfd7] bg-white text-[#4e5e56] hover:border-[#f7841e] hover:text-[#f7841e]"
          }`}
        >
          <Route className="h-4 w-4" />
          <span>301 / 302 Redirects</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
              tab === "redirects"
                ? "bg-white/20 text-white"
                : "bg-[#f2efe9] text-[#4e5e56]"
            }`}
          >
            {redirects.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setTab("audit");
            setStatusMsg(null);
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer transition-colors ${
            tab === "audit"
              ? "bg-[#f7841e] text-white shadow-xs"
              : "border border-[#e2dfd7] bg-white text-[#4e5e56] hover:border-[#f7841e] hover:text-[#f7841e]"
          }`}
        >
          <Activity className="h-4 w-4" />
          <span>SEO Health Audit</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
              tab === "audit"
                ? "bg-white/20 text-white"
                : "bg-amber-50 text-amber-800"
            }`}
          >
            {auditItems.filter((i) => i.issues.length > 0).length} issues
          </span>
        </button>
      </div>

      {statusMsg && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-3 ${
            statusMsg.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <span>{statusMsg.text}</span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="text-[#4e5e56] hover:text-slate-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* TAB 1: GLOBAL SEO & VERIFICATION */}
      {tab === "global" && (
        <form onSubmit={saveGlobalSettings} className="space-y-6">
          {/* Live Google Search Snippet Preview */}
          <div className="rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#f7841e] flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                Live Google Search Preview (Default Site Snippet)
              </p>
              <LengthBadge
                length={settings.defaultMetaTitle.length}
                idealMin={45}
                idealMax={65}
              />
            </div>
            <div className="rounded-xl border border-[#e2dfd7] bg-[#f7f6f2] p-4 max-w-2xl space-y-1">
              <p className="text-xs text-[#4e5e56] truncate">{siteUrl}</p>
              <p className="text-lg font-medium text-[#1a0dab] leading-snug">
                {settings.defaultMetaTitle || initialSettings.siteName}
              </p>
              <p className="text-sm text-[#4d5156] leading-relaxed line-clamp-2">
                {settings.defaultMetaDescription}
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Default Metadata */}
            <section className="rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs space-y-4">
              <h2 className="font-heading font-bold text-xl text-[#102019] border-b border-[#eae6dd] pb-3">
                Default Global Search Meta
              </h2>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#102019]">
                    Default Meta Title *
                  </label>
                  <LengthBadge
                    length={settings.defaultMetaTitle.length}
                    idealMin={45}
                    idealMax={65}
                  />
                </div>
                <input
                  type="text"
                  required
                  value={settings.defaultMetaTitle}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      defaultMetaTitle: e.target.value,
                    }))
                  }
                  className={INPUT_CLS}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#102019]">
                    Default Meta Description *
                  </label>
                  <LengthBadge
                    length={settings.defaultMetaDescription.length}
                    idealMin={110}
                    idealMax={160}
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  value={settings.defaultMetaDescription}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      defaultMetaDescription: e.target.value,
                    }))
                  }
                  className={INPUT_CLS}
                />
              </div>

              <div>
                <label className={LABEL_CLS}>Default OpenGraph Image</label>
                <input
                  type="text"
                  required
                  value={settings.defaultOgImage}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      defaultOgImage: e.target.value,
                    }))
                  }
                  className={`${INPUT_CLS} font-mono text-xs`}
                />
                <select
                  aria-label="Choose OG image preset"
                  value={
                    HERO_IMAGE_PRESETS.some(
                      (p) => p.url === settings.defaultOgImage
                    )
                      ? settings.defaultOgImage
                      : ""
                  }
                  onChange={(e) => {
                    if (e.target.value) {
                      setSettings((p) => ({
                        ...p,
                        defaultOgImage: e.target.value,
                      }));
                    }
                  }}
                  className="mt-2 w-full rounded-none border border-[#e2dfd7] bg-[#f7f6f2] px-3 py-2 text-xs text-[#102019] focus:border-[#f7841e] focus:outline-none"
                >
                  <option value="">Choose image preset...</option>
                  {HERO_IMAGE_PRESETS.map((p) => (
                    <option key={p.url} value={p.url}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            {/* Search Console & Analytics */}
            <section className="rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs space-y-4">
              <h2 className="font-heading font-bold text-xl text-[#102019] border-b border-[#eae6dd] pb-3">
                Google Verification &amp; Analytics
              </h2>

              <div>
                <label className={LABEL_CLS}>
                  Google Search Console Verification Token
                </label>
                <input
                  type="text"
                  placeholder="google-site-verification meta content code"
                  value={settings.googleSiteVerification}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      googleSiteVerification: e.target.value,
                    }))
                  }
                  className={`${INPUT_CLS} font-mono text-xs`}
                />
              </div>

              <div>
                <label className={LABEL_CLS}>Bing Webmaster Verification</label>
                <input
                  type="text"
                  placeholder="msvalidate.01 token"
                  value={settings.bingSiteVerification}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      bingSiteVerification: e.target.value,
                    }))
                  }
                  className={`${INPUT_CLS} font-mono text-xs`}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLS}>GA4 Measurement ID</label>
                  <input
                    type="text"
                    placeholder="G-XXXXXXXXXX"
                    value={settings.gaMeasurementId}
                    onChange={(e) =>
                      setSettings((p) => ({
                        ...p,
                        gaMeasurementId: e.target.value,
                      }))
                    }
                    className={`${INPUT_CLS} font-mono text-xs`}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>GTM Container ID</label>
                  <input
                    type="text"
                    placeholder="GTM-XXXXXXX"
                    value={settings.gtmContainerId}
                    onChange={(e) =>
                      setSettings((p) => ({
                        ...p,
                        gtmContainerId: e.target.value,
                      }))
                    }
                    className={`${INPUT_CLS} font-mono text-xs`}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLS}>Meta / Facebook Pixel ID</label>
                <input
                  type="text"
                  placeholder="Optional numeric pixel ID"
                  value={settings.facebookPixelId}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      facebookPixelId: e.target.value,
                    }))
                  }
                  className={`${INPUT_CLS} font-mono text-xs`}
                />
              </div>
            </section>
          </div>

          {/* Synced Organization & Social Identity Summary (single source in /admin/company) */}
          <section className="rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eae6dd] pb-3">
              <div className="flex items-center gap-2">
                <Share2 className="h-4 w-4 text-[#f7841e]" />
                <div>
                  <h2 className="font-heading font-bold text-xl text-[#102019]">
                    Synced Organization Schema &amp; Social Profiles
                  </h2>
                  <p className="text-xs text-[#4e5e56]">
                    Managed in one place under Company &amp; Social so contact info
                    and social links stay consistent everywhere.
                  </p>
                </div>
              </div>

              <Link
                href="/admin/company"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#f7841e]/30 bg-[#f7841e]/5 hover:bg-[#f7841e] hover:text-white px-4 py-2 text-xs font-semibold text-[#f7841e] transition-colors"
              >
                <span>Edit in Company &amp; Social</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
              <div className="rounded-xl border border-[#eae6dd] bg-[#f7f6f2] p-3">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#4e5e56]">
                  Agency Name
                </span>
                <span className="mt-0.5 block font-semibold text-[#102019] truncate">
                  {initialSettings.siteName}
                </span>
              </div>
              <div className="rounded-xl border border-[#eae6dd] bg-[#f7f6f2] p-3">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#4e5e56]">
                  Contact Email
                </span>
                <span className="mt-0.5 block font-semibold text-[#102019] truncate">
                  {initialSettings.contactEmail}
                </span>
              </div>
              <div className="rounded-xl border border-[#eae6dd] bg-[#f7f6f2] p-3">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#4e5e56]">
                  Phone / WhatsApp
                </span>
                <span className="mt-0.5 block font-semibold text-[#102019] truncate">
                  {initialSettings.contactPhone}
                </span>
              </div>
              <div className="rounded-xl border border-[#eae6dd] bg-[#f7f6f2] p-3">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#4e5e56]">
                  Office Address
                </span>
                <span className="mt-0.5 block font-semibold text-[#102019] truncate">
                  {initialSettings.officeAddress}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="font-semibold text-[#4e5e56] mr-1">
                Active Schema Channels:
              </span>
              {[
                { label: "Facebook", ok: Boolean(initialSettings.facebookUrl) },
                { label: "Instagram", ok: Boolean(initialSettings.instagramUrl) },
                { label: "TikTok", ok: Boolean(initialSettings.tiktokUrl) },
                { label: "WhatsApp", ok: Boolean(initialSettings.whatsappNumber) },
                { label: "YouTube", ok: Boolean(initialSettings.youtubeUrl) },
                { label: "TripAdvisor", ok: Boolean(initialSettings.tripadvisorUrl) },
              ].map((ch) => (
                <span
                  key={ch.label}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    ch.ok
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-[#e2dfd7] bg-[#f7f6f2] text-[#4e5e56]/75"
                  }`}
                >
                  {ch.label}
                </span>
              ))}
            </div>

            <div className="flex justify-end pt-2 border-t border-[#eae6dd]">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#f7841e] hover:bg-[#de7110] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60 cursor-pointer shadow-xs"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                <span>{saving ? "Saving..." : "Save Global SEO Settings"}</span>
              </button>
            </div>
          </section>
        </form>
      )}

      {/* TAB 2: PER-PAGE META OVERRIDES */}
      {tab === "pages" && (
        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          {/* Route Selector Sidebar */}
          <aside className="rounded-2xl border border-[#e2dfd7] bg-white p-5 shadow-xs space-y-4 self-start">
            <div>
              <h2 className="font-heading font-bold text-lg text-[#102019]">
                Select Route
              </h2>
              <p className="text-xs text-[#4e5e56]">
                Customize titles, keywords &amp; canonicals per page.
              </p>
            </div>

            <div className="space-y-1.5">
              {CORE_ROUTES.map((r) => {
                const isSelected = selectedRoute === r.routePath;
                const hasCustom = pageSeoList.some(
                  (p) => p.routePath === r.routePath
                );
                return (
                  <button
                    key={r.routePath}
                    type="button"
                    onClick={() => selectRoute(r.routePath, r.label)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-[#f7841e] text-white font-semibold"
                        : "border border-[#e2dfd7] bg-[#f7f6f2] text-[#102019] hover:border-[#f7841e]"
                    }`}
                  >
                    <span className="truncate">{r.label}</span>
                    <span
                      className={`font-mono text-[10px] shrink-0 ${
                        isSelected
                          ? "text-[#f7841e]"
                          : hasCustom
                          ? "text-emerald-700"
                          : "text-[#4e5e56]/75"
                      }`}
                    >
                      {r.routePath}
                    </span>
                  </button>
                );
              })}

              {extraSavedRoutes.length > 0 && (
                <div className="pt-2 border-t border-[#eae6dd] space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4e5e56]">
                    Custom Routes
                  </p>
                  {extraSavedRoutes.map((r) => {
                    const isSelected = selectedRoute === r.routePath;
                    return (
                      <button
                        key={r.routePath}
                        type="button"
                        onClick={() => selectRoute(r.routePath, r.pageLabel)}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium cursor-pointer ${
                          isSelected
                            ? "bg-[#f7841e] text-white font-semibold"
                            : "border border-[#e2dfd7] bg-[#f7f6f2] text-[#102019] hover:border-[#f7841e]"
                        }`}
                      >
                        <span className="truncate font-mono">{r.routePath}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-[#eae6dd] space-y-2">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#4e5e56]">
                Or Any Route Path
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={customRouteDraft}
                  onChange={(e) => setCustomRouteDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addOrOpenCustomRoute();
                    }
                  }}
                  placeholder="/destinations/region/..."
                  className="flex-1 min-w-0 rounded-none border border-[#d2cec4] bg-white px-2.5 py-2 font-mono text-xs text-[#102019] focus:border-[#f7841e] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addOrOpenCustomRoute}
                  className="rounded-xl bg-[#f7841e] hover:bg-[#de7110] px-3 py-2 text-white cursor-pointer"
                  aria-label="Open route"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </aside>

          {/* Route Meta Form */}
          <form
            onSubmit={savePageSeo}
            className="rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eae6dd] pb-3">
              <div>
                <span className="font-mono text-xs font-semibold text-[#f7841e]">
                  {pageForm.routePath}
                </span>
                <h2 className="font-heading font-bold text-2xl text-[#102019]">
                  {pageForm.pageLabel}
                </h2>
              </div>
              <Link
                href={pageForm.routePath}
                target="_blank"
                className="inline-flex items-center gap-1 rounded-xl border border-[#e2dfd7] bg-[#f7f6f2] px-3 py-1.5 text-xs font-semibold text-[#f7841e] hover:border-[#f7841e]"
              >
                <span>Open Page</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* SERP Preview */}
            <div className="rounded-xl border border-[#e2dfd7] bg-[#f7f6f2] p-4 space-y-1">
              <p className="text-xs text-[#4e5e56] truncate">
                {`${siteUrl}${pageForm.routePath === "/" ? "" : pageForm.routePath}`}
              </p>
              <p className="text-base sm:text-lg font-medium text-[#1a0dab] leading-snug">
                {pageForm.metaTitle}
              </p>
              <p className="text-xs sm:text-sm text-[#4d5156] leading-relaxed line-clamp-2">
                {pageForm.metaDescription}
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#102019]">
                  Meta Title *
                </label>
                <LengthBadge
                  length={pageForm.metaTitle.length}
                  idealMin={45}
                  idealMax={65}
                />
              </div>
              <input
                type="text"
                required
                value={pageForm.metaTitle}
                onChange={(e) =>
                  setPageForm((p) => ({ ...p, metaTitle: e.target.value }))
                }
                className={INPUT_CLS}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#102019]">
                  Meta Description *
                </label>
                <LengthBadge
                  length={pageForm.metaDescription.length}
                  idealMin={110}
                  idealMax={160}
                />
              </div>
              <textarea
                rows={3}
                required
                value={pageForm.metaDescription}
                onChange={(e) =>
                  setPageForm((p) => ({
                    ...p,
                    metaDescription: e.target.value,
                  }))
                }
                className={INPUT_CLS}
              />
            </div>

            <div>
              <label className={LABEL_CLS}>
                Target Keywords (Comma-Separated)
              </label>
              <input
                type="text"
                value={keywordsDraft}
                onChange={(e) => setKeywordsDraft(e.target.value)}
                placeholder="Everest Base Camp Trek, Nepal Trekking, Sherpa Guides"
                className={INPUT_CLS}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLS}>OG Share Image URL</label>
                <input
                  type="text"
                  value={pageForm.ogImage ?? ""}
                  onChange={(e) =>
                    setPageForm((p) => ({ ...p, ogImage: e.target.value }))
                  }
                  placeholder="/images/trips/everest.jpg"
                  className={`${INPUT_CLS} font-mono text-xs`}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>
                  Canonical URL Override (Optional)
                </label>
                <input
                  type="text"
                  value={pageForm.canonicalUrl ?? ""}
                  onChange={(e) =>
                    setPageForm((p) => ({ ...p, canonicalUrl: e.target.value }))
                  }
                  placeholder="Leave blank to auto-generate canonical"
                  className={`${INPUT_CLS} font-mono text-xs`}
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 rounded-xl border border-[#e2dfd7] bg-[#f7f6f2] p-3.5 text-sm font-medium text-[#102019] cursor-pointer">
              <input
                type="checkbox"
                checked={pageForm.noIndex}
                onChange={(e) =>
                  setPageForm((p) => ({ ...p, noIndex: e.target.checked }))
                }
                className="h-4 w-4 accent-[#f7841e]"
              />
              <span>
                Hide this page from Google search results (`noindex, nofollow`)
              </span>
            </label>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#f7841e] hover:bg-[#de7110] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60 cursor-pointer shadow-xs"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                <span>{saving ? "Saving..." : "Save Page SEO"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: 301 / 302 REDIRECT MANAGER */}
      {tab === "redirects" && (
        <div className="space-y-6">
          <form
            onSubmit={createRedirectRule}
            className="rounded-2xl border border-[#e2dfd7] bg-white p-6 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eae6dd] pb-3">
              <div>
                <h2 className="font-heading text-xl font-bold uppercase text-[#102019]">
                  Add 301 / 302 Redirect Rule
                </h2>
                <p className="text-xs text-[#4e5e56]">
                  Cached in memory for 30s in Next.js Proxy for near-zero latency
                  without hitting PostgreSQL on every page request.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <label className={LABEL_CLS}>Old Source Path *</label>
                <input
                  type="text"
                  required
                  value={redirectForm.sourcePath}
                  onChange={(e) =>
                    setRedirectForm((p) => ({ ...p, sourcePath: e.target.value }))
                  }
                  placeholder="/old-everest-trek"
                  className={`${INPUT_CLS} font-mono text-xs`}
                />
              </div>

              <div className="sm:col-span-5">
                <label className={LABEL_CLS}>New Destination Path or URL *</label>
                <input
                  type="text"
                  required
                  value={redirectForm.destinationPath}
                  onChange={(e) =>
                    setRedirectForm((p) => ({
                      ...p,
                      destinationPath: e.target.value,
                    }))
                  }
                  placeholder="/destinations/everest-base-camp-trek"
                  className={`${INPUT_CLS} font-mono text-xs`}
                />
              </div>

              <div className="sm:col-span-3">
                <label className={LABEL_CLS}>HTTP Status</label>
                <select
                  value={redirectForm.statusCode}
                  onChange={(e) =>
                    setRedirectForm((p) => ({
                      ...p,
                      statusCode: Number(e.target.value),
                    }))
                  }
                  className={INPUT_CLS}
                >
                  <option value={301}>301 Permanent</option>
                  <option value={302}>302 Temporary</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex-1 min-w-[220px]">
                <label className={LABEL_CLS}>Internal Note (Optional)</label>
                <input
                  type="text"
                  value={redirectForm.note}
                  onChange={(e) =>
                    setRedirectForm((p) => ({ ...p, note: e.target.value }))
                  }
                  placeholder="Migrated legacy trip URL"
                  className={INPUT_CLS}
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-[42px] items-center gap-2 rounded-xl bg-[#f7841e] hover:bg-[#de7110] px-5 text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add Redirect</span>
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-[#e2dfd7] bg-white overflow-hidden shadow-xs">
            <div className="border-b border-[#eae6dd] px-6 py-4 flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold uppercase text-[#102019]">
                Configured Redirect Rules ({redirects.length})
              </h3>
            </div>

            {redirects.length === 0 ? (
              <p className="p-6 text-sm text-[#4e5e56]">
                No custom redirect rules configured yet.
              </p>
            ) : (
              <div className="divide-y divide-[#eae6dd]">
                {redirects.map((rule) => (
                  <div
                    key={rule.id}
                    className="px-6 py-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                        <span className="font-semibold text-[#102019]">
                          {rule.sourcePath}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#f7841e]" />
                        <span className="text-[#113224]">{rule.destinationPath}</span>
                        <span className="rounded-full border border-[#d2cec4] bg-[#f7f6f2] px-2 py-0.5 text-[11px] font-semibold">
                          {rule.statusCode}
                        </span>
                      </div>
                      <p className="text-xs text-[#4e5e56] tabular-nums">
                        {rule.hitCount} hits
                        {rule.note ? ` · ${rule.note}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleRedirectActive(rule)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer border ${
                          rule.isActive
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-[#d2cec4] bg-[#f7f6f2] text-[#4e5e56]"
                        }`}
                      >
                        {rule.isActive ? "Active" : "Paused"}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteRedirectRule(rule)}
                        aria-label={`Delete redirect ${rule.sourcePath}`}
                        className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: SEO HEALTH AUDIT */}
      {tab === "audit" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#e2dfd7] bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4e5e56]">
                Total Pages Audited
              </p>
              <p className="mt-1 font-heading text-3xl font-bold text-[#102019] tabular-nums">
                {auditItems.length}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                Healthy (0 Issues)
              </p>
              <p className="mt-1 font-heading text-3xl font-bold text-emerald-900 tabular-nums">
                {auditItems.filter((i) => i.issues.length === 0).length}
              </p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                Pages Needing Fixes
              </p>
              <p className="mt-1 font-heading text-3xl font-bold text-amber-900 tabular-nums">
                {auditItems.filter((i) => i.issues.length > 0).length}
              </p>
            </div>
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-rose-800">
                Duplicate Meta Titles
              </p>
              <p className="mt-1 font-heading text-3xl font-bold text-rose-900 tabular-nums">
                {
                  auditItems.filter((i) =>
                    i.issues.includes("Duplicate Meta Title")
                  ).length
                }
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#e2dfd7] bg-white overflow-hidden shadow-xs">
            <div className="border-b border-[#eae6dd] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-heading text-lg font-bold uppercase text-[#102019]">
                Published Content Metadata Scan
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(["ISSUES", "ALL", "Trip", "Blog", "Region", "Guide"] as const).map(
                  (f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setAuditFilter(f)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                        auditFilter === f
                          ? "bg-[#102019] text-white"
                          : "border border-[#e2dfd7] bg-[#f7f6f2] text-[#4e5e56] hover:border-[#f7841e]"
                      }`}
                    >
                      {f === "ISSUES" ? "Issues Only" : f === "ALL" ? "All" : f}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="divide-y divide-[#eae6dd]">
              {auditItems
                .filter((item) => {
                  if (auditFilter === "ALL") return true;
                  if (auditFilter === "ISSUES") return item.issues.length > 0;
                  return item.entityType === auditFilter;
                })
                .map((item) => (
                  <div
                    key={item.key}
                    className="px-6 py-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-[#102019] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                          {item.entityType}
                        </span>
                        <span className="font-semibold text-sm text-[#102019]">
                          {item.title}
                        </span>
                        <Link
                          href={item.publicPath}
                          target="_blank"
                          className="font-mono text-xs text-[#4e5e56] hover:text-[#f7841e]"
                        >
                          {item.publicPath}
                        </Link>
                      </div>

                      {item.issues.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {item.issues.map((issue) => (
                            <span
                              key={issue}
                              className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800"
                            >
                              <AlertTriangle className="h-3 w-3" />
                              {issue}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <Check className="h-3 w-3" />
                          All SEO fields complete
                        </span>
                      )}
                    </div>

                    <Link
                      href={item.editPath}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#e2dfd7] bg-[#f7f6f2] px-3 py-1.5 text-xs font-semibold text-[#102019] hover:border-[#f7841e] hover:text-[#f7841e]"
                    >
                      <span>Edit</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
