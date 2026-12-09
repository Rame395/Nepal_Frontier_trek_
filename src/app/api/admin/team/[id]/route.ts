import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";
import { revalidateTeamMembers } from "@/lib/admin-cache";

const patchTeamMemberSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").optional(),
  role: z.string().trim().min(2, "Role is required.").optional(),
  experience: z.string().trim().nullable().optional(),
  quote: z.string().trim().nullable().optional(),
  imageUrl: z.string().trim().min(1, "Portrait image is required.").optional(),
  sortOrder: z.number().int().min(0).optional(),
  isPublished: z.boolean().optional(),
});

function serializeTeamMember(m: {
  id: string;
  name: string;
  role: string;
  experience: string | null;
  quote: string | null;
  imageUrl: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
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
    const existing = await prisma.teamMember.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Team member not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = patchTeamMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid team member payload.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.teamMember.update({
      where: { id },
      data: {
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.role !== undefined ? { role: d.role } : {}),
        ...(d.experience !== undefined ? { experience: d.experience || null } : {}),
        ...(d.quote !== undefined ? { quote: d.quote || null } : {}),
        ...(d.imageUrl !== undefined ? { imageUrl: d.imageUrl } : {}),
        ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
        ...(d.isPublished !== undefined ? { isPublished: d.isPublished } : {}),
      },
    });

    revalidateTeamMembers();

    return NextResponse.json({
      ok: true,
      member: serializeTeamMember(updated),
    });
  } catch (err) {
    console.error("PATCH /api/admin/team/[id] failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not update team member." },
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
    const existing = await prisma.teamMember.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Team member not found." },
        { status: 404 }
      );
    }

    await prisma.teamMember.delete({ where: { id } });
    revalidateTeamMembers();

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/team/[id] failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not delete team member." },
      { status: 500 }
    );
  }
}
