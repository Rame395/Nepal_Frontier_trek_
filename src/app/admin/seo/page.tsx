import { Suspense } from "react";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/guards";
import { getAdminSiteSettings } from "@/lib/data";
import { getSiteUrl } from "@/lib/seo";
import AdminSeoClient, {
  type SeoAuditItemDTO,
  type UrlRedirectDTO,
} from "@/components/admin/AdminSeoClient";

async function AdminSeoGate() {
  const auth = await requireAdmin({ permission: "seo:write" });
  const [settings, pageSeos, redirects, trips, posts, regions, guides] =
    await Promise.all([
      getAdminSiteSettings(),
      prisma.pageSeo.findMany({ orderBy: { routePath: "asc" } }),
      prisma.urlRedirect.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.trip.findMany({
        where: { isPublished: true },
        select: {
          id: true,
          slug: true,
          name: true,
          metaTitle: true,
          metaDescription: true,
          focusKeyword: true,
          metaKeywords: true,
          ogImage: true,
          image: true,
        },
      }),
      prisma.journalPost.findMany({
        where: { isPublished: true },
        select: {
          id: true,
          slug: true,
          title: true,
          metaTitle: true,
          metaDescription: true,
          focusKeyword: true,
          ogImage: true,
          image: true,
        },
      }),
      prisma.destinationRegion.findMany({
        where: { isActive: true },
        select: {
          id: true,
          slug: true,
          name: true,
          metaTitle: true,
          metaDescription: true,
          focusKeyword: true,
          heroImage: true,
        },
      }),
      prisma.travelGuide.findMany({
        where: { isPublished: true },
        select: {
          id: true,
          slug: true,
          title: true,
          metaTitle: true,
          metaDescription: true,
          focusKeyword: true,
          heroImage: true,
        },
      }),
    ]);

  const rawItems: Array<{
    key: string;
    entityType: SeoAuditItemDTO["entityType"];
    title: string;
    publicPath: string;
    editPath: string;
    metaTitle: string;
    metaDescription: string;
    hasFocusKeyword: boolean;
    hasOgImage: boolean;
  }> = [
    ...trips.map((t) => ({
      key: `trip:${t.id}`,
      entityType: "Trip" as const,
      title: t.name,
      publicPath: `/destinations/${t.slug}`,
      editPath: `/admin/trips/${t.id}`,
      metaTitle: (t.metaTitle || "").trim(),
      metaDescription: (t.metaDescription || "").trim(),
      hasFocusKeyword:
        Boolean((t.focusKeyword || "").trim()) ||
        (t.metaKeywords?.length ?? 0) > 0,
      hasOgImage: Boolean((t.ogImage || t.image || "").trim()),
    })),
    ...posts.map((p) => ({
      key: `post:${p.id}`,
      entityType: "Blog" as const,
      title: p.title,
      publicPath: `/journal/${p.slug}`,
      editPath: "/admin/blog",
      metaTitle: (p.metaTitle || "").trim(),
      metaDescription: (p.metaDescription || "").trim(),
      hasFocusKeyword: Boolean((p.focusKeyword || "").trim()),
      hasOgImage: Boolean((p.ogImage || p.image || "").trim()),
    })),
    ...regions.map((r) => ({
      key: `region:${r.id}`,
      entityType: "Region" as const,
      title: r.name,
      publicPath: `/destinations/region/${r.slug}`,
      editPath: "/admin/taxonomy",
      metaTitle: (r.metaTitle || "").trim(),
      metaDescription: (r.metaDescription || "").trim(),
      hasFocusKeyword: Boolean((r.focusKeyword || "").trim()),
      hasOgImage: Boolean((r.heroImage || "").trim()),
    })),
    ...guides.map((g) => ({
      key: `guide:${g.id}`,
      entityType: "Guide" as const,
      title: g.title,
      publicPath: `/guides/${g.slug}`,
      editPath: "/admin/guides",
      metaTitle: (g.metaTitle || "").trim(),
      metaDescription: (g.metaDescription || "").trim(),
      hasFocusKeyword: Boolean((g.focusKeyword || "").trim()),
      hasOgImage: Boolean((g.heroImage || "").trim()),
    })),
  ];

  const titleCounts = new Map<string, number>();
  for (const item of rawItems) {
    if (item.metaTitle) {
      const k = item.metaTitle.toLowerCase();
      titleCounts.set(k, (titleCounts.get(k) ?? 0) + 1);
    }
  }

  const auditItems: SeoAuditItemDTO[] = rawItems.map((item) => {
    const issues: string[] = [];
    if (!item.metaTitle) {
      issues.push("Missing Meta Title");
    } else if ((titleCounts.get(item.metaTitle.toLowerCase()) ?? 0) > 1) {
      issues.push("Duplicate Meta Title");
    }
    if (!item.metaDescription) {
      issues.push("Missing Meta Description");
    }
    if (!item.hasFocusKeyword) {
      issues.push("Missing Focus Keyword");
    }
    if (!item.hasOgImage) {
      issues.push("Missing OG / Cover Image");
    }
    return {
      key: item.key,
      entityType: item.entityType,
      title: item.title,
      publicPath: item.publicPath,
      editPath: item.editPath,
      metaTitle: item.metaTitle || null,
      issues,
    };
  });

  const initialRedirects: UrlRedirectDTO[] = redirects.map((r) => ({
    id: r.id,
    sourcePath: r.sourcePath,
    destinationPath: r.destinationPath,
    statusCode: r.statusCode,
    isActive: r.isActive,
    note: r.note,
    hitCount: r.hitCount,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <AdminSeoClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      initialSettings={settings}
      initialPageSeos={pageSeos}
      initialRedirects={initialRedirects}
      auditItems={auditItems}
      siteUrl={getSiteUrl()}
    />
  );
}

export default function AdminSeoPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f7f6f2] font-sans text-sm font-medium text-[#f7841e]">
          Loading SEO &amp; Search Command Center...
        </div>
      }
    >
      <AdminSeoGate />
    </Suspense>
  );
}
