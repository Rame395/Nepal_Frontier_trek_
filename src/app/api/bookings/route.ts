import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getOptionalCustomer } from "@/lib/auth/guards";
import {
  enforceEmailRateLimit,
  enforceIpRateLimit,
  honeypotFakeSuccess,
  isHoneypotTriggered,
} from "@/lib/auth/public-form-guard";
import { verifyCsrf } from "@/lib/auth/request";
import { bookingReference, clampTravellers, nprToUsd } from "@/lib/booking";
import { parsePriceTiers, resolveTierPrice } from "@/lib/weather-locations";

const bookingSchema = z.object({
  tripSlug: z.string().min(1, "Trip slug is required"),
  departureId: z.string().optional().nullable(),
  departureDate: z.string().optional().nullable(),
  isCustomDate: z.boolean().optional().default(false),
  travellers: z.coerce.number().int().min(1).max(30),
  name: z.string().trim().min(2, "Please enter your full name").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  phone: z.string().trim().max(40).optional().nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
  sourcePage: z.string().trim().max(300).optional().nullable(),
  utmSource: z.string().trim().max(120).optional().nullable(),
  utmMedium: z.string().trim().max(120).optional().nullable(),
  utmCampaign: z.string().trim().max(120).optional().nullable(),
});

export async function POST(request: Request) {
  const csrf = await verifyCsrf(request);
  if (!csrf.ok) {
    return NextResponse.json({ ok: false, error: csrf.error }, { status: 403 });
  }

  const ipBlocked = await enforceIpRateLimit(
    request,
    "booking",
    10,
    15 * 60 * 1000,
    "Too many booking requests. Please wait a few minutes and try again."
  );
  if (ipBlocked) return ipBlocked;

  try {
    const json = await request.json();
    if (isHoneypotTriggered(json)) {
      return honeypotFakeSuccess({ bookingId: "ack", totalAmount: 0 });
    }
    const parsed = bookingSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid booking payload",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const [trip, siteSetting] = await Promise.all([
      prisma.trip.findFirst({
        where: { slug: data.tripSlug, isPublished: true },
      }),
      prisma.siteSetting.findUnique({
        where: { id: "default" },
        select: { usdExchangeRate: true },
      }),
    ]);

    if (!trip) {
      return NextResponse.json(
        { ok: false, error: "Selected expedition could not be found" },
        { status: 404 }
      );
    }

    const tiers = parsePriceTiers(trip.priceTiers);
    const maxGroupCap = Math.max(
      trip.groupMax,
      ...tiers.map((t) => t.maxGroup)
    );
    const travellers = clampTravellers(data.travellers, maxGroupCap);
    const emailNormalized = data.email.toLowerCase();

    const emailBlocked = await enforceEmailRateLimit(
      emailNormalized,
      "booking",
      5,
      15 * 60 * 1000,
      "Too many booking requests for this email. Please wait a few minutes."
    );
    if (emailBlocked) return emailBlocked;

    let departureRecord = null;
    if (data.departureId) {
      departureRecord = await prisma.tripDeparture.findFirst({
        where: { id: data.departureId, tripId: trip.id },
      });
    }

    let resolvedDepartureDate: Date | null = null;
    if (departureRecord) {
      resolvedDepartureDate = departureRecord.startDate;
    } else if (data.departureDate) {
      const candidate = new Date(data.departureDate);
      if (!Number.isNaN(candidate.getTime())) {
        resolvedDepartureDate = candidate;
      }
    }

    const tierPricing = resolveTierPrice(trip.price, tiers, travellers);
    const exchangeRate = siteSetting?.usdExchangeRate;
    const pricePerPerson = departureRecord?.priceOverride
      ? nprToUsd(departureRecord.priceOverride, null, exchangeRate)
      : nprToUsd(
          tierPricing.price,
          tierPricing.priceUsd ?? (tierPricing.matchedTier ? null : trip.priceUsd),
          exchangeRate
        );
    const totalAmount = pricePerPerson * travellers;

    const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
    const baseRef = bookingReference(
      trip.slug,
      resolvedDepartureDate ?? new Date()
    );
    const reference = `${baseRef}-${suffix}`;
    const loggedIn = await getOptionalCustomer();

    const result = await prisma.$transaction(async (tx) => {
      const existingCustomer = await tx.customer.findUnique({
        where: { email: emailNormalized },
        include: { oauthAccounts: { select: { id: true }, take: 1 } },
      });

      const isProtectedAccount =
        Boolean(
          existingCustomer &&
            (existingCustomer.passwordHash ||
              existingCustomer.emailVerifiedAt ||
              existingCustomer.oauthAccounts.length > 0)
        ) && loggedIn?.customer.id !== existingCustomer?.id;

      const customer = existingCustomer
        ? isProtectedAccount
          ? existingCustomer
          : await tx.customer.update({
              where: { id: existingCustomer.id },
              data: {
                fullName: data.name,
                phone: data.phone || existingCustomer.phone,
              },
            })
        : await tx.customer.create({
            data: {
              fullName: data.name,
              email: emailNormalized,
              phone: data.phone || null,
              source: "booking-panel",
            },
          });

      const booking = await tx.booking.create({
        data: {
          reference,
          tripId: trip.id,
          tripSlug: trip.slug,
          tripName: trip.name,
          departureId: departureRecord?.id ?? null,
          departureDate: resolvedDepartureDate,
          isCustomDate: Boolean(data.isCustomDate || !departureRecord),
          travellers,
          pricePerPerson,
          totalAmount,
          currency: "USD",
          status: "PENDING",
          paymentStatus: "UNPAID",
          customerId: customer.id,
          customerName: data.name,
          customerEmail: emailNormalized,
          customerPhone: data.phone || null,
          specialNotes: data.notes || null,
          sourcePage: data.sourcePage || `/destinations/${trip.slug}`,
          utmSource: data.utmSource || null,
          utmMedium: data.utmMedium || null,
          utmCampaign: data.utmCampaign || null,
        },
      });

      if (departureRecord) {
        const lockedRows = await tx.$queryRaw<
          Array<{
            id: string;
            seatsTotal: number;
            seatsBooked: number;
            status: string;
          }>
        >`SELECT id, "seatsTotal", "seatsBooked", status::text AS status FROM "TripDeparture" WHERE id = ${departureRecord.id} FOR UPDATE`;
        const freshDeparture = lockedRows[0];
        if (!freshDeparture || freshDeparture.status === "CANCELLED") {
          throw new Error("DEPARTURE_UNAVAILABLE");
        }
        if (freshDeparture.seatsBooked + travellers > freshDeparture.seatsTotal) {
          throw new Error("INSUFFICIENT_SEATS");
        }
        const nextSeatsBooked = freshDeparture.seatsBooked + travellers;
        const remaining = freshDeparture.seatsTotal - nextSeatsBooked;
        const nextStatus =
          remaining <= 0
            ? "SOLD_OUT"
            : remaining <= 2 && freshDeparture.status === "OPEN"
            ? "LIMITED"
            : freshDeparture.status === "OPEN" ||
              freshDeparture.status === "LIMITED" ||
              freshDeparture.status === "GUARANTEED" ||
              freshDeparture.status === "SOLD_OUT"
            ? freshDeparture.status
            : "OPEN";

        await tx.tripDeparture.update({
          where: { id: freshDeparture.id },
          data: {
            seatsBooked: nextSeatsBooked,
            status: nextStatus,
          },
        });
      }

      await tx.leadActivity.create({
        data: {
          type: "NOTE",
          content: `New booking request ${reference} for ${trip.name} (${travellers} ${
            travellers === 1 ? "traveller" : "travellers"
          }, USD $${totalAmount.toLocaleString("en-US")}).`,
          bookingId: booking.id,
          customerId: customer.id,
        },
      });

      return booking;
    });

    return NextResponse.json(
      {
        ok: true,
        reference: result.reference,
        bookingId: result.id,
        totalAmount: result.totalAmount,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "INSUFFICIENT_SEATS") {
      return NextResponse.json(
        {
          ok: false,
          error: "Not enough seats remaining on this departure. Please pick a custom date or fewer travellers.",
        },
        { status: 409 }
      );
    }
    if (err instanceof Error && err.message === "DEPARTURE_UNAVAILABLE") {
      return NextResponse.json(
        { ok: false, error: "This departure is no longer available." },
        { status: 409 }
      );
    }
    console.error("POST /api/bookings error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to create booking request right now" },
      { status: 500 }
    );
  }
}
