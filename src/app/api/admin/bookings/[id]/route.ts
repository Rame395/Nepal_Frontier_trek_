import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";

const patchBookingSchema = z.object({
  status: z
    .enum([
      "PENDING",
      "CONFIRMED",
      "DEPOSIT_PAID",
      "PAID",
      "COMPLETED",
      "CANCELLED",
    ])
    .optional(),
  paymentStatus: z
    .enum(["UNPAID", "PARTIAL", "PAID", "REFUNDED"])
    .optional(),
  travellers: z.coerce.number().int().min(1).max(50).optional(),
  totalAmount: z.coerce.number().int().min(0).optional(),
  departureDate: z.string().nullable().optional(),
  adminNotes: z.string().max(5000).nullable().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { permission: "bookings:write" });
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = patchBookingSchema.safeParse(body);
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
    const updated = await prisma.booking.update({
      where: { id },
      data: {
        ...(d.status !== undefined ? { status: d.status } : {}),
        ...(d.paymentStatus !== undefined ? { paymentStatus: d.paymentStatus } : {}),
        ...(d.travellers !== undefined ? { travellers: d.travellers } : {}),
        ...(d.totalAmount !== undefined ? { totalAmount: d.totalAmount } : {}),
        ...(d.departureDate !== undefined
          ? {
              departureDate: d.departureDate ? new Date(d.departureDate) : null,
            }
          : {}),
        ...(d.adminNotes !== undefined ? { adminNotes: d.adminNotes } : {}),
      },
    });

    return NextResponse.json({
      ok: true,
      booking: {
        ...updated,
        departureDate: updated.departureDate
          ? updated.departureDate.toISOString()
          : null,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("PATCH /api/admin/bookings/[id] error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to update booking." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { permission: "bookings:write" });
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  try {
    await prisma.booking.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/bookings/[id] error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to delete booking." },
      { status: 500 }
    );
  }
}
