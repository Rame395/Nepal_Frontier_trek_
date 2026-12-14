import { Suspense } from "react";
import prisma from "@/lib/prisma";
import { hasAdminPermission, requireAdmin } from "@/lib/auth/guards";
import AdminInquiriesClient from "@/components/admin/AdminInquiriesClient";

async function AdminInquiriesGate() {
  const auth = await requireAdmin({ permission: "crm:read" });
  const canWrite = hasAdminPermission(auth.admin.role, "crm:write");

  const [inquiries, statusGroups, urgentCount] = await Promise.all([
    prisma.inquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 250,
      include: {
        activities: {
          orderBy: { createdAt: "desc" },
          take: 15,
          select: {
            id: true,
            type: true,
            content: true,
            createdAt: true,
          },
        },
      },
    }),
    prisma.inquiry.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.inquiry.count({
      where: {
        priority: { in: ["HIGH", "URGENT"] },
        status: { notIn: ["WON", "LOST", "ARCHIVED"] },
      },
    }),
  ]);

  const counts = {
    total: 0,
    NEW: 0,
    CONTACTED: 0,
    QUOTED: 0,
    NEGOTIATION: 0,
    WON: 0,
    LOST: 0,
    ARCHIVED: 0,
    urgentOpen: urgentCount,
  };

  for (const g of statusGroups) {
    counts.total += g._count._all;
    if (g.status in counts) {
      (counts as Record<string, number>)[g.status] = g._count._all;
    }
  }

  return (
    <AdminInquiriesClient
      admin={{
        id: auth.admin.id,
        name: auth.admin.name,
        email: auth.admin.email,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      canWrite={canWrite}
      initialCounts={counts}
      initialInquiries={inquiries.map((inq) => ({
        ...inq,
        preferredDate: inq.preferredDate
          ? inq.preferredDate.toISOString()
          : null,
        followUpAt: inq.followUpAt ? inq.followUpAt.toISOString() : null,
        createdAt: inq.createdAt.toISOString(),
        updatedAt: inq.updatedAt.toISOString(),
        activities: inq.activities.map((a) => ({
          ...a,
          createdAt: a.createdAt.toISOString(),
        })),
      }))}
    />
  );
}

export default function AdminInquiriesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f7f6f2] p-8 text-sm text-[#4e5e56]">
          Loading inquiries CRM...
        </div>
      }
    >
      <AdminInquiriesGate />
    </Suspense>
  );
}
