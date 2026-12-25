import { DEFAULT_GEAR_TEMPLATE } from "./admin-presets";
import type { TripCustomSectionDTO, TripDTO } from "./types";
import { formatSeasonRange } from "./weather-locations";

export type EssentialGuideTopicKey =
  | "difficulty"
  | "best-time"
  | "accommodation"
  | "food-meals"
  | "transportation"
  | "permits"
  | "altitude-sickness"
  | "safety";

export interface ResolvedEssentialGuide {
  id: string;
  topicKey: EssentialGuideTopicKey | "custom";
  title: string;
  content: string;
  isFallback: boolean;
}

export const ESSENTIAL_TOPIC_ORDER: EssentialGuideTopicKey[] = [
  "difficulty",
  "best-time",
  "accommodation",
  "food-meals",
  "transportation",
  "permits",
  "altitude-sickness",
  "safety",
];

/**
 * Ensures the main H1 includes both the primary trekking keyword and duration
 * (e.g. "Everest Base Camp Trek – 14 Days") unless days are already present in the title.
 */
export function formatTripHeadline(name: string, days: number): string {
  const cleanName = name.trim();
  if (days <= 0 || /\b\d+\s*-?\s*days?\b/i.test(cleanName)) {
    return cleanName;
  }
  return `${cleanName} – ${days} ${days === 1 ? "Day" : "Days"}`;
}

export function detectEssentialTopic(
  title: string
): EssentialGuideTopicKey | "custom" {
  const t = title.toLowerCase();
  if (/difficult|fitness|grade|challeng|physical|stamina|terrain/.test(t)) {
    return "difficulty";
  }
  if (/best\s*time|season|weather|month|climate/.test(t)) {
    return "best-time";
  }
  if (/accommodat|teahouse|lodge|hotel|sleep|stay/.test(t)) {
    return "accommodation";
  }
  if (/food|meal|water|dining|eat|menu|beverage/.test(t)) {
    return "food-meals";
  }
  if (/transport|flight|lukla|drive|jeep|bus|transfer/.test(t)) {
    return "transportation";
  }
  if (/permit|tims|acap|mcap|rap|entry\s*rule|paperwork|fee/.test(t)) {
    return "permits";
  }
  if (/altitude|ams|acclimati|elevation|sickness/.test(t)) {
    return "altitude-sickness";
  }
  if (/safety|rescue|evacuat|insurance|guide|emergenc|oximeter/.test(t)) {
    return "safety";
  }
  return "custom";
}

function buildFallbackGuideContent(
  topic: EssentialGuideTopicKey,
  trip: TripDTO
): { title: string; content: string } {
  const seasonLabel = formatSeasonRange(trip.seasonMonths);
  const altLabel =
    trip.maxAltitude > 0
      ? `${trip.maxAltitude.toLocaleString("en-US")} m`
      : "high mountain passes";
  const accommodationLabel =
    trip.accommodationSummary?.trim() ||
    "Comfortable Kathmandu hotel and family-run mountain teahouses along the route";
  const mealsLabel =
    trip.mealsSummary?.trim() ||
    (trip.days > 1
      ? "Daily hot Breakfast, Lunch, and Dinner ordered fresh from mountain lodge menus"
      : "Freshly prepared meals as listed in your day program");
  const transportLabel =
    trip.transportSummary?.trim() ||
    `Airport transfers, ${trip.start} – ${trip.end} logistics, and scheduled domestic flights or private vehicles`;

  switch (topic) {
    case "difficulty": {
      const isHighAlpine = trip.maxAltitude >= 4500;
      return {
        title: "Difficulty & Physical Preparation",
        content: isHighAlpine
          ? `Rated **${trip.difficulty}** over ${trip.days} ${trip.days === 1 ? "day" : "days"} reaching **${altLabel}**, this route rewards steady endurance rather than technical climbing skills.\n\n- Expect **5 to 7 hours of walking** across mountain trails, stone steps, and high-altitude glacial terrain.\n- Regular brisk walks, light cardio, and gradual pacing on the trail are ideal preparation.`
          : `Rated **${trip.difficulty}** over ${trip.days} ${trip.days === 1 ? "day" : "days"} reaching **${altLabel}**, this route rewards a steady, comfortable pace rather than technical skills.\n\n- Expect **4 to 6 hours of walking** along stone steps, village paths, and scenic forest ridges.\n- Everyday walking fitness and regular light walks beforehand are plenty to enjoy the trail.`,
      };
    }
    case "best-time":
      return {
        title: "Best Time to Trek",
        content: `The prime trekking window for ${trip.name} is **${seasonLabel}**, when Himalayan visibility, trail stability, and lodge services are at their finest.\n\n- **Spring (March–May):** Mild daytime trail temperatures, glowing rhododendron ridges, and stable morning mountain vistas.\n- **Autumn (September–November):** Crystal-clear post-monsoon air, dry underfoot conditions, and crisp starry mountain nights.`,
      };
    case "accommodation":
      return {
        title: "Accommodation Along the Route",
        content: `${accommodationLabel}.\n\n- In Kathmandu, you stay in a handpicked comfort hotel with en-suite bathroom, Wi-Fi, and breakfast included.\n- On the trail in ${trip.area}, nights are spent in welcoming locally owned teahouses with twin-share rooms, extra blankets, and heated communal dining halls.`,
      };
    case "food-meals":
      return {
        title: "Food, Meals & Drinking Water",
        content: `${mealsLabel}.\n\n- Nutritious mountain staples include Nepali **Dal Bhat**, garlic soup, sherpa stew, momos, noodle stir-fries, pasta, porridge, and eggs.\n- Boiled drinking water is available at every lodge, or purify spring water using a filter bottle or purification tablets.`,
      };
    case "transportation":
      return {
        title: "Transportation & Trailhead Logistics",
        content: `${transportLabel}.\n\n- Nepal Frontier Trek coordinates every airport pickup, domestic flight check-in, and private overland transfer directly from our Thamel operations desk.\n- Keeping 1–2 buffer days in Kathmandu is advised whenever mountain airstrip flights are involved.`,
      };
    case "permits":
      return {
        title: "Trekking Permits & Entry Fees",
        content: `All required conservation area, national park, rural municipality, and restricted-area permits for **${trip.area}** are pre-arranged by Nepal Frontier Trek.\n\n- Bring a valid passport (minimum 6 months validity), a valid Nepal tourist visa, and 2 passport-sized photographs.\n- All standard government permit fees and official documentation are transparently included in your package price.`,
      };
    case "altitude-sickness":
      return {
        title: "Altitude Sickness & Acclimatization",
        content: `With a high point of **${altLabel}**, gradual ascent and proactive hydration are central to our schedule.\n\n- Itineraries follow **\"climb high, sleep low\"** staging with dedicated acclimatization days where required.\n- Drink **3 to 4 litres of fluids daily**, walk at a conversational pace, and notify your guide immediately if mild headache, nausea, or poor sleep appears.`,
      };
    case "safety":
      return {
        title: "Safety, Guides & Emergency Support",
        content: `Every ${trip.name} departure is led by government-licensed, English-speaking Nepal Frontier Trek mountain guides trained in wilderness first aid.\n\n- Twice-daily **pulse oximeter** oxygen saturation checks and comprehensive medical kits on every trek.\n- 24/7 Thamel operations coordination and rapid **helicopter evacuation dispatch** in coordination with your mandatory high-altitude travel insurance.`,
      };
  }
}

/**
 * Resolves the 8 canonical Know-Before-You-Go SEO topics + any custom sections.
 * Admin-curated sections always take priority over smart fallbacks.
 */
export function buildResolvedEssentialGuides(
  trip: TripDTO
): ResolvedEssentialGuide[] {
  const existing = (trip.customSections ?? []).filter(
    (s) => s.placement === "know_before_you_go"
  );

  const byTopic = new Map<EssentialGuideTopicKey, ResolvedEssentialGuide>();
  const customExtras: ResolvedEssentialGuide[] = [];

  for (const sec of existing) {
    const topicKey = detectEssentialTopic(sec.title);
    if (topicKey !== "custom" && !byTopic.has(topicKey)) {
      byTopic.set(topicKey, {
        id: sec.id,
        topicKey,
        title: sec.title,
        content: sec.content,
        isFallback: false,
      });
    } else {
      customExtras.push({
        id: sec.id,
        topicKey: "custom",
        title: sec.title,
        content: sec.content,
        isFallback: false,
      });
    }
  }

  const ordered: ResolvedEssentialGuide[] = ESSENTIAL_TOPIC_ORDER.map(
    (topicKey) => {
      const present = byTopic.get(topicKey);
      if (present) return present;
      const fallback = buildFallbackGuideContent(topicKey, trip);
      return {
        id: `auto-${topicKey}`,
        topicKey,
        title: fallback.title,
        content: fallback.content,
        isFallback: true,
      };
    }
  );

  return [...ordered, ...customExtras];
}

export function extractWhyChooseSection(trip: TripDTO): {
  whyChooseSection: TripCustomSectionDTO;
  remainingOverviewSections: TripCustomSectionDTO[];
} {
  const overviewSecs = (trip.customSections ?? []).filter(
    (s) => s.placement === "overview"
  );
  const idx = overviewSecs.findIndex((s) => /why\s+choose/i.test(s.title));
  if (idx !== -1) {
    const whyChooseSection = overviewSecs[idx]!;
    const remainingOverviewSections = overviewSecs.filter((_, i) => i !== idx);
    return { whyChooseSection, remainingOverviewSections };
  }

  const altNote =
    trip.maxAltitude > 0
      ? `up to ${trip.maxAltitude.toLocaleString("en-US")} m`
      : "across Nepal's finest mountain trails";

  const fallbackSection: TripCustomSectionDTO = {
    id: "auto-why-choose",
    title: `Why Choose ${trip.name} with Nepal Frontier Trek?`,
    style: "callout",
    placement: "overview",
    content: `Designed by Kathmandu mountain specialists, our ${trip.days}-day ${trip.name} blends scenic trail pacing ${altNote} with direct local Sherpa leadership.\n\n- **Certified Local Mountain Team:** Led by government-licensed Sherpa and alpine guides with fair porter welfare standards.\n- **Acclimatization-First Pacing:** Unhurried daily stages, pulse-oximetry monitoring, and flexible rest stops built for safety.\n- **All-Inclusive Permit & Logistics Transparency:** Permits, TIMS, teahouse meals, and airport-to-trail transfers handled end-to-end with small groups capped at ${trip.groupMax} guests.\n- **24/7 Thamel Operations Support:** Real-time weather routing and emergency rescue coordination from booking to safe return.`,
  };

  return {
    whyChooseSection: fallbackSection,
    remainingOverviewSections: overviewSecs,
  };
}

export function resolveGearList(trip: TripDTO): string[] {
  if (trip.gearList && trip.gearList.length > 0) {
    return trip.gearList;
  }
  if (
    trip.categories.some(
      (c) =>
        c === "trekking" || c === "peak-climbing" || c === "short-trek"
    )
  ) {
    return DEFAULT_GEAR_TEMPLATE;
  }
  return [];
}
