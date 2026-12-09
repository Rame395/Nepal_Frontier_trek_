import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";
import { revalidateTeamMembers } from "@/lib/admin-cache";

const createTeamMemberSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  role: z.string().trim().min(2, "Role is required."),
  experience: z.string().trim().nullable().optional(),
  quote: z.string().trim().nullable().optional(),
  imageUrl: z.string().trim().min(1, "Portrait image is required."),
  sortOrder: z.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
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

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:read" });
  if (!auth.ok) return auth.response;

  try {
    const rows = await prisma.teamMember.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({
      ok: true,
      members: rows.map(serializeTeamMember),
    });
  } catch (err) {
    console.error("GET /api/admin/team failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not load team members." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = createTeamMemberSchema.safeParse(body);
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
    const created = await prisma.teamMember.create({
      data: {
        name: d.name,
        role: d.role,
        experience: d.experience || null,
        quote: d.quote || null,
        imageUrl: d.imageUrl,
        sortOrder: d.sortOrder,
        isPublished: d.isPublished,
      },
    });

    revalidateTeamMembers();

    return NextResponse.json(
      { ok: true, member: serializeTeamMember(created) },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/team failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not create team member." },
      { status: 500 }
    );
  }
}
