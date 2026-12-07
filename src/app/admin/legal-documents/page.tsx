import { Suspense } from "react";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/guards";
import AdminLegalDocumentsClient from "@/components/admin/AdminLegalDocumentsClient";

async function AdminLegalDocumentsGate() {
  const auth = await requireAdmin({ permission: "trips:read" });
  const canWrite = auth.permissions.includes("trips:write");

  const rows = await prisma.legalDocument.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  const initialDocuments = rows.map((d) => ({
    id: d.id,
    title: d.title,
    imageUrl: d.imageUrl,
    authority: d.authority,
    regNumber: d.regNumber,
    description: d.description,
    sortOrder: d.sortOrder,
    isPublished: d.isPublished,
    createdAt: d.createdAt.toISOString(),
    updatedAt: d.updatedAt.toISOString(),
  }));

  return (
    <AdminLegalDocumentsClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      initialDocuments={initialDocuments}
      canWrite={canWrite}
    />
  );
}

export default function AdminLegalDocumentsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f7f6f2] font-sans text-sm font-medium text-[#f7841e]">
          Loading Legal Documents...
        </div>
      }
    >
      <AdminLegalDocumentsGate />
    </Suspense>
  );
}
