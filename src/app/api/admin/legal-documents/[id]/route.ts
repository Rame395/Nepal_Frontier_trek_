import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";
import { revalidateLegalDocuments } from "@/lib/admin-cache";

const patchLegalDocumentSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters.").optional(),
  imageUrl: z.string().trim().min(1, "Document image is required.").optional(),
  authority: z.string().trim().nullable().optional(),
  regNumber: z.string().trim().nullable().optional(),
  description: z.string().trim().nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
  isPublished: z.boolean().optional(),
});

function serializeLegalDocument(d: {
  id: string;
  title: string;
  imageUrl: string;
  authority: string | null;
  regNumber: string | null;
  description: string | null;
  sortOrder: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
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
  };
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existing = await prisma.legalDocument.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Legal document not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = patchLegalDocumentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid legal document payload.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.legalDocument.update({
      where: { id },
      data: {
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.imageUrl !== undefined ? { imageUrl: d.imageUrl } : {}),
        ...(d.authority !== undefined ? { authority: d.authority || null } : {}),
        ...(d.regNumber !== undefined ? { regNumber: d.regNumber || null } : {}),
        ...(d.description !== undefined ? { description: d.description || null } : {}),
        ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
        ...(d.isPublished !== undefined ? { isPublished: d.isPublished } : {}),
      },
    });

    revalidateLegalDocuments();

    return NextResponse.json({
      ok: true,
      document: serializeLegalDocument(updated),
    });
  } catch (err) {
    console.error("PATCH /api/admin/legal-documents/[id] failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not update legal document." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existing = await prisma.legalDocument.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Legal document not found." },
        { status: 404 }
      );
    }

    await prisma.legalDocument.delete({ where: { id } });
    revalidateLegalDocuments();

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/legal-documents/[id] failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not delete legal document." },
      { status: 500 }
    );
  }
}
