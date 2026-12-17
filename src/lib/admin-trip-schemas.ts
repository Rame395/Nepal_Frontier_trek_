import { z } from "zod";

const optionalTrimmedString = () =>
  z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? null : val),
    z.string().trim().nullable().optional()
  );

const validDateStringSchema = z
  .string()
  .trim()
  .min(4, "Date is required")
  .refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date value");

const optionalDateStringSchema = z.preprocess(
  (val) => (typeof val === "string" && val.trim() === "" ? null : val),
  z
    .string()
    .trim()
    .refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date value")
    .nullable()
    .optional()
);

export const itineraryDayInputSchema = z.object({
  dayLabel: z.string().trim().min(1, "Day label is required"),
  title: z.string().trim().min(2, "Day title is required"),
  altitude: z.coerce.number().int().min(0).default(0),
  note: optionalTrimmedString(),
  meals: optionalTrimmedString(),
  accommodation: optionalTrimmedString(),
  distanceKm: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.number().min(0).nullable().optional()
  ),
  durationHrs: optionalTrimmedString(),
  transport: optionalTrimmedString(),
  image: optionalTrimmedString(),
  guideLabel: optionalTrimmedString(),
  guideUrl: optionalTrimmedString(),
});

export const departureInputSchema = z.object({
  id: z.string().trim().min(1).nullable().optional(),
  startDate: validDateStringSchema,
  endDate: optionalDateStringSchema,
  priceOverride: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.number().int().min(0).max(50000000).nullable().optional()
  ),
  seatsTotal: z.coerce.number().int().min(1).max(100).default(8),
  seatsBooked: z.coerce.number().int().min(0).max(100).default(0),
  status: z
    .enum(["OPEN", "LIMITED", "GUARANTEED", "SOLD_OUT", "CANCELLED"])
    .default("OPEN"),
  notes: optionalTrimmedString(),
});

export const faqInputSchema = z.object({
  question: z.string().trim().min(3, "FAQ question is required"),
  answer: z.string().trim().min(3, "FAQ answer is required"),
});

export const reviewInputSchema = z.object({
  id: z.string().trim().min(1).nullable().optional(),
  authorName: z.string().trim().min(2, "Reviewer name is required"),
  authorCountry: optionalTrimmedString(),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  title: optionalTrimmedString(),
  comment: z.string().trim().min(5, "Review comment is required"),
  tripDate: optionalDateStringSchema,
  verified: z.boolean().optional().default(true),
  isPublished: z.boolean().optional().default(true),
});

export const customSectionInputSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(2, "Section title is required"),
  content: z
    .string()
    .trim()
    .min(5, "Section content must be at least 5 characters"),
  style: z.enum(["callout", "note", "article", "warning"]).default("article"),
  placement: z
    .enum(["overview", "itinerary", "know_before_you_go", "bottom"])
    .default("bottom"),
});

export const serviceGroupInputSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(2, "Category title is required"),
  icon: z
    .enum([
      "accommodation",
      "meals",
      "transport",
      "guide",
      "equipment",
      "permits",
      "support",
      "info",
    ])
    .default("info"),
  subtitle: optionalTrimmedString(),
  items: z
    .array(z.string().trim().min(1))
    .min(1, "Add at least one bullet item to each category"),
});

export const priceTierInputSchema = z
  .object({
    id: z.string().trim().min(1).max(64),
    minGroup: z.coerce.number().int().min(1).max(100),
    maxGroup: z.coerce.number().int().min(1).max(100),
    label: optionalTrimmedString(),
    price: z.preprocess(
      (val) => (val === "" || val === null || val === undefined ? 0 : val),
      z.coerce.number().int().min(0).max(50000000).default(0)
    ),
    priceUsd: z.coerce
      .number()
      .int()
      .min(1, "Tier price (USD) is required")
      .max(500000),
  })
  .refine((t) => t.maxGroup >= t.minGroup, {
    message: "Max group size must be >= min group size",
  });

export const tripCreateSchema = z.object({
  name: z.string().trim().min(2, "Trip name is required"),
  slug: z.string().trim().optional().nullable(),
  country: z.string().trim().min(1, "Country is required"),
  categories: z
    .array(z.string().trim().min(1))
    .min(1, "Select at least one category"),
  region: optionalTrimmedString(),
  area: z
    .string()
    .trim()
    .min(2, "Area / region display label is required"),
  image: z.string().trim().min(1).default("/images/trips/everest.jpg"),
  gallery: z.array(z.string().trim().min(1)).optional().default([]),
  mapImage: optionalTrimmedString(),
  videoUrl: optionalTrimmedString(),
  days: z.coerce.number().int().min(1),
  maxAltitude: z.coerce.number().int().min(0),
  difficulty: z.string().trim().min(2).default("Moderate"),
  price: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? 0 : val),
    z.coerce.number().int().min(0).default(0)
  ),
  priceUsd: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.number().int().min(0).nullable().optional()
  ),
  priceOnRequest: z.boolean().optional().default(false),
  groupMax: z.coerce.number().int().min(1).default(8),
  seasonMonths: z
    .array(z.coerce.number().int().min(1).max(12))
    .optional()
    .default([3, 4, 5, 10, 11]),
  startPoint: z.string().trim().min(2).default("Kathmandu"),
  endPoint: z.string().trim().min(2).default("Kathmandu"),
  tagline: z.string().trim().min(2, "Tagline is required"),
  overview: z.string().trim().min(10, "Overview must be at least 10 characters"),
  itineraryIntro: optionalTrimmedString(),
  highlights: z.array(z.string().trim().min(1)).optional().default([]),
  includes: z.array(z.string().trim().min(1)).optional().default([]),
  excludes: z.array(z.string().trim().min(1)).optional().default([]),
  gearList: z.array(z.string().trim().min(1)).optional().default([]),
  accommodationSummary: optionalTrimmedString(),
  mealsSummary: optionalTrimmedString(),
  transportSummary: optionalTrimmedString(),
  weatherLocation: optionalTrimmedString(),
  weatherLat: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.number().min(-90).max(90).nullable().optional()
  ),
  weatherLon: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.number().min(-180).max(180).nullable().optional()
  ),
  customSections: z.array(customSectionInputSchema).optional().default([]),
  includeGroups: z.array(serviceGroupInputSchema).optional().default([]),
  excludeGroups: z.array(serviceGroupInputSchema).optional().default([]),
  priceTiers: z.array(priceTierInputSchema).optional().default([]),
  badge: optionalTrimmedString(),
  isPublished: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  isTopTrek: z.boolean().optional().default(false),
  featuredOrder: z.coerce.number().int().min(0).optional().default(0),
  metaTitle: optionalTrimmedString(),
  metaDescription: optionalTrimmedString(),
  metaKeywords: z.array(z.string().trim().min(1)).optional().default([]),
  focusKeyword: optionalTrimmedString(),
  ogImage: optionalTrimmedString(),
  canonicalUrl: optionalTrimmedString(),
  itinerary: z.array(itineraryDayInputSchema).optional().default([]),
  departures: z.array(departureInputSchema).optional().default([]),
  faqs: z.array(faqInputSchema).optional().default([]),
  reviews: z.array(reviewInputSchema).optional().default([]),
});

// Lenient schema for DRAFT creates: only name + country are required; the rest may
// be empty so staff can save an incomplete import and finish it later.
export const tripDraftSchema = tripCreateSchema.extend({
  area: z.string().trim().optional().default(""),
  categories: z.array(z.string().trim().min(1)).optional().default([]),
  tagline: z.string().trim().optional().default(""),
  overview: z.string().trim().optional().default(""),
  price: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? 0 : val),
    z.coerce.number().int().min(0).default(0)
  ),
  priceUsd: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.number().int().min(0).nullable().optional()
  ),
});

export const tripPatchSchema = z.object({
  name: z.string().trim().min(2).optional(),
  slug: z.string().trim().optional(),
  country: z.string().trim().min(1).optional(),
  categories: z.array(z.string().trim().min(1)).min(1).optional(),
  region: optionalTrimmedString(),
  area: z.string().trim().min(2).optional(),
  image: z.string().trim().min(1).optional(),
  gallery: z.array(z.string().trim().min(1)).optional(),
  mapImage: optionalTrimmedString(),
  videoUrl: optionalTrimmedString(),
  days: z.coerce.number().int().min(1).optional(),
  maxAltitude: z.coerce.number().int().min(0).optional(),
  difficulty: z.string().trim().min(2).optional(),
  price: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? 0 : val),
    z.coerce.number().int().min(0).optional()
  ),
  priceUsd: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.number().int().min(0).nullable().optional()
  ),
  priceOnRequest: z.boolean().optional(),
  groupMax: z.coerce.number().int().min(1).optional(),
  seasonMonths: z.array(z.coerce.number().int().min(1).max(12)).optional(),
  startPoint: z.string().trim().min(2).optional(),
  endPoint: z.string().trim().min(2).optional(),
  tagline: z.string().trim().min(2).optional(),
  overview: z.string().trim().min(10).optional(),
  itineraryIntro: optionalTrimmedString(),
  highlights: z.array(z.string().trim().min(1)).optional(),
  includes: z.array(z.string().trim().min(1)).optional(),
  excludes: z.array(z.string().trim().min(1)).optional(),
  gearList: z.array(z.string().trim().min(1)).optional(),
  accommodationSummary: optionalTrimmedString(),
  mealsSummary: optionalTrimmedString(),
  transportSummary: optionalTrimmedString(),
  weatherLocation: optionalTrimmedString(),
  weatherLat: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.number().min(-90).max(90).nullable().optional()
  ),
  weatherLon: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.number().min(-180).max(180).nullable().optional()
  ),
  customSections: z.array(customSectionInputSchema).optional(),
  includeGroups: z.array(serviceGroupInputSchema).optional(),
  excludeGroups: z.array(serviceGroupInputSchema).optional(),
  priceTiers: z.array(priceTierInputSchema).optional(),
  badge: optionalTrimmedString(),
  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isTopTrek: z.boolean().optional(),
  featuredOrder: z.coerce.number().int().min(0).optional(),
  metaTitle: optionalTrimmedString(),
  metaDescription: optionalTrimmedString(),
  metaKeywords: z.array(z.string().trim().min(1)).optional(),
  focusKeyword: optionalTrimmedString(),
  ogImage: optionalTrimmedString(),
  canonicalUrl: optionalTrimmedString(),
  itinerary: z.array(itineraryDayInputSchema).optional(),
  departures: z.array(departureInputSchema).optional(),
  faqs: z.array(faqInputSchema).optional(),
  reviews: z.array(reviewInputSchema).optional(),
});

// Lenient schema for DRAFT updates so incomplete drafts can be re-saved in Edit mode.
export const tripDraftPatchSchema = tripPatchSchema.extend({
  area: z.string().trim().optional(),
  categories: z.array(z.string().trim().min(1)).optional(),
  tagline: z.string().trim().optional(),
  overview: z.string().trim().optional(),
  price: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? 0 : val),
    z.coerce.number().int().min(0).optional()
  ),
});
