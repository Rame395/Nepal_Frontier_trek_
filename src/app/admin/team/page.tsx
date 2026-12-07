import { Suspense } from "react";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/guards";
import AdminTeamClient from "@/components/admin/AdminTeamClient";

async function AdminTeamGate() {
  const auth = await requireAdmin({ permission: "trips:read" });
  const canWrite = auth.permissions.includes("trips:write");

  const rows = await prisma.teamMember.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  const initialMembers = rows.map((m) => ({
    id: m.id,
    name: m.name,
    role: m.role,
    experience: m.experience,
    quote: m.quote,
    imageUrl: m.imageUrl,
    sortOrder: m.sortOrder,
    isPublished: m.isPublished,
    createdAt: m.createdAt.toISOString(),
    updatedAt: m.updatedAt.toISOString(),
  }));

  return (
    <AdminTeamClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      initialMembers={initialMembers}
      canWrite={canWrite}
    />
  );
}

export default function AdminTeamPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f7f6f2] font-sans text-sm font-medium text-[#f7841e]">
          Loading Team Members...
        </div>
      }
    >
      <AdminTeamGate />
    </Suspense>
  );
}
