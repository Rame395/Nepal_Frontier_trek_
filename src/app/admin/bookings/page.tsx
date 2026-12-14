import { Suspense } from "react";
import prisma from "@/lib/prisma";
import { hasAdminPermission, requireAdmin } from "@/lib/auth/guards";
import AdminBookingsClient from "@/components/admin/AdminBookingsClient";

async function AdminBookingsGate() {
  const auth = await requireAdmin({ permission: "bookings:read" });
  const canWrite = hasAdminPermission(auth.admin.role, "bookings:write");

  const [bookings, statusGroups, trips] = await Promise.all([
    prisma.booking.findMany({
      orderBy: { createdAt: "desc" },
      take: 250,
    }),
    prisma.booking.groupBy({
      by: ["status"],
      _count: { _all: true },
      _sum: { totalAmount: true },
    }),
    prisma.trip.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true, price: true },
    }),
  ]);

  const counts = {
    total: 0,
    PENDING: 0,
    CONFIRMED: 0,
    DEPOSIT_PAID: 0,
    PAID: 0,
    COMPLETED: 0,
    CANCELLED: 0,
    pipelineRevenue: 0,
  };

  for (const g of statusGroups) {
    counts.total += g._count._all;
    if (g.status in counts) {
      (counts as Record<string, number>)[g.status] = g._count._all;
    }
    if (g.status !== "CANCELLED") {
      counts.pipelineRevenue += g._sum.totalAmount ?? 0;
    }
  }

  return (
    <AdminBookingsClient
      admin={{
        id: auth.admin.id,
        name: auth.admin.name,
        email: auth.admin.email,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      canWrite={canWrite}
      initialCounts={counts}
      initialBookings={bookings.map((b) => ({
        ...b,
        departureDate: b.departureDate ? b.departureDate.toISOString() : null,
        createdAt: b.createdAt.toISOString(),
        updatedAt: b.updatedAt.toISOString(),
      }))}
      trips={trips}
    />
  );
}

export default function AdminBookingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f7f6f2] p-8 text-sm text-[#4e5e56]">
          Loading bookings desk...
        </div>
      }
    >
      <AdminBookingsGate />
    </Suspense>
  );
}
