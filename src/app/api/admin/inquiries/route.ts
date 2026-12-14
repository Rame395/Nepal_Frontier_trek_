import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";

const createInquirySchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().max(40).optional().default(""),
  whatsapp: z.string().trim().max(40).optional().default(""),
  country: z.string().trim().max(80).optional().default(""),
  type: z
    .enum(["GENERAL", "CUSTOM_TRIP", "TRIP_INQUIRY", "EXPEDITION", "CALLBACK"])
    .default("TRIP_INQUIRY"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  interest: z.string().trim().max(160).optional().default(""),
  preferredDate: z.string().optional().default(""),
  groupSize: z.coerce.number().int().min(1).max(100).optional(),
  budget: z.string().trim().max(80).optional().default(""),
  message: z.string().trim().max(5000).optional().default(""),
});

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "crm:read" });
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status")?.trim() || "";
  const priority = searchParams.get("priority")?.trim() || "";
  const q = searchParams.get("q")?.trim() || "";

  const where = {
    ...(status ? { status: status as never } : {}),
    ...(priority ? { priority: priority as never } : {}),
    ...(q
      ? {
          OR: [
            { reference: { contains: q, mode: "insensitive" as const } },
            { fullName: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
            { phone: { contains: q, mode: "insensitive" as const } },
            { whatsapp: { contains: q, mode: "insensitive" as const } },
            { interest: { contains: q, mode: "insensitive" as const } },
            { country: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [inquiries, statusGroups, urgentCount] = await Promise.all([
    prisma.inquiry.findMany({
      where,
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

  return NextResponse.json({
    ok: true,
    counts,
    inquiries: inquiries.map((inq) => ({
      ...inq,
      preferredDate: inq.preferredDate ? inq.preferredDate.toISOString() : null,
      followUpAt: inq.followUpAt ? inq.followUpAt.toISOString() : null,
      createdAt: inq.createdAt.toISOString(),
      updatedAt: inq.updatedAt.toISOString(),
      activities: inq.activities.map((a) => ({
        ...a,
        createdAt: a.createdAt.toISOString(),
      })),
    })),
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request, { permission: "crm:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = createInquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid inquiry data.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const reference = `NFT-INQ-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const created = await prisma.inquiry.create({
      data: {
        reference,
        fullName: d.fullName,
        email: d.email,
        phone: d.phone || null,
        whatsapp: d.whatsapp || d.phone || null,
        country: d.country || null,
        type: d.type,
        priority: d.priority,
        interest: d.interest || null,
        preferredDate: d.preferredDate ? new Date(d.preferredDate) : null,
        groupSize: d.groupSize ?? null,
        budget: d.budget || null,
        message: d.message || null,
        sourcePage: "/admin/inquiries",
        activities: {
          create: {
            type: "NOTE",
            content: `Lead logged manually by ${auth.admin.name}`,
            adminUserId: auth.admin.id,
          },
        },
      },
      include: {
        activities: {
          orderBy: { createdAt: "desc" },
          select: { id: true, type: true, content: true, createdAt: true },
        },
      },
    });

    return NextResponse.json(
      {
        ok: true,
        inquiry: {
          ...created,
          preferredDate: created.preferredDate
            ? created.preferredDate.toISOString()
            : null,
          followUpAt: created.followUpAt ? created.followUpAt.toISOString() : null,
          createdAt: created.createdAt.toISOString(),
          updatedAt: created.updatedAt.toISOString(),
          activities: created.activities.map((a) => ({
            ...a,
            createdAt: a.createdAt.toISOString(),
          })),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/inquiries error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to create inquiry." },
      { status: 500 }
    );
  }
}
