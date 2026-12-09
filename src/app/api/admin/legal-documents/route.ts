import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";
import { revalidateLegalDocuments } from "@/lib/admin-cache";

const createLegalDocumentSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters."),
  imageUrl: z.string().trim().min(1, "Document image is required."),
  authority: z.string().trim().nullable().optional(),
  regNumber: z.string().trim().nullable().optional(),
  description: z.string().trim().nullable().optional(),
  sortOrder: z.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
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

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:read" });
  if (!auth.ok) return auth.response;

  try {
    const rows = await prisma.legalDocument.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({
      ok: true,
      documents: rows.map(serializeLegalDocument),
    });
  } catch (err) {
    console.error("GET /api/admin/legal-documents failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not load legal documents." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = createLegalDocumentSchema.safeParse(body);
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
    const created = await prisma.legalDocument.create({
      data: {
        title: d.title,
        imageUrl: d.imageUrl,
        authority: d.authority || null,
        regNumber: d.regNumber || null,
        description: d.description || null,
        sortOrder: d.sortOrder,
        isPublished: d.isPublished,
      },
    });

    revalidateLegalDocuments();

    return NextResponse.json(
      { ok: true, document: serializeLegalDocument(created) },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/legal-documents failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not create legal document." },
      { status: 500 }
    );
  }
}
