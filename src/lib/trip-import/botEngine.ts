import "server-only";
import { slugifyClient } from "@/lib/admin-presets";
import { USD_EXCHANGE_RATE } from "@/lib/booking";
import { sanitizeRichHtml } from "@/lib/html-sanitize";
import {
  BOT_TONE_PRESETS,
  type BotToneId,
} from "@/lib/trip-import/botTonePresets";
import { getBotRuntimeConfig } from "@/lib/trip-import/botConfig";
import type { ExtractedSource } from "@/lib/trip-import/extractSource";
import {
  computeDocReadiness,
  runNepalTripFactCheck,
  type ReadinessCheckItem,
} from "@/lib/trip-import/factChecker";
import {
  autoLinkMediaAndGuides,
  pickBestImageForText,
} from "@/lib/trip-import/mediaAndGuideLinker";
import {
  DEPARTURE_STATUSES,
  SECTION_PLACEMENTS,
  SECTION_STYLES,
  SERVICE_ICONS,
  type ParsedCustomSection,
  type ParsedDeparture,
  type ParsedFaq,
  type ParsedItineraryDay,
  type ParsedPriceTier,
  type ParsedReview,
  type ParsedServiceGroup,
  type ParsedTrip,
} from "@/lib/trip-import/parseTaggedTrip";

export interface BotExtractionResult {
  trip: ParsedTrip;
  reviewFlags: string[];
  missingRequired: string[];
  warnings: string[];
  linkedGuidesCount: number;
  linkedImagesCount: number;
  readinessScore: number;
  readinessChecks: ReadinessCheckItem[];
}

export interface GuideExtractionResult {
  guide: {
    title: string;
    slug: string;
    subtitle: string;
    location: string;
    content: string;
    focusKeyword: string;
    metaTitle: string;
    metaDescription: string;
    heroImage: string;
  };
  readinessScore: number;
  readinessChecks: ReadinessCheckItem[];
  missingRequired: string[];
  reviewFlags: string[];
  warnings: string[];
  linkedImagesCount: number;
}

export interface JournalExtractionResult {
  post: {
    title: string;
    slug: string;
    subtitle: string;
    excerpt: string;
    content: string;
    category: string;
    tags: string[];
    readingTimeMin: number;
    metaTitle: string;
    metaDescription: string;
    metaKeywords: string[];
    focusKeyword: string;
    image: string;
  };
  readinessScore: number;
  readinessChecks: ReadinessCheckItem[];
  missingRequired: string[];
  reviewFlags: string[];
  warnings: string[];
  linkedImagesCount: number;
}

function asString(val: unknown): string {
  if (typeof val === "string") return val.trim();
  if (typeof val === "number" && Number.isFinite(val)) return String(val);
  return "";
}

function asIntString(val: unknown): string {
  const s = asString(val).replace(/,/g, "");
  const m = s.match(/\d+/);
  return m ? m[0] : "";
}

function asDecimalString(val: unknown): string {
  const s = asString(val).replace(/,/g, "");
  const m = s.match(/-?\d+(?:\.\d+)?/);
  return m ? m[0] : "";
}

function asStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

function normalizeDifficulty(raw: string): string {
  const lower = raw.toLowerCase();
  if (!lower) return "Moderate";
  if (lower.includes("extreme")) return "Extreme";
  if (
    lower.includes("strenuous") ||
    lower.includes("hard") ||
    lower.includes("demanding")
  ) {
    return "Strenuous";
  }
  if (lower.includes("challenging")) return "Challenging";
  if (
    lower.includes("easy") ||
    lower.includes("cultural") ||
    lower.includes("beginner")
  ) {
    return "Easy";
  }
  if (lower.includes("moderate")) return "Moderate";
  return raw;
}

function resolveToneInstruction(toneId: BotToneId, customTone?: string): string {
  const preset = BOT_TONE_PRESETS.find((t) => t.id === toneId);
  if (toneId === "custom" && customTone?.trim()) {
    return customTone.trim();
  }
  return preset?.instruction || BOT_TONE_PRESETS[0]!.instruction;
}

function tryParseJsonObject(rawText: string): Record<string, unknown> | null {
  const cleaned = rawText
    .replace(/^\s*```(?:json)?\s*\n?/i, "")
    .replace(/\n?\s*```\s*$/i, "")
    .replace(/,\s*([}\]])/g, "$1")
    .trim();
  if (!cleaned) return null;
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as Record<
          string,
          unknown
        >;
      } catch {
        return null;
      }
    }
    return null;
  }
}

/**
 * Shared resilient LLM JSON caller:
 * - Uses maxOutputTokens: 16384 so 15–20 day trips + FAQs don't truncate mid-JSON.
 * - Retries transient 429/500/502/503/504 across Gemini fallback models.
 * - Optional OpenAI fallback when OPENAI_API_KEY is configured and source is text.
 */
async function callLlmForJson(params: {
  prompt: string;
  source: ExtractedSource;
  maxOutputTokens?: number;
}): Promise<Record<string, unknown>> {
  const runtimeCfg = await getBotRuntimeConfig();
  const geminiKeys = runtimeCfg.geminiKeys;
  const openaiKey = runtimeCfg.openaiKey;

  if (geminiKeys.length === 0 && !(openaiKey && params.source.kind === "text")) {
    throw new Error(
      "No AI API key configured. Add a Gemini API Key in the AI Keys & Quota Manager above (or set GEMINI_API_KEY in .env)."
    );
  }

  const maxOutputTokens = params.maxOutputTokens ?? 16384;
  let primaryError = "";
  let lastError = "Extraction failed";

  if (geminiKeys.length > 0) {
    const modelChain = Array.from(
      new Set([
        runtimeCfg.geminiModel,
        "gemini-3.5-flash-lite",
        "gemini-2.5-flash",
      ])
    );

    const parts: Array<Record<string, unknown>> = [{ text: params.prompt }];
    if (params.source.kind === "pdf") {
      parts.push({
        inlineData: {
          mimeType: "application/pdf",
          data: params.source.base64,
        },
      });
    } else {
      parts.push({
        text: `\n\nSOURCE DOCUMENT (${params.source.label}):\n${params.source.text}`,
      });
    }

    const requestBody = JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens,
        responseMimeType: "application/json",
      },
    });

    keyLoop: for (let kIdx = 0; kIdx < geminiKeys.length; kIdx++) {
      const activeKey = geminiKeys[kIdx]!;
      const keyLabel = geminiKeys.length > 1 ? `Key #${kIdx + 1}, ` : "";

      for (let i = 0; i < modelChain.length; i++) {
        const candidateModel = modelChain[i]!;
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          candidateModel
        )}:generateContent?key=${encodeURIComponent(activeKey)}`;

        for (let retry = 0; retry < 2; retry++) {
          try {
            const attempt = await fetch(endpoint, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: requestBody,
              signal: AbortSignal.timeout(45000),
            });

            if (!attempt.ok) {
              const errText = await attempt.text().catch(() => "");
              const msg = `Gemini API error (${keyLabel}${candidateModel}, HTTP ${attempt.status}): ${
                errText.slice(0, 220) || "Request failed"
              }`;
              lastError = msg;
              if (!primaryError && attempt.status !== 404) {
                primaryError = msg;
              }

              // If this key is invalid/quota-exhausted (401/403/429) and another key exists, rotate immediately
              if (
                (attempt.status === 401 ||
                  attempt.status === 403 ||
                  attempt.status === 429) &&
                kIdx + 1 < geminiKeys.length
              ) {
                continue keyLoop;
              }

              const isTransient =
                attempt.status === 429 ||
                attempt.status === 500 ||
                attempt.status === 502 ||
                attempt.status === 503 ||
                attempt.status === 504;

              if (!isTransient && attempt.status !== 404) {
                throw new Error(msg);
              }
              if (isTransient && retry === 0 && i === 0) {
                await new Promise((r) => setTimeout(r, 1200));
                continue;
              }
              break;
            }

            const data = (await attempt.json()) as {
              candidates?: Array<{
                content?: { parts?: Array<{ text?: string }> };
              }>;
            };
            const rawJsonText =
              data.candidates?.[0]?.content?.parts
                ?.map((p) => p.text ?? "")
                .join("")
                .trim() || "";

            const parsed = tryParseJsonObject(rawJsonText);
            if (parsed) return parsed;

            lastError = `Model ${candidateModel} returned incomplete JSON.`;
            if (retry === 0) {
              await new Promise((r) => setTimeout(r, 1000));
            }
          } catch (err) {
            if (
              err instanceof Error &&
              err.message.startsWith("Gemini API error") &&
              !/429|500|502|503|504|404/.test(err.message)
            ) {
              throw err;
            }
            lastError =
              err instanceof Error
                ? err.message
                : "Network error calling Gemini API";
            if (!primaryError) primaryError = lastError;
            if (retry === 0 && i === 0) {
              await new Promise((r) => setTimeout(r, 1200));
            }
          }
        }
      }
    }
  }

  // Optional OpenAI secondary failover for text sources (DOCX / URL)
  if (openaiKey && params.source.kind === "text") {
    try {
      const openaiModel = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: openaiModel,
          temperature: 0.2,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: params.prompt },
            {
              role: "user",
              content: `SOURCE DOCUMENT (${params.source.label}):\n${params.source.text}`,
            },
          ],
        }),
        signal: AbortSignal.timeout(90000),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const content = data.choices?.[0]?.message?.content ?? "";
        const parsed = tryParseJsonObject(content);
        if (parsed) return parsed;
      }
    } catch {
      // Fall through to throw primary Gemini error
    }
  }

  throw new Error(primaryError || lastError);
}

function buildTripExtractionPrompt(toneId: BotToneId, customTone?: string): string {
  const toneInstruction = resolveToneInstruction(toneId, customTone);

  return `You are KUSHAL'S BOT, an expert Himalayan trekking & expedition data extraction assistant.
Extract the provided client document (PDF, DOCX, or webpage text) into a single valid JSON object.

TONE & VOICE INSTRUCTION:
${toneInstruction}

CRITICAL ANTI-HALLUCINATION & ACCURACY RULES:
1. NEVER invent prices, departures, reviews, distances (km), or walking hours if not present in the source. Leave unknown numeric fields as "" (empty string).
2. If the document includes pricing (either NPR or USD, or group price tiers), extract them accurately into "price", "priceUsd", and "priceTiers".
3. If the document begins with an SEO Keyword Research table (e.g., columns "Keyword | Volume | KD"), extract the keywords into "metaKeywords" and "focusKeyword", and IGNORE all "Volume" and "KD" numbers — never confuse search volume with price, days, or altitude.
4. For itinerary stages:
   - NEVER compress or summarize day descriptions ("note") into a short 1-sentence blurb! Preserve ALL route details, viewpoints, villages, pacing/rhythm advice, lodge arrival notes, and "Trekking tips:" from the source document as full, rich multi-paragraph text (separated by \n\n).
   - Use the OVERNIGHT / DESTINATION elevation for "altitude" (meters integer as string, e.g. "4950"). If a stage climbs a higher pass/summit (like Kala Patthar 5644m or Lobuche Summit 6119m) and then descends to sleep at a lower village, use the sleeping camp altitude if known or flag it in "reviewFlags".
   - Extract walking OR driving/bus duration into "durationHrs" (e.g. "5-6 hrs walk" or "6-7 hrs drive").
   - Normalize "dayLabel" to "Day 1", "Day 2", etc.
5. For "customSections", DO NOT skip, drop, or over-summarize ANY titled or numbered section from the source document! Keep 100% of the client's content, organized cleanly into separate titled sections (preserving bullet points "• ..." and "Step 1:", "Step 2:", etc. on separate lines with \n):
   - Keep "overview" clean and SEO-focused (2–3 crisp paragraphs introducing the trip + target keyword, using "## " subheadings if needed — do NOT dump all sub-topics into one giant wall of text in "overview").
   - Group any "Landscape" and "Culture" content together into ONE "Landscape & Culture" section at placement: "overview", style: "article".
   - Place key decision & flexibility sections ("Add-ons and Options", "How to Customize Your Trip", "Why Choose...", "Recent Updates and Developments", "Local Company vs International Company") at placement: "overview" so customers see them clearly organized in cards! Use style: "callout" for "Add-ons and Options" and "How to Customize Your Trip", and style: "article" for the others.
   - Place practical cost, logistics, & preparation sections ("Transportation Costs", "Accommodation During the Trek", "Food Expenses", "Drinking Water", "Guide & Porter Costs", "Gear & Equipment", "Travel Insurance", "Nepal Visa", "Tipping", "Tips for Saving Money", "Best Time / Season", "Permits") at placement: "know_before_you_go" (style: "article" or "note", and "warning" for Insurance/Altitude safety).
6. Group inclusions cleanly into "includeGroups" and exclusions into "excludeGroups" using icons from: ${SERVICE_ICONS.join(", ")}. Also provide flat arrays "includesFlat" and "excludesFlat".
7. Extract all FAQs into "faqs" ([{ "question": "...", "answer": "..." }]).
8. Return ONLY valid JSON matching this exact shape:
{
  "name": "string",
  "slug": "string (kebab-case without leading slash)",
  "countryName": "string (e.g. Nepal)",
  "regionName": "string (e.g. Everest, Annapurna, Langtang, Manaslu, Mustang)",
  "categoryNames": ["string (e.g. Trekking, Peak Climbing, Tours)"],
  "area": "string (display area e.g. Khumbu, Nepal)",
  "tagline": "string (compelling 1-sentence hook)",
  "overview": "string (2-4 clean editorial paragraphs)",
  "itineraryIntro": "string (concise logistics overview above Day 1)",
  "days": "string (integer days e.g. 14)",
  "maxAltitude": "string (integer meters e.g. 6476)",
  "difficulty": "Easy | Moderate | Challenging | Strenuous | Extreme",
  "price": "string (NPR integer if explicitly stated, else empty string)",
  "priceUsd": "string (USD integer if explicitly stated, else empty string)",
  "groupMax": "string (integer e.g. 12)",
  "seasonMonths": [3, 4, 5, 9, 10, 11],
  "startPoint": "string (e.g. Kathmandu)",
  "endPoint": "string (e.g. Kathmandu)",
  "highlights": ["string"],
  "gearList": ["string"],
  "includeGroups": [{ "title": "string", "icon": "guide", "subtitle": null, "items": ["string"] }],
  "excludeGroups": [{ "title": "string", "icon": "info", "subtitle": null, "items": ["string"] }],
  "includesFlat": ["string"],
  "excludesFlat": ["string"],
  "accommodationSummary": "string",
  "mealsSummary": "string",
  "transportSummary": "string",
  "weatherLocation": "string",
  "weatherLat": "string",
  "weatherLon": "string",
  "itinerary": [
    {
      "dayLabel": "Day 1",
      "title": "string",
      "altitude": "string (integer meters)",
      "note": "string (FULL multi-paragraph description preserving all landmarks, pacing advice, and Trekking tips — do NOT summarize into 1 sentence)",
      "meals": "string",
      "accommodation": "string",
      "distanceKm": "string",
      "durationHrs": "string",
      "transport": "string"
    }
  ],
  "customSections": [{ "title": "string", "content": "string (FULL text with \\n line breaks for bullets & steps)", "style": "article | callout | note | warning", "placement": "overview | itinerary | know_before_you_go | bottom" }],
  "priceTiers": [{ "minGroup": "1", "maxGroup": "1", "label": "1 person", "price": "", "priceUsd": "" }],
  "departures": [{ "startDate": "YYYY-MM-DD", "endDate": "YYYY-MM-DD", "status": "OPEN", "seatsTotal": "8", "priceOverride": "", "notes": "" }],
  "faqs": [{ "question": "string", "answer": "string" }],
  "reviews": [{ "authorName": "string", "authorCountry": "string", "rating": "5", "title": "string", "comment": "string", "tripDate": "string" }],
  "metaTitle": "string",
  "metaDescription": "string",
  "metaKeywords": ["string"],
  "focusKeyword": "string",
  "badge": "string",
  "reviewFlags": ["string"]
}`;
}

export async function runBotExtraction(params: {
  source: ExtractedSource;
  tone: BotToneId;
  customTone?: string;
  usdExchangeRate?: number;
  autoLinkMedia?: boolean;
  autoLinkGuides?: boolean;
}): Promise<BotExtractionResult> {
  const rawObj = await callLlmForJson({
    prompt: buildTripExtractionPrompt(params.tone, params.customTone),
    source: params.source,
    maxOutputTokens: 24576,
  });

  const exchangeRate =
    params.usdExchangeRate && params.usdExchangeRate > 0
      ? params.usdExchangeRate
      : USD_EXCHANGE_RATE;

  const normalizeGroups = (val: unknown): ParsedServiceGroup[] => {
    if (!Array.isArray(val)) return [];
    return val
      .map((g) => {
        const obj = (g ?? {}) as Record<string, unknown>;
        const rawIcon = asString(obj.icon).toLowerCase();
        const icon = (SERVICE_ICONS as readonly string[]).includes(rawIcon)
          ? rawIcon
          : "info";
        return {
          title: asString(obj.title) || "Included Services",
          icon,
          subtitle: asString(obj.subtitle) || null,
          items: asStringArray(obj.items),
        };
      })
      .filter((g) => g.items.length > 0);
  };

  const includeGroups = normalizeGroups(rawObj.includeGroups);
  const excludeGroups = normalizeGroups(rawObj.excludeGroups);
  const dedup = (arr: string[]) => Array.from(new Set(arr.filter(Boolean)));
  const includesFlat = dedup([
    ...asStringArray(rawObj.includesFlat),
    ...includeGroups.flatMap((g) => g.items),
  ]);
  const excludesFlat = dedup([
    ...asStringArray(rawObj.excludesFlat),
    ...excludeGroups.flatMap((g) => g.items),
  ]);

  const itinerary: ParsedItineraryDay[] = Array.isArray(rawObj.itinerary)
    ? rawObj.itinerary.map((d, idx) => {
        const obj = (d ?? {}) as Record<string, unknown>;
        return {
          dayLabel: asString(obj.dayLabel) || `Day ${idx + 1}`,
          title: asString(obj.title),
          altitude: asIntString(obj.altitude),
          note: asString(obj.note),
          meals: asString(obj.meals),
          accommodation: asString(obj.accommodation),
          distanceKm: asDecimalString(obj.distanceKm),
          durationHrs: asString(obj.durationHrs),
          transport: asString(obj.transport),
        };
      })
    : [];

  const customSections: ParsedCustomSection[] = Array.isArray(rawObj.customSections)
    ? rawObj.customSections
        .map((s) => {
          const obj = (s ?? {}) as Record<string, unknown>;
          const styleRaw = asString(obj.style).toLowerCase();
          const style = (SECTION_STYLES as readonly string[]).includes(styleRaw)
            ? styleRaw
            : "article";
          const placementRaw = asString(obj.placement).toLowerCase();
          const placement = (SECTION_PLACEMENTS as readonly string[]).includes(
            placementRaw
          )
            ? placementRaw
            : "know_before_you_go";
          return {
            title: asString(obj.title),
            content: asString(obj.content),
            style,
            placement,
          };
        })
        .filter((s) => s.title || s.content)
    : [];

  const priceTiers: ParsedPriceTier[] = Array.isArray(rawObj.priceTiers)
    ? rawObj.priceTiers
        .map((t) => {
          const obj = (t ?? {}) as Record<string, unknown>;
          const priceUsd = asIntString(obj.priceUsd);
          let price = asIntString(obj.price);
          if (!price && priceUsd) {
            price = String(Math.round(Number(priceUsd) * exchangeRate));
          }
          return {
            minGroup: asIntString(obj.minGroup) || "1",
            maxGroup: asIntString(obj.maxGroup) || "1",
            label: asString(obj.label),
            price,
            priceUsd,
          };
        })
        .filter((t) => t.price)
    : [];

  const departures: ParsedDeparture[] = Array.isArray(rawObj.departures)
    ? rawObj.departures
        .map((d) => {
          const obj = (d ?? {}) as Record<string, unknown>;
          const stRaw = asString(obj.status).toUpperCase();
          const status = (DEPARTURE_STATUSES as readonly string[]).includes(stRaw)
            ? stRaw
            : "OPEN";
          return {
            startDate: asString(obj.startDate),
            endDate: asString(obj.endDate),
            status,
            seatsTotal: asIntString(obj.seatsTotal) || "8",
            priceOverride: asIntString(obj.priceOverride),
            notes: asString(obj.notes),
          };
        })
        .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d.startDate))
    : [];

  const faqs: ParsedFaq[] = Array.isArray(rawObj.faqs)
    ? rawObj.faqs
        .map((f) => {
          const obj = (f ?? {}) as Record<string, unknown>;
          return {
            question: asString(obj.question),
            answer: asString(obj.answer),
          };
        })
        .filter((f) => f.question && f.answer)
    : [];

  const reviews: ParsedReview[] = Array.isArray(rawObj.reviews)
    ? rawObj.reviews
        .map((r) => {
          const obj = (r ?? {}) as Record<string, unknown>;
          return {
            authorName: asString(obj.authorName),
            authorCountry: asString(obj.authorCountry),
            rating: asIntString(obj.rating) || "5",
            title: asString(obj.title),
            comment: asString(obj.comment),
            tripDate: asString(obj.tripDate),
          };
        })
        .filter((r) => r.authorName && r.comment)
    : [];

  const seasonMonths = Array.isArray(rawObj.seasonMonths)
    ? Array.from(
        new Set(
          rawObj.seasonMonths
            .map((m) => Number(m))
            .filter((n) => Number.isInteger(n) && n >= 1 && n <= 12)
        )
      )
    : [];

  const name = asString(rawObj.name);
  const rawSlug = asString(rawObj.slug).replace(/^\/+/, "");
  const slug = rawSlug ? slugifyClient(rawSlug) : slugifyClient(name);

  let price = asIntString(rawObj.price);
  const priceUsd = asIntString(rawObj.priceUsd);
  const extraWarnings: string[] = [];
  if (!price && priceUsd) {
    price = String(Math.round(Number(priceUsd) * exchangeRate));
    extraWarnings.push(
      `Calculated NPR price (${Number(price).toLocaleString("en-US")}) from USD $${priceUsd} @ ${exchangeRate} — verify before publishing.`
    );
  }

  const baseTrip: ParsedTrip = {
    name,
    slug,
    countryName: asString(rawObj.countryName) || "Nepal",
    regionName: asString(rawObj.regionName),
    categoryNames: asStringArray(rawObj.categoryNames),
    area: asString(rawObj.area),
    tagline: asString(rawObj.tagline),
    overview: asString(rawObj.overview),
    itineraryIntro: asString(rawObj.itineraryIntro),
    days:
      asIntString(rawObj.days) ||
      (itinerary.length > 0 ? String(itinerary.length) : ""),
    maxAltitude: asIntString(rawObj.maxAltitude),
    difficulty: normalizeDifficulty(asString(rawObj.difficulty)),
    price,
    priceUsd,
    groupMax: asIntString(rawObj.groupMax) || "12",
    seasonMonths: seasonMonths.length > 0 ? seasonMonths : [3, 4, 5, 9, 10, 11],
    startPoint: asString(rawObj.startPoint) || "Kathmandu",
    endPoint: asString(rawObj.endPoint) || "Kathmandu",
    highlights: asStringArray(rawObj.highlights),
    gearList: asStringArray(rawObj.gearList),
    includeGroups,
    excludeGroups,
    includesFlat,
    excludesFlat,
    accommodationSummary: asString(rawObj.accommodationSummary),
    mealsSummary: asString(rawObj.mealsSummary),
    transportSummary: asString(rawObj.transportSummary),
    weatherLocation: asString(rawObj.weatherLocation),
    weatherLat: asDecimalString(rawObj.weatherLat),
    weatherLon: asDecimalString(rawObj.weatherLon),
    itinerary,
    customSections,
    priceTiers,
    departures,
    faqs,
    reviews,
    metaTitle: asString(rawObj.metaTitle),
    metaDescription: asString(rawObj.metaDescription),
    metaKeywords: asStringArray(rawObj.metaKeywords),
    focusKeyword: asString(rawObj.focusKeyword),
    badge: asString(rawObj.badge),
  };

  const { trip: enrichedTrip, linkedGuidesCount, linkedImagesCount } =
    await autoLinkMediaAndGuides(baseTrip, {
      autoLinkMedia: params.autoLinkMedia,
      autoLinkGuides: params.autoLinkGuides,
    });

  const factCheck = runNepalTripFactCheck(enrichedTrip);
  const llmFlags = asStringArray(rawObj.reviewFlags);

  return {
    trip: enrichedTrip,
    reviewFlags: Array.from(new Set([...llmFlags, ...factCheck.reviewFlags])),
    missingRequired: factCheck.missingRequired,
    warnings: [
      ...(params.source.warnings ?? []),
      ...extraWarnings,
      ...factCheck.warnings,
    ],
    linkedGuidesCount,
    linkedImagesCount,
    readinessScore: factCheck.readinessScore,
    readinessChecks: factCheck.readinessChecks,
  };
}

export async function runGuideBotExtraction(params: {
  source: ExtractedSource;
  tone: BotToneId;
  customTone?: string;
  autoLinkMedia?: boolean;
}): Promise<GuideExtractionResult> {
  const toneInstruction = resolveToneInstruction(params.tone, params.customTone);
  const prompt = `You are KUSHAL'S BOT, creating a structured Himalayan Travel Guide from the provided client document.

TONE & VOICE INSTRUCTION:
${toneInstruction}

RULES:
- Ignore Search Volume / KD columns if an SEO keyword table exists; extract keywords into focusKeyword / metaDescription naturally.
- Format "content" as clean semantic HTML using only <h2>, <h3>, <p>, <ul>, <li>, <strong>, <blockquote> tags (with scannable sections and practical Nepal trail advice).
- Return ONLY valid JSON with this exact shape:
{
  "title": "string",
  "slug": "string (kebab-case without leading slash)",
  "subtitle": "string (1 concise sentence)",
  "location": "string (e.g. Khumbu, Nepal)",
  "content": "string (clean semantic HTML)",
  "focusKeyword": "string",
  "metaTitle": "string",
  "metaDescription": "string",
  "reviewFlags": ["string"]
}`;

  const rawObj = await callLlmForJson({
    prompt,
    source: params.source,
    maxOutputTokens: 12288,
  });

  const title = asString(rawObj.title) || "Untitled Travel Guide";
  const rawSlug = asString(rawObj.slug).replace(/^\/+/, "");
  const slug = rawSlug ? slugifyClient(rawSlug) : slugifyClient(title);
  const subtitle = asString(rawObj.subtitle);
  const location = asString(rawObj.location) || "Nepal";
  const content = sanitizeRichHtml(asString(rawObj.content));
  const focusKeyword = asString(rawObj.focusKeyword);
  const metaTitle = asString(rawObj.metaTitle) || title;
  const metaDescription = asString(rawObj.metaDescription) || subtitle;

  const heroImage =
    params.autoLinkMedia !== false
      ? await pickBestImageForText(
          `${title} ${location} ${focusKeyword}`,
          "/images/trips/kathmandu.jpg",
          { folder: "trips", labelSlug: slug }
        )
      : "/images/trips/kathmandu.jpg";

  const { readinessScore, readinessChecks } = computeDocReadiness({
    title,
    content,
    metaTitle,
    metaDescription,
    focusKeyword,
    image: heroImage,
  });

  const missingRequired: string[] = [];
  if (!title || title.length < 4) missingRequired.push("Guide title");
  if (content.replace(/<[^>]+>/g, " ").trim().length < 100) {
    missingRequired.push("Guide body content");
  }

  return {
    guide: {
      title,
      slug,
      subtitle,
      location,
      content,
      focusKeyword,
      metaTitle,
      metaDescription,
      heroImage,
    },
    readinessScore,
    readinessChecks,
    missingRequired,
    reviewFlags: asStringArray(rawObj.reviewFlags),
    warnings: [...(params.source.warnings ?? [])],
    linkedImagesCount: params.autoLinkMedia !== false ? 1 : 0,
  };
}

export async function runJournalBotExtraction(params: {
  source: ExtractedSource;
  tone: BotToneId;
  customTone?: string;
  autoLinkMedia?: boolean;
}): Promise<JournalExtractionResult> {
  const toneInstruction = resolveToneInstruction(params.tone, params.customTone);
  const prompt = `You are KUSHAL'S BOT, creating a Himalayan Field Journal / Blog article from the provided client document.

TONE & VOICE INSTRUCTION:
${toneInstruction}

RULES:
- Include practical FAQ-style <h3> headings ending with "?" where natural so AEO answer extraction works well.
- Ignore Search Volume / KD numbers if an SEO table is present; capture keywords in metaKeywords & focusKeyword.
- Format "content" as clean semantic HTML using only <h2>, <h3>, <p>, <ul>, <li>, <strong>, <blockquote>.
- Return ONLY valid JSON matching:
{
  "title": "string",
  "slug": "string (kebab-case without leading slash)",
  "subtitle": "string",
  "excerpt": "string (2-3 sentence summary)",
  "content": "string (clean semantic HTML)",
  "category": "string (e.g. Trail Dispatch, Gear & Preparation, Altitude & Safety, Culture)",
  "tags": ["string"],
  "readingTimeMin": 6,
  "metaTitle": "string",
  "metaDescription": "string",
  "metaKeywords": ["string"],
  "focusKeyword": "string",
  "reviewFlags": ["string"]
}`;

  const rawObj = await callLlmForJson({
    prompt,
    source: params.source,
    maxOutputTokens: 12288,
  });

  const title = asString(rawObj.title) || "Untitled Journal Dispatch";
  const rawSlug = asString(rawObj.slug).replace(/^\/+/, "");
  const slug = rawSlug ? slugifyClient(rawSlug) : slugifyClient(title);
  const subtitle = asString(rawObj.subtitle);
  const excerpt = asString(rawObj.excerpt) || subtitle;
  const content = sanitizeRichHtml(asString(rawObj.content));
  const category = asString(rawObj.category) || "Field Dispatch";
  const tags = asStringArray(rawObj.tags);
  const readingTimeMin = Math.max(
    2,
    Math.min(25, Number(asIntString(rawObj.readingTimeMin)) || 5)
  );
  const focusKeyword = asString(rawObj.focusKeyword);
  const metaKeywords = asStringArray(rawObj.metaKeywords);
  const metaTitle = asString(rawObj.metaTitle) || title;
  const metaDescription = asString(rawObj.metaDescription) || excerpt;

  const image =
    params.autoLinkMedia !== false
      ? await pickBestImageForText(
          `${title} ${category} ${tags.join(" ")} ${focusKeyword}`,
          "/images/trips/everest.jpg",
          { folder: "blog", labelSlug: slug }
        )
      : "/images/trips/everest.jpg";

  const { readinessScore, readinessChecks } = computeDocReadiness({
    title,
    content,
    metaTitle,
    metaDescription,
    focusKeyword,
    image,
  });

  const missingRequired: string[] = [];
  if (!title || title.length < 4) missingRequired.push("Article title");
  if (content.replace(/<[^>]+>/g, " ").trim().length < 100) {
    missingRequired.push("Article content");
  }

  return {
    post: {
      title,
      slug,
      subtitle,
      excerpt,
      content,
      category,
      tags,
      readingTimeMin,
      metaTitle,
      metaDescription,
      metaKeywords,
      focusKeyword,
      image,
    },
    readinessScore,
    readinessChecks,
    missingRequired,
    reviewFlags: asStringArray(rawObj.reviewFlags),
    warnings: [...(params.source.warnings ?? [])],
    linkedImagesCount: params.autoLinkMedia !== false ? 1 : 0,
  };
}
