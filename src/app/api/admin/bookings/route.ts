import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";

const createBookingSchema = z.object({
  tripId: z.string().min(1),
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.string().trim().email().max(180),
  customerPhone: z.string().trim().max(40).optional().default(""),
  departureDate: z.string().optional().default(""),
  travellers: z.coerce.number().int().min(1).max(50).default(1),
  pricePerPerson: z.coerce.number().int().min(0).default(0),
  totalAmount: z.coerce.number().int().min(0).default(0),
  currency: z.enum(["USD", "NPR"]).default("USD"),
  status: z
    .enum([
      "PENDING",
      "CONFIRMED",
      "DEPOSIT_PAID",
      "PAID",
      "COMPLETED",
      "CANCELLED",
    ])
    .default("PENDING"),
  paymentStatus: z
    .enum(["UNPAID", "PARTIAL", "PAID", "REFUNDED"])
    .default("UNPAID"),
  specialNotes: z.string().trim().max(4000).optional().default(""),
  adminNotes: z.string().trim().max(4000).optional().default(""),
});

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "bookings:read" });
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status")?.trim() || "";
  const paymentStatus = searchParams.get("paymentStatus")?.trim() || "";
  const q = searchParams.get("q")?.trim() || "";

  const where = {
    ...(status ? { status: status as never } : {}),
    ...(paymentStatus ? { paymentStatus: paymentStatus as never } : {}),
    ...(q
      ? {
          OR: [
            { reference: { contains: q, mode: "insensitive" as const } },
            { customerName: { contains: q, mode: "insensitive" as const } },
            { customerEmail: { contains: q, mode: "insensitive" as const } },
            { customerPhone: { contains: q, mode: "insensitive" as const } },
            { tripName: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [bookings, statusGroups] = await Promise.all([
    prisma.booking.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 250,
    }),
    prisma.booking.groupBy({
      by: ["status"],
      _count: { _all: true },
      _sum: { totalAmount: true },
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

  return NextResponse.json({
    ok: true,
    counts,
    bookings: bookings.map((b) => ({
      ...b,
      departureDate: b.departureDate ? b.departureDate.toISOString() : null,
      createdAt: b.createdAt.toISOString(),
      updatedAt: b.updatedAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request, { permission: "bookings:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid booking data.",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const trip = await prisma.trip.findUnique({
      where: { id: data.tripId },
      select: { id: true, slug: true, name: true, price: true },
    });
    if (!trip) {
      return NextResponse.json(
        { ok: false, error: "Selected trip was not found." },
        { status: 404 }
      );
    }

    const reference = `NFT-BK-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const totalAmount =
      data.totalAmount > 0
        ? data.totalAmount
        : data.pricePerPerson * data.travellers;

    const created = await prisma.booking.create({
      data: {
        reference,
        tripId: trip.id,
        tripSlug: trip.slug,
        tripName: trip.name,
        departureDate: data.departureDate
          ? new Date(data.departureDate)
          : null,
        isCustomDate: Boolean(data.departureDate),
        travellers: data.travellers,
        pricePerPerson: data.pricePerPerson,
        totalAmount,
        currency: data.currency,
        status: data.status,
        paymentStatus: data.paymentStatus,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone || null,
        specialNotes: data.specialNotes || null,
        adminNotes:
          data.adminNotes || `Logged manually by ${auth.admin.name} (${auth.admin.email})`,
        sourcePage: "/admin/bookings",
      },
    });

    return NextResponse.json(
      {
        ok: true,
        booking: {
          ...created,
          departureDate: created.departureDate
            ? created.departureDate.toISOString()
            : null,
          createdAt: created.createdAt.toISOString(),
          updatedAt: created.updatedAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/bookings error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to create booking." },
      { status: 500 }
    );
  }
}
