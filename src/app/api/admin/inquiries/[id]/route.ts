import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";

const patchInquirySchema = z.object({
  status: z
    .enum([
      "NEW",
      "CONTACTED",
      "QUOTED",
      "NEGOTIATION",
      "WON",
      "LOST",
      "ARCHIVED",
    ])
    .optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  estimatedValue: z.coerce.number().int().min(0).nullable().optional(),
  followUpAt: z.string().nullable().optional(),
  activityNote: z.string().trim().max(2000).optional(),
  activityType: z.enum(["NOTE", "CALL", "EMAIL"]).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { permission: "crm:write" });
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = patchInquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid update payload.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.inquiry.update({
      where: { id },
      data: {
        ...(d.status !== undefined ? { status: d.status } : {}),
        ...(d.priority !== undefined ? { priority: d.priority } : {}),
        ...(d.estimatedValue !== undefined
          ? { estimatedValue: d.estimatedValue }
          : {}),
        ...(d.followUpAt !== undefined
          ? { followUpAt: d.followUpAt ? new Date(d.followUpAt) : null }
          : {}),
        ...(d.activityNote
          ? {
              activities: {
                create: {
                  type: d.activityType || "NOTE",
                  content: d.activityNote,
                  adminUserId: auth.admin.id,
                },
              },
            }
          : {}),
      },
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
    });

    return NextResponse.json({
      ok: true,
      inquiry: {
        ...updated,
        preferredDate: updated.preferredDate
          ? updated.preferredDate.toISOString()
          : null,
        followUpAt: updated.followUpAt ? updated.followUpAt.toISOString() : null,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
        activities: updated.activities.map((a) => ({
          ...a,
          createdAt: a.createdAt.toISOString(),
        })),
      },
    });
  } catch (err) {
    console.error("PATCH /api/admin/inquiries/[id] error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to update inquiry." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { permission: "crm:write" });
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  try {
    await prisma.inquiry.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/inquiries/[id] error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to delete inquiry." },
      { status: 500 }
    );
  }
}
