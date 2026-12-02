import {
  DEFAULT_EXCLUDE_GROUPS_TEMPLATE,
  DEFAULT_GEAR_TEMPLATE,
  DEFAULT_INCLUDE_GROUPS_TEMPLATE,
} from "../lib/admin-presets";
import type {
  TripCustomSectionDTO,
  TripPriceTierDTO,
  TripServiceGroupDTO,
} from "../lib/types";

export interface PrioritySeoPackage {
  seoPriority: number;
  slug: string;
  name: string;
  badge: string;
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  metaKeywords: string[];
  accommodationSummary: string;
  mealsSummary: string;
  transportSummary: string;
  tagline: string;
  overview: string;
  itineraryIntro: string;
  highlights: string[];
  priceUsd: number;
  priceTiers: TripPriceTierDTO[];
  includeGroups: TripServiceGroupDTO[];
  excludeGroups: TripServiceGroupDTO[];
  gearList: string[];
  customSections: TripCustomSectionDTO[];
  faqs: { question: string; answer: string }[];
}

function makePriceTiers(baseUsd: number): TripPriceTierDTO[] {
  const soloUsd = Math.round(baseUsd * 1.15);
  const duoUsd = baseUsd;
  const smallUsd = Math.round(baseUsd * 0.92);
  const groupUsd = Math.round(baseUsd * 0.85);
  return [
    {
      id: "tier-1",
      minGroup: 1,
      maxGroup: 1,
      label: "1 person (Private Solo)",
      price: soloUsd * 135,
      priceUsd: soloUsd,
    },
    {
      id: "tier-2",
      minGroup: 2,
      maxGroup: 3,
      label: "2 – 3 people",
      price: duoUsd * 135,
      priceUsd: duoUsd,
    },
    {
      id: "tier-3",
      minGroup: 4,
      maxGroup: 6,
      label: "4 – 6 people",
      price: smallUsd * 135,
      priceUsd: smallUsd,
    },
    {
      id: "tier-4",
      minGroup: 7,
      maxGroup: 12,
      label: "7 – 12 people",
      price: groupUsd * 135,
      priceUsd: groupUsd,
    },
  ];
}

function buildIncludeGroups(
  transportItems: string[],
  permitItems: string[]
): TripServiceGroupDTO[] {
  return DEFAULT_INCLUDE_GROUPS_TEMPLATE.map((grp) => {
    if (grp.id === "inc-transport") {
      return { ...grp, items: transportItems };
    }
    if (grp.id === "inc-permits") {
      return { ...grp, items: permitItems };
    }
    return grp;
  });
}

interface PackageSpec {
  seoPriority: number;
  slug: string;
  name: string;
  badge: string;
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  metaKeywords: string[];
  accommodationSummary: string;
  mealsSummary: string;
  transportSummary: string;
  tagline: string;
  overview: string;
  itineraryIntro: string;
  highlights: string[];
  priceUsd: number;
  transportIncludes: string[];
  permitIncludes: string[];
  whyChoose: string;
  difficulty: string;
  bestTime: string;
  accommodation: string;
  foodMeals: string;
  transportation: string;
  permits: string;
  altitudeSickness: string;
  safety: string;
  extraGear?: string[];
  faqs: { question: string; answer: string }[];
}

function toPriorityPackage(spec: PackageSpec): PrioritySeoPackage {
  const customSections: TripCustomSectionDTO[] = [
    {
      id: "sec-why-choose",
      title: `Why Choose ${spec.name} with Nepal Frontier Trek?`,
      content: spec.whyChoose,
      style: "callout",
      placement: "overview",
    },
    {
      id: "guide-difficulty",
      title: "Difficulty & Physical Fitness",
      content: spec.difficulty,
      style: "article",
      placement: "know_before_you_go",
    },
    {
      id: "guide-best-time",
      title: "Best Time to Trek",
      content: spec.bestTime,
      style: "article",
      placement: "know_before_you_go",
    },
    {
      id: "guide-accommodation",
      title: "Accommodation in Kathmandu & Teahouses",
      content: spec.accommodation,
      style: "article",
      placement: "know_before_you_go",
    },
    {
      id: "guide-food-meals",
      title: "Food, Meals & Drinking Water",
      content: spec.foodMeals,
      style: "article",
      placement: "know_before_you_go",
    },
    {
      id: "guide-transportation",
      title: "Transportation & Route Access",
      content: spec.transportation,
      style: "article",
      placement: "know_before_you_go",
    },
    {
      id: "guide-permits",
      title: "Required Trekking Permits & Fees",
      content: spec.permits,
      style: "article",
      placement: "know_before_you_go",
    },
    {
      id: "guide-altitude-sickness",
      title: "Altitude Sickness & Acclimatization",
      content: spec.altitudeSickness,
      style: "article",
      placement: "know_before_you_go",
    },
    {
      id: "guide-safety",
      title: "Safety, Sherpa Guides & Evacuation",
      content: spec.safety,
      style: "article",
      placement: "know_before_you_go",
    },
  ];

  return {
    seoPriority: spec.seoPriority,
    slug: spec.slug,
    name: spec.name,
    badge: spec.badge,
    metaTitle: spec.metaTitle,
    metaDescription: spec.metaDescription,
    focusKeyword: spec.focusKeyword,
    metaKeywords: spec.metaKeywords,
    accommodationSummary: spec.accommodationSummary,
    mealsSummary: spec.mealsSummary,
    transportSummary: spec.transportSummary,
    tagline: spec.tagline,
    overview: spec.overview,
    itineraryIntro: spec.itineraryIntro,
    highlights: spec.highlights,
    priceUsd: spec.priceUsd,
    priceTiers: makePriceTiers(spec.priceUsd),
    includeGroups: buildIncludeGroups(
      spec.transportIncludes,
      spec.permitIncludes
    ),
    excludeGroups: DEFAULT_EXCLUDE_GROUPS_TEMPLATE,
    gearList: spec.extraGear
      ? [...DEFAULT_GEAR_TEMPLATE, ...spec.extraGear]
      : DEFAULT_GEAR_TEMPLATE,
    customSections,
    faqs: spec.faqs,
  };
}

const RAW_SPECS: PackageSpec[] = [
  // 1. Everest Base Camp Trek
  {
    seoPriority: 1,
    slug: "everest-base-camp-trek",
    name: "Everest Base Camp Trek",
    badge: "#1 Classic Khumbu",
    metaTitle: "Everest Base Camp Trek 14 Days | Nepal Frontier Trek",
    metaDescription:
      "Join our 14-day Everest Base Camp Trek from Kathmandu to 5,644m Kala Patthar with certified Sherpa guides, Lukla flights, permits, and safe acclimatization.",
    focusKeyword: "Everest Base Camp Trek",
    metaKeywords: [
      "Everest Base Camp Trek",
      "Everest Base Camp Trek 14 Days",
      "EBC Trek cost",
      "Everest Base Camp itinerary",
      "Kala Patthar trek",
      "Nepal Frontier Trek",
    ],
    accommodationSummary: "Kathmandu 3-Star Hotel & Khumbu Mountain Lodges",
    mealsSummary: "Daily Breakfast, Lunch & Dinner on Trail",
    transportSummary: "Round-Trip Lukla Flights & Private Airport Transfers",
    tagline:
      "The 14-day classic Himalayan journey to Everest Base Camp (5,364 m) and Kala Patthar (5,644 m).",
    overview:
      "Walking from the cliffside runway at Lukla into the heart of the Solukhumbu, the 14-day Everest Base Camp Trek links vibrant Sherpa market towns, suspended prayer-flag bridges, and ancient monasteries before emerging onto the lateral moraine of the Khumbu Glacier.\n\nOperated directly from our Thamel headquarters by **Nepal Frontier Trek**, this itinerary builds in two essential acclimatisation days at Namche Bazaar (3,440 m) and Dingboche (4,410 m) so you reach both Everest Base Camp (5,364 m) and the sunrise summit ridge of Kala Patthar (5,644 m) feeling strong and steady.",
    itineraryIntro:
      "This 14-day Khumbu schedule maintains a conservative altitude gain above 3,000 m with two scheduled acclimatisation days at Namche Bazaar and Dingboche.",
    highlights: [
      "Kala Patthar Dawn Panorama: Watch first light ignite Everest, Nuptse, Pumori, and Lhotse from 5,644 m.",
      "Stand at Everest Base Camp (5,364 m): Walk across glacial moraine beside the towering Khumbu Icefall.",
      "Sherpa Heartlands of Namche Bazaar: Acclimatize above the bustling horseshoe amphitheatre with views of Thamserku.",
      "Tengboche Monastery Puja: Experience evening Buddhist chanting beneath the fluted spire of Ama Dablam.",
      "Double Acclimatisation Safety Profile: Rest days at Namche (3,440 m) and Dingboche (4,410 m) boost summit comfort.",
      "Scenic Lukla Mountain Flights: Experience one of aviation's great alpine approaches directly into the Khumbu.",
    ],
    priceUsd: 1370,
    transportIncludes: [
      "Private airport transfers in Kathmandu upon arrival and departure",
      "Round-trip domestic mountain flights: Kathmandu / Manthali (Ramechhap) – Lukla – Kathmandu",
      "All domestic airport taxes, baggage allowances, and flight operations monitoring",
    ],
    permitIncludes: [
      "Sagarmatha National Park Entry Permit fee included",
      "Khumbu Pasang Lhamu Rural Municipality Local Entry Fee included",
      "24/7 Thamel operations desk, pulse oximeter monitoring & rescue underwriting",
    ],
    whyChoose:
      "Nepal Frontier Trek runs Everest Base Camp departures directly with senior Khumbu Sherpa guides who know every lodge owner, weather shift, and side-ridge acclimatisation walk along the Dudh Koshi.\n\n- **Two Proven Acclimatisation Days:** Zero rushed scheduling between Lukla and Gorak Shep.\n- **Flight-Delay Priority Desk:** Active coordination for Kathmandu/Manthali–Lukla departures.\n- **All Khumbu Permits Covered:** Both Sagarmatha National Park and Khumbu Rural Municipality fees included upfront.\n- **Private & Small-Group Departures:** Capped at 8 trekkers with 1:2 porter support.",
    difficulty:
      "Graded **Challenging** due to high elevation above 5,000 m rather than technical climbing. Daily stages average **5 to 7 hours** on well-defined stone steps, suspension bridges, and uneven glacial moraine.\n\n## Conditioning Advice\n\n- Focus 6–8 weeks prior on uphill stair climbing, brisk cardio, and back-to-back weekend hikes carrying a 5–6 kg daypack.",
    bestTime:
      "Peak Khumbu clarity arrives during **Spring (March–May)** and **Autumn (September–November)**.\n\n- **March–May:** Blooming rhododendrons below Namche, milder daytime ridge air, and expedition tents pitched at EBC.\n- **September–November:** Razor-sharp post-monsoon skies across Everest, Lhotse, and Ama Dablam.",
    accommodation:
      "You spend 2–3 nights in a centrally located comfort hotel in Kathmandu and 11 nights in family-owned Khumbu teahouses.\n\n- Lower villages (Phakding, Namche, Tengboche) offer comfortable rooms, bakeries, and attached baths on request.\n- Higher camps (Lobuche, Gorak Shep) feature simpler heated dining halls and warm blankets.",
    foodMeals:
      "Breakfast, lunch, and dinner are included every day on the trail.\n\n- Popular dishes include **Dal Bhat** (ideal for energy above 4,000 m), garlic soup, Sherpa stew, momos, pasta, porridge, and eggs.\n- Boiled water or filtered spring water treated with purification drops helps reduce single-use trail plastic.",
    transportation:
      "Most trekkers fly 30–35 minutes into Tenzing-Hillary Airport, Lukla.\n\n- During peak spring and autumn windows (Mar–May & Oct–Nov), civil aviation often shifts Lukla flights to **Manthali (Ramechhap)** — our team provides private early-morning road transfers (4–5 hrs) seamlessly.\n- Keep 1–2 buffer days in Kathmandu before your international return flight.",
    permits:
      "Two regional permits are mandatory for Everest Base Camp and fully arranged by Nepal Frontier Trek:\n\n- **Sagarmatha National Park Entry Permit** (NPR 3,000 per person)\n- **Khumbu Pasang Lhamu Rural Municipality Permit** (NPR 2,000–3,000 per person)\n\nNo paper TIMS card is required alongside the Khumbu local trek card.",
    altitudeSickness:
      "Gorak Shep sits at 5,164 m and Kala Patthar rises to 5,644 m, where atmospheric oxygen drops to half of sea-level values.\n\n- Rest days at **Namche Bazaar** and **Dingboche** let red blood cells adapt gradually.\n- Drink 3–4 litres daily, eat warm soups, climb slowly, and descend promptly if persistent AMS symptoms develop.",
    safety:
      "Safety is built into every morning briefing.\n\n- Senior Sherpa leaders carry calibrated **pulse oximeters** for twice-daily SpO2 monitoring and complete high-altitude medical kits.\n- Mandatory travel insurance must cover **emergency helicopter evacuation up to 6,000 m**; our Kathmandu desk dispatches choppers within minutes if required.",
    faqs: [
      {
        question: "How difficult is the 14-day Everest Base Camp Trek?",
        answer:
          "The Everest Base Camp Trek is challenging due to sustained altitude between 3,500 m and 5,644 m, not technical climbing. Anyone with solid aerobic fitness who walks 5–7 hours daily at a steady Sherpa pace can complete it comfortably.",
      },
      {
        question: "What is the best time of year to trek to Everest Base Camp?",
        answer:
          "March to May (spring) and late September to November (autumn) offer the clearest visibility, dry trails, and comfortable daytime conditions. December and early February are also clear and quiet for cold-weather trekkers.",
      },
      {
        question: "Do Lukla flights depart from Kathmandu or Ramechhap (Manthali)?",
        answer:
          "During peak months (March–May and October–November), most Lukla flights operate from Manthali Airport (Ramechhap), a 4–5 hour private drive from Kathmandu included in our logistics. Off-peak flights usually depart straight from Kathmandu.",
      },
      {
        question: "What permits are needed for the Everest Base Camp Trek?",
        answer:
          "You need the Khumbu Pasang Lhamu Rural Municipality Entrance Permit and the Sagarmatha National Park Entry Permit. Nepal Frontier Trek arranges all permits for you prior to departure.",
      },
      {
        question: "Is altitude sickness common on Everest Base Camp?",
        answer:
          "Mild symptoms such as light headache or short breath can occur above 3,500 m, which is why our 14-day schedule includes dedicated acclimatisation days in Namche Bazaar and Dingboche plus twice-daily pulse oximeter checks.",
      },
      {
        question: "Are solo trekkers allowed or can I book a private trip?",
        answer:
          "Yes! With Nepal Frontier Trek you can join a small scheduled group departure or book a private customizable departure on any date with your own dedicated Sherpa guide.",
      },
    ],
  },

  // 2. Annapurna Base Camp Trek
  {
    seoPriority: 2,
    slug: "annapurna-base-camp-trek",
    name: "Annapurna Base Camp Trek",
    badge: "#2 Sanctuary Classic",
    metaTitle: "Annapurna Base Camp Trek 10 Days | Nepal Frontier Trek",
    metaDescription:
      "10-day Annapurna Base Camp Trek into the glacial Annapurna Sanctuary (4,130 m) from Pokhara, with Ghandruk culture, Jhinu hot springs, permits, and guide.",
    focusKeyword: "Annapurna Base Camp Trek",
    metaKeywords: [
      "Annapurna Base Camp Trek",
      "ABC Trek 10 Days",
      "Annapurna Sanctuary Trek",
      "Annapurna Base Camp cost",
      "Pokhara to ABC trek",
      "Nepal Frontier Trek",
    ],
    accommodationSummary: "Pokhara / Kathmandu Hotels & Sanctuary Teahouses",
    mealsSummary: "3 Fresh Hot Meals Daily on Trail",
    transportSummary: "Tourist / Private Kathmandu–Pokhara & Trailhead 4WD Transfers",
    tagline:
      "A 10-day ascent through Gurung villages and Modi Khola gorge into the 360-degree Annapurna Sanctuary (4,130 m).",
    overview:
      "Few mountain journeys offer such dramatic ecological variety in just 10 days. Leaving Pokhara, the Annapurna Base Camp Trek climbs through terraced Gurung villages like Ghandruk and Chhomrong, enters bamboo and mossy oak forest along the Modi Khola gorge, and opens inside a gleaming cirque of 7,000 m and 8,000 m ice walls.\n\nWaking up at Annapurna Base Camp (4,130 m) places you in the centre of a natural amphitheatre surrounded by Annapurna I (8,091 m), Annapurna South, Hiunchuli, Gangapurna, and the sacred spire of Machapuchare—followed by a soothing soak in the riverside natural hot springs at Jhinu Danda.",
    itineraryIntro:
      "Starting from Pokhara and finishing via Jhinu Danda hot springs, this 10-day Sanctuary schedule steps cleanly up the Modi Khola with well-paced overnight elevations.",
    highlights: [
      "Sunrise Inside Annapurna Sanctuary (4,130 m): Surrounded 360° by Annapurna I, South, Baraha Shikhar, and Hiunchuli.",
      "Machapuchare Base Camp (3,700 m): Stand directly beneath the twin summits of Fishtail Mountain.",
      "Traditional Gurung Villages: Walk through stone-slate courtyards in Ghandruk and Chhomrong.",
      "Natural Riverside Hot Springs at Jhinu Danda: Soothe trail-weary legs beside the rushing Modi Khola.",
      "Moderate Maximum Altitude: High camp at 4,130 m makes it accessible without needing domestic mountain flights.",
      "Vibrant Spring Rhododendrons: Trailside blossoms erupt in crimson and pink every March and April.",
    ],
    priceUsd: 726,
    transportIncludes: [
      "Kathmandu airport transfers and Kathmandu–Pokhara–Kathmandu tourist bus or optional domestic flight upgrades",
      "Private 4WD jeep transfers from Pokhara to Ghandruk trailhead and back from Jhinu / Siwai",
    ],
    permitIncludes: [
      "Annapurna Conservation Area Project (ACAP) Entry Permit included",
      "Official TIMS (Trekkers' Information Management System) card included",
      "24/7 Pokhara & Kathmandu operations support and wilderness medical kit",
    ],
    whyChoose:
      "Operating without risky weather-dependent STOL flights, our 10-day Annapurna Base Camp Trek pairs local Gurung-route expertise with flexible road access from Pokhara.\n\n- **Guaranteed Sanctuary Lodge Rooms:** Early seasonal booking inside MBC and ABC where rooms fill fast.\n- **No Mountain Flight Stress:** Smooth overland 4WD trailhead access directly from lakeside Pokhara.\n- **ACAP & TIMS Handled:** Zero permit queues in Kathmandu or Pokhara.\n- **Balanced Descent via Jhinu Hot Springs:** Natural recovery built into your return.",
    difficulty:
      "Rated **Moderate**, ideal for fit first-time Himalayan trekkers as well as experienced walkers short on time.\n\n- Expect **5 to 6 hours of daily hiking**, including the famous stone staircases climbing up to Ulleri/Chhomrong and steady gorge ascents to Deurali.\n- Maximum sleeping elevation is **4,130 m**, well below extreme-pass altitudes.",
    bestTime:
      "**Spring (March–May)** and **Autumn (September–November)** deliver crisp mornings across the Sanctuary.\n\n- **March–May:** Rhododendron forests burst into bloom around Chhomrong and Bamboo.\n- **September–November:** Crystal visibility on Annapurna I and cool starlit nights.\n- **December–February:** Crisp winter skies with snowy silence (warm sleeping bags provided).",
    accommodation:
      "Hotels in Kathmandu and lakeside Pokhara paired with sturdy stone teahouses inside the Modi Khola valley.\n\n- Heated communal dining rooms and double rooms with extra blankets.\n- Note that lodge capacity inside MBC and ABC is compact during peak October/April — early confirmation locks in the best views.",
    foodMeals:
      "Three hearty hot meals daily on the trek.\n\n- Enjoy **Dal Bhat**, freshly baked Chhomrong gurung bread, noodle soups, pasta, pancakes, and ginger-lemon-honey tea.\n- Because the Sanctuary is a protected meat-restricted cultural zone near Machapuchare, vegetarian dishes are especially fresh and recommended above Chhomrong.",
    transportation:
      "No mountain airstrip flight required.\n\n- Travel between Kathmandu and Pokhara by comfortable tourist coach or quick 25-minute scenic flight.\n- Private 4WD jeeps transfer your group from Pokhara straight to Ghandruk/Kimche and collect you from Siwai below Jhinu Danda.",
    permits:
      "Two official Annapurna region permits are mandatory and included:\n\n- **Annapurna Conservation Area Permit (ACAP)**\n- **TIMS Card (Trekkers' Information Management System)**\n\nBoth permits are checked at Birethanti and Chhomrong checkpoints.",
    altitudeSickness:
      "Though lower than Everest Base Camp, sleeping at 3,700 m (MBC) and 4,130 m (ABC) requires disciplined hydration and steady pacing.\n\n- We break the ascent sensibly at Bamboo (2,310 m) and Deurali (3,230 m).\n- Guides check oxygen levels each evening and watch closely for avalanche-zone weather advisories between Deurali and MBC in winter/early spring.",
    safety:
      "Licensed Nepal Frontier Trek guides carry calibrated pulse oximeters, first-aid kits, and maintain direct communication with our Pokhara and Kathmandu desks.\n\n- Avalanche bypass trail monitoring between Deurali and MBC.\n- Emergency helicopter rescue coordination supported up to 5,000 m with your travel insurance.",
    faqs: [
      {
        question: "How long does the Annapurna Base Camp Trek take from Pokhara?",
        answer:
          "Most trekkers spend 7 to 8 walking days from Pokhara to Annapurna Base Camp and back, or 10 days door-to-door from Kathmandu including Pokhara transfers and return.",
      },
      {
        question: "Can beginners do the Annapurna Base Camp Trek?",
        answer:
          "Yes! Rated Moderate with a maximum elevation of 4,130 m, Annapurna Base Camp is one of Nepal's best treks for physically active beginners comfortable climbing stone staircases for 5–6 hours a day.",
      },
      {
        question: "Do I need flights for Annapurna Base Camp Trek?",
        answer:
          "No flights are required. You can reach Pokhara by tourist bus or private car in 6–7 hours (or take an optional 25-minute domestic flight), followed by a 4WD jeep to the trailhead.",
      },
      {
        question: "What permits do I need for Annapurna Base Camp?",
        answer:
          "You need an Annapurna Conservation Area Permit (ACAP) and a TIMS card. Both are pre-arranged and included in your Nepal Frontier Trek package.",
      },
      {
        question: "Are there hot showers and charging at Annapurna Base Camp?",
        answer:
          "Hot gas/solar showers, Wi-Fi, and battery charging are available along the route for a small local lodge fee, though solar power at ABC (4,130 m) slows on cloudy afternoons so carrying a power bank helps.",
      },
      {
        question: "When is the best month for Annapurna Base Camp?",
        answer:
          "October, November, March, and April are prime months—October/November bring the clearest skies while March/April showcase blooming rhododendron forests.",
      },
    ],
  },

  // 3. Annapurna Circuit Trek
  {
    seoPriority: 3,
    slug: "annapurna-circuit-trek",
    name: "Annapurna Circuit Trek",
    badge: "#3 Thorong La Pass",
    metaTitle: "Annapurna Circuit Trek 15 Days | Nepal Frontier Trek",
    metaDescription:
      "15-day Annapurna Circuit Trek over Thorong La Pass (5,416 m) via Manang, Muktinath, and Poon Hill sunrise. Complete permits, 4WD transfers, and guide.",
    focusKeyword: "Annapurna Circuit Trek",
    metaKeywords: [
      "Annapurna Circuit Trek",
      "Thorong La Pass Trek",
      "Annapurna Circuit 15 Days",
      "Manang to Muktinath trek",
      "Annapurna Circuit cost",
      "Nepal Frontier Trek",
    ],
    accommodationSummary: "Kathmandu/Pokhara Hotels & Circuit Teahouses",
    mealsSummary: "Daily Breakfast, Lunch & Dinner on Trail",
    transportSummary: "Private Jeep to Chame + Tatopani & Pokhara Road Return",
    tagline:
      "Circle the entire Annapurna massif across subtropical gorges, Tibetan Manang, Thorong La (5,416 m), and Poon Hill.",
    overview:
      "Considered one of the world's most diverse long-distance treks, the 15-day Annapurna Circuit Trek journeys from humid Marsyangdi river valleys up into the high arid Tibetan plateaus of Pisang and Manang before crossing the legendary **Thorong La Pass (5,416 m)** into sacred Mustang.\n\nInstead of ending abruptly in Jomsom, our classic itinerary continues to Marpha's apple orchards, Tatopani hot springs, and an unforgettable farewell sunrise over Dhaulagiri and Annapurna South from **Poon Hill (3,210 m)**.",
    itineraryIntro:
      "Optimized around key road bypasses so you walk the finest high-altitude Upper Pisang, Ngawal, Manang, Ice Lake, Thorong La, and Ghorepani sections.",
    highlights: [
      "Cross Thorong La Pass (5,416 m): Summit the world's highest classic trekking pass with prayer flags whipping overhead.",
      "High-Trail Detour via Ngawal & Braga: Walk the scenic Upper Pisang ridge facing Annapurna II and IV.",
      "Ice Lake Acclimatisation Hike (4,600 m): Prepare smoothly above Manang overlooking Gangapurna Glacier.",
      "Sacred Muktinath Temple (3,800 m): Visit the famed 108 stone waterspouts revered by Hindus and Buddhists.",
      "Tatopani Hot Springs & Marpha Village: Relax in geothermal pools after crossing into Mustang.",
      "Poon Hill Sunrise Finale: Finish with golden views across both Annapurna and Dhaulagiri.",
    ],
    priceUsd: 1222,
    transportIncludes: [
      "Kathmandu airport pick-up/drop-off and private jeep overland to Chame trailhead",
      "Muktinath/Marpha to Tatopani transfer plus Ghandruk/Pokhara return to Kathmandu",
    ],
    permitIncludes: [
      "Annapurna Conservation Area Permit (ACAP) across Manang & Mustang districts",
      "TIMS card registration and full Thamel operations support",
    ],
    whyChoose:
      "Many budget itineraries rush from Chame to Manang along dusty jeep tracks. Nepal Frontier Trek routes your walk along quiet high-ridge NATT trails via Upper Pisang and Ngawal with dedicated acclimatisation at Manang.\n\n- **Scenic High-Trail Routing:** Avoid road sections using marked Natural Annapurna Trekking Trails.\n- **Ice Lake Preparation Day:** Crucial pre-pass acclimatisation above 4,500 m.\n- **Two Distinct Cultures in One Loop:** Gurung & Tibetan Manangi east meets Thakali Mustang west.\n- **Includes Poon Hill Panorama Finale:** A dramatic ending before returning to Pokhara.",
    difficulty:
      "Rated **Challenging**, highlighted by the pre-dawn **Thorong La Pass crossing (5,416 m)** on Day 8.\n\n- Regular stages run **5 to 7 hours**, while pass day demands **8 to 9 hours** from Thorong Phedi (4,450 m) over the pass down to Muktinath (3,800 m).",
    bestTime:
      "**March–May** and **late September–November** offer the safest snow conditions on Thorong La.\n\n- Deep winter snow can temporarily close Thorong La in January–February, whereas late spring and autumn keep the pass footpath crisp and reliable.",
    accommodation:
      "Charming family lodges throughout Manang (often featuring bakeries and warm stone dining rooms), Mustang teahouses in Muktinath/Marpha, and lakeside comfort in Pokhara.",
    foodMeals:
      "Three freshly cooked meals daily.\n\n- Highlights include Tibetan-style Manang thukpa and yak cheese dishes east of the pass, switching to Thakali Dal Bhat, apple pie, and sea-buckthorn juice in Marpha.",
    transportation:
      "Overland jeeps bypass the lower dusty road to **Chame (2,670 m)** so trekking begins right in cool alpine pine forest, with seamless road support after Muktinath toward Tatopani and Pokhara.",
    permits:
      "Requires the **Annapurna Conservation Area Permit (ACAP)** and **TIMS Card**, pre-processed by our Kathmandu team before departure.",
    altitudeSickness:
      "Climbing steadily from Chame through Upper Pisang (3,300 m) and spending two nights at Manang (3,540 m) with an Ice Lake hike gives strong acclimatisation.\n\n- Your guide carries a pulse oximeter, recommends slow hydration stops at Yak Kharka and Thorong Phedi, and assesses every trekker the evening before Thorong La.",
    safety:
      "Pre-dawn pass starts with headlamps, micro-spikes provided if icy conditions persist near the pass crest, and 24/7 helicopter rescue coordination through our Thamel office.",
    faqs: [
      {
        question: "How hard is crossing Thorong La Pass at 5,416 m?",
        answer:
          "Thorong La is non-technical but physically demanding due to cold pre-dawn air and steep switchbacks from Thorong Phedi or High Camp. Spending two nights in Manang and staying hydrated makes the 8–9 hour crossing very achievable.",
      },
      {
        question: "Are there still quiet walking trails on the Annapurna Circuit?",
        answer:
          "Yes. By starting jeep transport at Chame and following high NATT (Natural Annapurna Trekking Trail) paths through Upper Pisang, Ngawal, and Braga, almost all of your walking stays off the motor road.",
      },
      {
        question: "Which months are best for the Annapurna Circuit Trek?",
        answer:
          "October, November, April, and May are the gold-standard months when Thorong La is largely snow-free and skies across Dhaulagiri and Annapurna are clearest.",
      },
      {
        question: "Can we add Tilicho Lake to our Annapurna Circuit itinerary?",
        answer:
          "Yes — just let our planners know! Adding a 2-to-3 day side detour to Tilicho Lake (4,919 m) before Yak Kharka is easy to customize on any private departure.",
      },
      {
        question: "What permits are needed for Annapurna Circuit?",
        answer:
          "Only ACAP (Annapurna Conservation Area Permit) and TIMS are needed unless you cross north into Upper Mustang, and both are included in our package.",
      },
      {
        question: "How cold does it get at Thorong Phedi and the pass?",
        answer:
          "Nighttime lows at Thorong Phedi (4,450 m) drop between -5°C and -12°C in spring/autumn, and windchill at Thorong La before sunrise can feel colder—we provide warm down jackets and -15°C rated sleeping bags.",
      },
    ],
  },

  // 4. Manaslu Circuit Trek
  {
    seoPriority: 4,
    slug: "manaslu-circuit-trek",
    name: "Manaslu Circuit Trek",
    badge: "#4 Restricted Classic",
    metaTitle: "Manaslu Circuit Trek 16 Days | Nepal Frontier Trek",
    metaDescription:
      "16-day Manaslu Circuit Trek circling Mt. Manaslu (8,163 m) over Larkya La Pass (5,106 m). Restricted area permits, Samagaon acclimatization, and Sherpa guides.",
    focusKeyword: "Manaslu Circuit Trek",
    metaKeywords: [
      "Manaslu Circuit Trek",
      "Manaslu Trek 16 Days",
      "Larkya La Pass",
      "Manaslu Restricted Area Permit",
      "Manaslu Circuit cost",
      "Nepal Frontier Trek",
    ],
    accommodationSummary: "Kathmandu Hotel & Budhi Gandaki Teahouses",
    mealsSummary: "Daily Breakfast, Lunch & Dinner on Trail",
    transportSummary: "Private 4WD Transfers via Soti/Machha Khola & Besisahar",
    tagline:
      "Wild Budhi Gandaki gorges, Tibetan Nubri villages, and Larkya La Pass (5,106 m) around the world's eighth-highest peak.",
    overview:
      "Often described as what the Annapurna Circuit felt like decades ago, the 16-day Manaslu Circuit Trek delivers raw Himalayan scale alongside intact Tibetan-influenced Nubri culture.\n\nClimbing alongside the thunderous Budhi Gandaki river through bamboo canyons and cliffside bridges, you emerge at Samagaon beneath the north face of **Mount Manaslu (8,163 m)**, acclimatize beside turquoise Birendra Lake, and cross the thrilling **Larkya La Pass (5,106 m)** into pristine alpine Bimthang.",
    itineraryIntro:
      "Follows the classic counter-clockwise Restricted Area corridor from Machha Khola through Samagaon and Larkya La before exiting to Dharapani and Besisahar.",
    highlights: [
      "Cross Larkya La Pass (5,106 m): Vast glacial moraine crossing with views of Himlung, Cheo, Kang Guru, and Annapurna II.",
      "Restricted Area Exclusivity: Special RAP permits preserve quiet trails free of mass crowds.",
      "Samagaon & Birendra Lake: Explore Manaslu Base Camp trails and Pungyen Gompa beneath 8,163 m ice walls.",
      "Living Nubri Tibetan Heritage: Mani walls, kani chortens, and monasteries in Lho, Shyala, and Samdo.",
      "Dramatic Gorge Suspension Bridges: Traverse engineered cliff trails above emerald rapids.",
      "Optional Side Trip to Tsum Valley: Easily extendable into the sacred Hidden Valley of Happiness.",
    ],
    priceUsd: 1519,
    transportIncludes: [
      "Kathmandu airport pickup/drop-off and overland 4WD transport to Machha Khola",
      "Dharapani / Tilije to Besisahar local jeep transfer and return vehicle to Kathmandu",
    ],
    permitIncludes: [
      "Manaslu Restricted Area Permit (RAP) handled legally for groups of 2+ trekkers",
      "Manaslu Conservation Area Permit (MCAP) & Annapurna Conservation Area Permit (ACAP)",
      "Licensed Nepali mountain guide (mandatory under Restricted Area rules)",
    ],
    whyChoose:
      "Because Manaslu is a Restricted Area, permits cannot be obtained individually and require a licensed Nepalese trekking company.\n\n- **All 3 Required Permits Included:** RAP, MCAP, and ACAP processed cleanly by our Kathmandu office.\n- **Solo Traveller Partner Matching:** Need a second permit companion? We pair solo trekkers seamlessly on group dates.\n- **Acclimatisation Built In at Samagaon:** Optional day hike toward Birendra Lake or Pungyen Gompa.\n- **Veteran Manaslu Guides & Porters:** Deep familiarity with Budhi Gandaki landslides and Larkya La snow conditions.",
    difficulty:
      "Rated **Challenging**, featuring sustained daily walks (**5 to 7 hours**) and a major **9-to-10 hour crossing** over Larkya La (5,106 m) from Dharamsala to Bimthang.\n\n- Steep stone staircases and undulating gorge paths demand steady leg strength.",
    bestTime:
      "**September–November** and **March–May** provide ideal trail stability.\n\n- Note: Manaslu Restricted Area Permit fees vary seasonally (**US$100/week in Sep–Nov**, **US$75/week in Dec–Aug**).",
    accommodation:
      "Teahouse infrastructure has improved significantly from Jagat to Samdo, offering heated dining rooms and twin beds, while **Dharamsala (4,460 m)** remains a basic high-camp lodge right before the pass.",
    foodMeals:
      "Three hot meals daily included.\n\n- Expect Dal Bhat, Tibetan flatbread, garlic soup, noodles, and hot tea; menus simplify slightly around Dharamsala high camp.",
    transportation:
      "No domestic flights involved.\n\n- Direct 7–8 hour scenic overland drive from Kathmandu through Arughat to **Machha Khola**, and return drive from Tilije/Dharapani via Besisahar.",
    permits:
      "Manaslu requires three official permits arranged exclusively through a registered agency like Nepal Frontier Trek:\n\n- **Manaslu Restricted Area Permit (RAP)** (minimum 2 trekkers + licensed guide required by Nepal Immigration)\n- **Manaslu Conservation Area Permit (MCAP)**\n- **Annapurna Conservation Area Permit (ACAP)**",
    altitudeSickness:
      "Steady ascent through Namrung (2,630 m), Lho (3,180 m), and Samagaon (3,530 m) builds natural resilience.\n\n- Rest day at Samagaon plus a short overnight stop at Samdo (3,875 m) prepares trekkers safely for Dharamsala (4,460 m) and Larkya La (5,106 m).",
    safety:
      "Carrying micro-spikes in shoulder seasons for icy patches north of Larkya La, pulse oximeter monitoring every evening above 3,000 m, and rapid emergency evacuation support.",
    faqs: [
      {
        question: "Can I trek the Manaslu Circuit solo?",
        answer:
          "Nepal Immigration regulations require at least two foreign trekkers plus a licensed guide to issue a Manaslu Restricted Area Permit (RAP). Solo travellers can join our scheduled group departures or book with a second permit companion arranged through our office.",
      },
      {
        question: "How does Manaslu compare to the Annapurna Circuit?",
        answer:
          "Manaslu is quieter, wilder, and keeps you on continuous foot trails free of major highways for almost the entire circuit, with deeper Tibetan Buddhist heritage in Nubri Valley.",
      },
      {
        question: "What permits are included in the Manaslu Circuit Trek?",
        answer:
          "Your package includes the Manaslu Restricted Area Permit (RAP), Manaslu Conservation Area Permit (MCAP), and Annapurna Conservation Area Permit (ACAP)—all arranged in Kathmandu before departure.",
      },
      {
        question: "When is the best season to trek Manaslu?",
        answer:
          "October–November and late March–May offer the clearest views of Manaslu (8,163 m) and safe footing across Larkya La Pass.",
      },
      {
        question: "Do I need technical gear for Larkya La Pass?",
        answer:
          "No ropes or crampons are needed in normal season, though light micro-spikes (kahtoola/chainsen style) and trekking poles are strongly recommended if snow or ice lingers on the steep Bimthang descent.",
      },
      {
        question: "Is there Wi-Fi and charging on the Manaslu trail?",
        answer:
          "Yes, villages up to Samdo have solar/hydro electricity and Ncell/Wi-Fi at lodges for a small local fee; bringing a power bank is helpful for Dharamsala.",
      },
    ],
  },

  // 5. Upper Mustang Trek
  {
    seoPriority: 5,
    slug: "upper-mustang-trek",
    name: "Upper Mustang Trek",
    badge: "#5 Forbidden Kingdom",
    metaTitle: "Upper Mustang Trek 14 Days | Nepal Frontier Trek",
    metaDescription:
      "14-day Upper Mustang Trek to the walled city of Lo Manthang (3,840 m). Ideal monsoon & spring/autumn trek with US$500 Restricted Area Permit & Jomsom flights.",
    focusKeyword: "Upper Mustang Trek",
    metaKeywords: [
      "Upper Mustang Trek",
      "Lo Manthang trek",
      "Upper Mustang permit cost",
      "Monsoon trek Nepal",
      "Upper Mustang 14 Days",
      "Nepal Frontier Trek",
    ],
    accommodationSummary: "Kathmandu/Pokhara Hotels & Mustang Courtyard Lodges",
    mealsSummary: "Daily Breakfast, Lunch & Dinner on Trail",
    transportSummary: "Kathmandu–Pokhara & Jomsom Flights / Private Overland",
    tagline:
      "Journey into the walled desert kingdom of Lo Manthang behind the Himalayan rain shadow.",
    overview:
      "North of Annapurna and Dhaulagiri lies a dramatic high-altitude desert of ochre canyons, sky-cliff cave dwellings, and medieval whitewashed fortresses once closed to foreign visitors until 1992.\n\nBecause Upper Mustang sits cleanly inside the trans-Himalayan rain shadow, the 14-day Upper Mustang Trek thrives not only in spring and autumn, but also throughout Nepal's **summer monsoon (June–August)**—combining living Tibetan Buddhist monasteries, the walled capital of **Lo Manthang (3,840 m)**, and spectacular Nilgiri vistas.",
    itineraryIntro:
      "Follows the classic Kagbeni–Chele–Ghami–Lo Manthang loop via ancient Ghar Gompa and Chhoser sky caves before flying out of Jomsom.",
    highlights: [
      "Explore Walled Lo Manthang (3,840 m): Walk inside the 14th-century mud-brick capital of the former King of Lo.",
      "Pre-Historic Sky Caves of Chhoser: Climb inside multi-story meditation and cliff-village chambers.",
      "Ancient Ghar Gompa (Lo Gekar): One of Nepal's oldest Nyingma monasteries, older than Samye in Tibet.",
      "Trekkable in Summer Monsoon: Dry desert weather through June, July, and August when most Nepal trails are wet.",
      "Dramatic Red Canyon Landscapes: Fluted cliffs at Dhakmar glowing crimson in late-afternoon light.",
      "Tiji Festival Dates Available: Witness masked monastic dances in Lo Manthang each May.",
    ],
    priceUsd: 1630,
    transportIncludes: [
      "Kathmandu–Pokhara overland/flight and round-trip Pokhara–Jomsom–Pokhara mountain flights (or 4WD upgrade option)",
      "All private airport & hotel transfers across Kathmandu and Pokhara",
    ],
    permitIncludes: [
      "Upper Mustang Special Restricted Area Permit (US$500 value for 10 days included)",
      "Annapurna Conservation Area Permit (ACAP) and local heritage fees",
      "Mandatory licensed Nepali trekking guide throughout the Restricted Zone",
    ],
    whyChoose:
      "Upper Mustang carries Nepal's highest permit logistics and benefits enormously from an experienced cultural crew.\n\n- **US$500 10-Day RAP Included:** Transparent pricing with zero surprise permit surcharges.\n- **Rich Cultural & Monastic Context:** Guides explain Mustang's Bon-to-Buddhist history at Ghar Gompa and Thubchen.\n- **Peak Summer Monsoon Option:** Dry, blue-sky canyons from June to August.\n- **Seamless Jomsom Flight Backup:** Private 4WD road contingencies ready if wind delays Pokhara flights.",
    difficulty:
      "Rated **Moderate**, with maximum sleeping elevation at **Lo Manthang (3,840 m)** and gradual canyon passes around 4,000 m.\n\n- Expect **5 to 6 hours of walking** across dry dusty switchbacks, afternoon valley winds, and exposed desert ridges.",
    bestTime:
      "Uniquely trekkable **March through November**, including summer monsoon!\n\n- **Spring (Mar–May):** Mild canyons and the famous **Tiji Festival** in Lo Manthang (May).\n- **Monsoon (Jun–Aug):** Dry desert trekking with green irrigated barley fields around Lo.\n- **Autumn (Sep–Nov):** Crisp golden canyon light and snowy Annapurna/Nilgiri horizons.",
    accommodation:
      "Comfortable Kathmandu and Pokhara hotels plus surprisingly cozy stone-and-mudbrick lodges in Kagbeni, Ghami, Tsarang, and Lo Manthang (some with hot showers and warm courtyard dining).",
    foodMeals:
      "Three daily meals blending Nepali classics with Thakali specialties and Tibetan barley **tsampa**, thukpa, yak meat/veg dishes, and Mustang apple cider or pie.",
    transportation:
      "Travel from Kathmandu to Pokhara, followed by a dramatic 20-minute flight through the Kali Gandaki gorge into **Jomsom (2,720 m)** (with private 4WD overland options available in windy seasons).",
    permits:
      "Upper Mustang is strictly regulated:\n\n- **Upper Mustang Restricted Area Permit (RAP):** US$500 per person for the first 10 days (included), minimum 2 trekkers with a licensed guide.\n- **ACAP Permit** for lower Mustang checkpoints.",
    altitudeSickness:
      "Because Lo Manthang sits below 3,900 m and rises steadily from Kagbeni (2,810 m), severe AMS is uncommon, though hydration and wind/sun protection are essential in dry desert air.",
    safety:
      "Guides monitor afternoon winds across open canyon passes, carry complete first-aid kits, and manage immediate vehicle or helicopter evacuation from Lo Manthang's road-connected corridor if ever needed.",
    faqs: [
      {
        question: "Why is the Upper Mustang Trek permit US$500?",
        answer:
          "The Government of Nepal restricts foreign visitor numbers to protect Upper Mustang's fragile desert ecology and Tibetan culture, charging a US$500 Restricted Area Permit for the first 10 days (plus US$50 per extra day)—which is already included in our package price.",
      },
      {
        question: "Can you really trek Upper Mustang during summer monsoon (June–August)?",
        answer:
          "Yes! Because Upper Mustang sits in the rain shadow north of Annapurna and Dhaulagiri, it stays mostly dry while the rest of Nepal receives monsoon rains.",
      },
      {
        question: "How fit do I need to be for Upper Mustang?",
        answer:
          "Moderate fitness is sufficient. Trails stay around 3,000–4,000 m without extreme passes, though afternoon winds and exposed sun make steady hydration important.",
      },
      {
        question: "Can solo trekkers visit Upper Mustang?",
        answer:
          "Official RAP rules require at least two foreign trekkers plus a licensed guide. Solo travellers can easily join one of our scheduled departures or ask our team to pair permit companions.",
      },
      {
        question: "When is the Tiji Festival in Lo Manthang?",
        answer:
          "Tiji takes place every year in May according to the Tibetan lunar calendar—contact Nepal Frontier Trek early to lock in festival lodge rooms.",
      },
      {
        question: "Is there road access if flights to Jomsom are cancelled?",
        answer:
          "Yes! Unlike Lukla, Jomsom connects to Pokhara by mountain highway, so if windy weather cancels a flight, our operations desk arranges 4WD transport smoothly.",
      },
    ],
  },

  // 6. Mardi Himal Trek
  {
    seoPriority: 6,
    slug: "mardi-himal-trek",
    name: "Mardi Himal Trek",
    badge: "#6 Short Ridge Gem",
    metaTitle: "Mardi Himal Trek 7 Days | Nepal Frontier Trek",
    metaDescription:
      "7-day Mardi Himal Trek from Pokhara to 4,500m Base Camp right beneath Machapuchare (Fishtail). Ridge walking, cozy lodges, ACAP/TIMS permits & guide.",
    focusKeyword: "Mardi Himal Trek",
    metaKeywords: [
      "Mardi Himal Trek",
      "Mardi Himal Trek 7 Days",
      "Mardi Himal Base Camp",
      "Short trek Pokhara",
      "Machapuchare ridge trek",
      "Nepal Frontier Trek",
    ],
    accommodationSummary: "Pokhara Comfort Hotel & Ridge Teahouses",
    mealsSummary: "Daily Breakfast, Lunch & Dinner on Trail",
    transportSummary: "Kathmandu–Pokhara & Kande / Siding Private Transfers",
    tagline:
      "A 7-day knife-edge ridgeline ascent right toward the soaring face of Machapuchare (4,500 m).",
    overview:
      "Rising fast to prominence as Nepal's finest short Himalayan adventure, the 7-day Mardi Himal Trek packs moss-draped cloud forests, open alpine pastures, and an unforgettable ridgeline walk straight beneath **Machapuchare (Fishtail)**.\n\nClimbing quickly out of Pokhara valley through Australian Camp, Forest Camp, and High Camp (3,580 m), you crest above the tree line onto narrow grassy ridges with uninterrupted dawn views over Mardi Himal, Annapurna South, and Hiunchuli before looping down to peaceful Siding village.",
    itineraryIntro:
      "Fast-access 7-day circuit starting via Kande ridge and returning down through Siding village to maximize ridge-top time with zero wasted road walking.",
    highlights: [
      "Walk Above the Clouds Along High Camp Ridge: Spectacular open ridgeline linking Badal Danda (3,250 m) to High Camp (3,580 m).",
      "Mardi Himal Viewpoint & Base Camp (4,500 m): Stand eye-level with Machapuchare's gleaming twin peaks.",
      "Enchanting Rhododendron & Birch Forest: Quiet trail canopy alive with Himalayan birds and spring blooms.",
      "No Domestic Flights Needed: Easy road transfer from Pokhara to Kande and pickup in Siding.",
      "Compact 7-Day Schedule: Ideal for travellers pairing mountains with Pokhara lakeside or Chitwan.",
    ],
    priceUsd: 533,
    transportIncludes: [
      "Kathmandu–Pokhara–Kathmandu tourist bus or optional flight transfers",
      "Private vehicle Pokhara → Kande trailhead and 4WD pickup Siding → Pokhara",
    ],
    permitIncludes: [
      "Annapurna Conservation Area Permit (ACAP) and TIMS Card included",
      "Experienced Pokhara/Kathmandu guide & porter support",
    ],
    whyChoose:
      "Opened to lodge trekking only in recent years, Mardi Himal still retains an intimate ridge-top atmosphere that rewards smart campsite pacing.\n\n- **Circular Kande-to-Siding Route:** Never retrace your lower forest steps.\n- **Early Morning Summit Push to 4,500 m:** Timed precisely for pink alpine dawn on Annapurna South & Fishtail.\n- **Flexible 5-to-7 Day Extensions:** Easily adjusted to start/finish directly in Pokhara.",
    difficulty:
      "Rated **Moderate**, with short distance but brisk sustained elevation gains from Forest Camp to High Camp (**5–6 hours daily**).\n\n- The dawn push from High Camp (3,580 m) to Upper Viewpoint / Base Camp (4,500 m) follows steep rocky ridge stairs.",
    bestTime:
      "**March–May** (rhododendron tunnel in full bloom) and **September–December** (clear post-monsoon skies) are exceptional.\n\n- Even December offers sunny crisp views above early morning valley mist.",
    accommodation:
      "Cosy family-run ridge lodges at Forest Camp, Badal Danda, and High Camp featuring warm wood stoves in the dining hall, paired with comfortable hotel nights in Pokhara.",
    foodMeals:
      "Hot Breakfast, Lunch & Dinner daily featuring Dal Bhat, noodle soups, pasta, potatoes, pancakes, and spiced mountain tea.",
    transportation:
      "Zero mountain flights required: travel overland or fly to Pokhara, then take a scenic 1-hour private ride to Kande to begin walking immediately.",
    permits:
      "Requires **ACAP (Annapurna Conservation Area Permit)** and **TIMS Card**, both arranged in full by Nepal Frontier Trek.",
    altitudeSickness:
      "High Camp sleeps at 3,580 m—only one night above 3,500 m—with an early climb to 4,500 m followed by rapid descent to Low Camp (2,980 m) the same day, keeping AMS risk low when hydrated.",
    safety:
      "Licensed guides check evening oxygen saturation, carry warm rescue blankets and first aid, and keep narrow upper-ridge pacing safe before clouds rise around mid-morning.",
    faqs: [
      {
        question: "Is Mardi Himal Trek suitable for beginners?",
        answer:
          "Yes! Active beginners with good leg stamina can complete Mardi Himal comfortably. While steeper in sections than Poon Hill, you sleep no higher than 3,580 m and finish in just 7 days.",
      },
      {
        question: "How high is Mardi Himal Base Camp?",
        answer:
          "Mardi Himal Base Camp reaches 4,500 m (14,764 ft), while most trekkers also stop at the spectacular Upper Viewpoint around 4,200 m–4,500 m depending on snow conditions.",
      },
      {
        question: "Which is better: Mardi Himal or Poon Hill?",
        answer:
          "Poon Hill is gentler (max 3,210 m) with classic villages like Ghandruk; Mardi Himal takes you higher onto dramatic alpine ridges directly beneath Machapuchare.",
      },
      {
        question: "Can I start and end the Mardi Himal Trek in Pokhara?",
        answer:
          "Absolutely! Many guests arrive in Pokhara independently—just let our booking team know if you want a Pokhara-to-Pokhara package adjustment.",
      },
      {
        question: "Do lodges at High Camp have Wi-Fi and hot showers?",
        answer:
          "Basic solar electricity for charging and Wi-Fi exist at High Camp for a small fee, while hot showers are easiest and warmest at Low Camp and Siding.",
      },
      {
        question: "When do rhododendrons bloom on the Mardi Himal trail?",
        answer:
          "From late March through April, Forest Camp and Low Camp burst into red, pink, and white rhododendron blossoms.",
      },
    ],
  },

  // 7. Poon Hill Trek
  {
    seoPriority: 7,
    slug: "ghorepani-poon-hill-trek",
    name: "Ghorepani Poon Hill Trek",
    badge: "#7 Best Short Trek",
    metaTitle: "Poon Hill Trek 5 Days | Ghorepani | Nepal Frontier Trek",
    metaDescription:
      "5-day Ghorepani Poon Hill Trek from Pokhara. Witness sunrise over Dhaulagiri and Annapurna (3,210 m), walk through Ghandruk Gurung villages & rhododendrons.",
    focusKeyword: "Poon Hill Trek",
    metaKeywords: [
      "Poon Hill Trek",
      "Ghorepani Poon Hill Trek",
      "Annapurna Sunrise Trek",
      "5 day trek Nepal",
      "Best beginner trek Nepal",
      "Nepal Frontier Trek",
    ],
    accommodationSummary: "Comfort Mountain Teahouses (En-Suite Options)",
    mealsSummary: "Daily Breakfast, Lunch & Dinner Included",
    transportSummary: "Private Vehicle Transfers From & To Pokhara",
    tagline:
      "Nepal's most loved 5-day family and beginner trek for a 180-degree sunrise over Dhaulagiri and Annapurna.",
    overview:
      "If you have less than a week in Nepal and want towering 8,000-metre peaks without high-altitude risk, the 5-day Ghorepani Poon Hill Trek is unmatched.\n\nFollowing cobbled trails through terraced foothills, waterfall bridges, and dense rhododendron forests, you climb the famous Ulleri staircase to Ghorepani before walking up to **Poon Hill (3,210 m)** for dawn light across Dhaulagiri (8,167 m), Annapurna I (8,091 m), and Machapuchare—looping back through cultural **Ghandruk village**.",
    itineraryIntro:
      "Ideal 5-day Pokhara-to-Pokhara loop combining the Ulleri climb, Poon Hill sunrise, Tadapani ridge forest, and historic Ghandruk Gurung village.",
    highlights: [
      "Iconic Poon Hill Sunrise (3,210 m): Sweeping panorama of Dhaulagiri, Annapurna South, Nilgiri, and Machapuchare.",
      "Historic Ghandruk Village: Explore stone Gurung architecture and the traditional Gurung museum.",
      "Ulleri 3,200 Stone Steps: Memorable stair-climb workout through lush hillside villages.",
      "Nepal's Largest Rhododendron Forest: Unrivalled spring colour every March and April.",
      "Zero Altitude Risk Profile: Max sleeping elevation 2,860 m suits families, seniors, and first-timers.",
    ],
    priceUsd: 356,
    transportIncludes: [
      "Private vehicle transfer from Pokhara to Nayapul trailhead",
      "Private return pickup from Ghandruk / Kimche straight to your Pokhara hotel",
    ],
    permitIncludes: [
      "Annapurna Conservation Area Permit (ACAP) & TIMS Card included",
      "Licensed English-speaking guide & porters from Nepal Frontier Trek",
    ],
    whyChoose:
      "The perfect introduction to Himalayan teahouse trekking—short enough for tight schedules yet genuinely breathtaking.\n\n- **Private & Family Friendly:** Flexible daily walking speeds ideal for all ages.\n- **Warm En-Suite Lodge Rooms Available:** Best accommodation comfort across all Nepal trails.\n- **Zero Domestic Flights Needed:** Effortless Pokhara pickup and drop-off.",
    difficulty:
      "Rated **Easy to Moderate**, with max sleeping elevation at 2,860 m (Ghorepani).\n\n- Walking averages **4 to 6 hours daily**; the main physical test is Day 2 climbing Ulleri's stone stairs.",
    bestTime:
      "Outstanding **nearly year-round** except peak July–August monsoon rain.\n\n- **Oct–Dec & Mar–May** deliver vivid mountain clarity; winter days remain sunny with cool mornings.",
    accommodation:
      "Some of the finest mountain teahouses in Nepal with hot showers, varied menus, Wi-Fi, and private en-suite rooms in Ghorepani and Ghandruk.",
    foodMeals:
      "Three daily freshly prepared meals with pastries, pizzas, pancakes, and traditional Dal Bhat widely available.",
    transportation:
      "Smooth 1.5–2 hour private drive out of Pokhara Lakeside to Nayapul/Ulleri trailhead and a short return drive from Ghandruk.",
    permits:
      "Includes both **Annapurna Conservation Area Permit (ACAP)** and **TIMS Card**, pre-issued before you step onto the trail.",
    altitudeSickness:
      "At 3,210 m max elevation, acute mountain sickness is very rare, making this route safe for children, seniors, and first-time high-altitude travellers.",
    safety:
      "Guided by licensed local experts carrying full first-aid kits, weather tracking, and direct Pokhara road access throughout.",
    faqs: [
      {
        question: "How fit do I need to be for the Poon Hill Trek?",
        answer:
          "Moderate everyday fitness is plenty. If you can climb stairs steadily and walk 4–5 hours comfortably, you will enjoy every step of Poon Hill.",
      },
      {
        question: "Is Poon Hill safe for children and older trekkers?",
        answer:
          "Yes! With a gentle 3,210 m summit and cozy villages every hour, Poon Hill is our #1 recommendation for multi-generational family treks.",
      },
      {
        question: "Can I see Mount Everest from Poon Hill?",
        answer:
          "Poon Hill showcases the Annapurna and Dhaulagiri massifs (two of the world's top ten highest mountains), including Dhaulagiri I (8,167 m), Annapurna I (8,091 m), and Machapuchare; for Everest views, consider our 7-day Everest View Trek.",
      },
      {
        question: "Are hot showers and Wi-Fi available in Ghorepani?",
        answer:
          "Yes, nearly all teahouses in Ghorepani, Tadapani, and Ghandruk offer hot showers, comfortable rooms, and Wi-Fi.",
      },
      {
        question: "Do I need a guide for Poon Hill Trek?",
        answer:
          "Since Nepal's updated TIMS rules, trekking with a licensed guide enhances safety, cultural insight, and ensures smooth checkpoint clearance—and our guide is included.",
      },
      {
        question: "Can I extend Poon Hill straight to Annapurna Base Camp?",
        answer:
          "Yes! Many trekkers link Tadapani directly toward Chhomrong and Annapurna Base Camp in a 10–11 day combined itinerary.",
      },
    ],
  },

  // 8. Langtang Valley Trek
  {
    seoPriority: 8,
    slug: "langtang-valley-trek",
    name: "Langtang Valley Trek",
    badge: "#8 Close to Kathmandu",
    metaTitle: "Langtang Valley Trek 8 Days | Nepal Frontier Trek",
    metaDescription:
      "8-day Langtang Valley Trek from Kathmandu—no flights needed. Walk through Tamang villages to Kyanjin Gompa & Tserko Ri (4,984 m) with Langtang NP permits.",
    focusKeyword: "Langtang Valley Trek",
    metaKeywords: [
      "Langtang Valley Trek",
      "Langtang Trek 8 Days",
      "Kyanjin Gompa trek",
      "Tserko Ri 4984m",
      "Langtang National Park trek",
      "Nepal Frontier Trek",
    ],
    accommodationSummary: "Mountain Teahouses in Langtang & Kyanjin Gompa",
    mealsSummary: "Daily Breakfast, Lunch & Dinner on Trail",
    transportSummary: "Private Jeep / Bus Kathmandu ↔ Syabrubesi (No Flights)",
    tagline:
      "Climb from Kathmandu without mountain flights into the dramatic glacier valley of Langtang Lirung and Tserko Ri (4,984 m).",
    overview:
      "Set due north of Kathmandu inside Nepal's first Himalayan national park, the 8-day Langtang Valley Trek delivers massive snow-walled amphitheatres just a single road journey from the capital.\n\nAscending the Langtang Khola through bamboo forests alive with red pandas and langur monkeys, you reach resilient Tamang villages, stone yak pastures, historic **Kyanjin Gompa (3,870 m)**, and its artisan yak-cheese dairy—culminating in an exhilarating dawn ascent of **Tserko Ri (4,984 m)**.",
    itineraryIntro:
      "Accessible entirely by road via Syabrubesi in 8 crisp days, giving maximum high-valley scenery with zero flight-delay risk.",
    highlights: [
      "Summit Tserko Ri (4,984 m): 360-degree skyline facing Langtang Lirung (7,227 m), Dorje Lakpa, and Shishapangma views.",
      "Kyanjin Gompa & Yak-Cheese Factory: Taste fresh alpine cheese beneath hanging glaciers.",
      "Authentic Tamang Culture & Resilience: Support rebuilt Langtang Village families directly.",
      "Zero Domestic Flights Required: Scenic road access from Kathmandu avoids Lukla weather delays.",
      "Rich Biodiversity: Spot Himalayan monals, musk deer, and lush bamboo corridors inside Langtang National Park.",
    ],
    priceUsd: 578,
    transportIncludes: [
      "Kathmandu to Syabrubesi and return ground transport (private jeep upgrade options available)",
      "All hotel transfers in Kathmandu",
    ],
    permitIncludes: [
      "Langtang National Park Entry Permit fee included",
      "TIMS Card & licensed Nepal Frontier Trek guide/porter crew",
    ],
    whyChoose:
      "Langtang is the fastest way from Kathmandu to stand beside 7,000-metre ice walls without risking mountain flight cancellations.\n\n- **No Flight Weather Delays:** 100% overland trailhead reliability.\n- **Community-Rooted Hospitality:** Stay in locally rebuilt Tamang teahouses around Kyanjin Gompa.\n- **Big Views in Just 8 Days:** Ideal for time-pressed adventurers seeking genuine high-altitude panoramas.",
    difficulty:
      "Rated **Moderate**, with steady forested climbs along the river valley (**5–6 hours daily**) and one steep optional half-day summit climb up Tserko Ri (4,984 m) or gentler Kyanjin Ri (4,773 m).",
    bestTime:
      "**March–May** and **October–November** offer blue skies, dry forest paths, and crisp views across Langtang Lirung; **December** also remains popular and sunny.",
    accommodation:
      "Newly rebuilt, well-insulated teahouses throughout Lama Hotel, Langtang Village, and Kyanjin Gompa featuring solar lighting, hot showers, and warm dining rooms.",
    foodMeals:
      "Three daily trail meals including Dal Bhat, Tibetan bread, sea-buckthorn juice, yak cheese dishes at Kyanjin, and hearty evening soups.",
    transportation:
      "Drive 6–7 hours north from Kathmandu along terraced Trishuli river ridges to **Syabrubesi (1,550 m)**—available by shared express transport or private 4WD jeep.",
    permits:
      "Includes **Langtang National Park Entry Permit** and **TIMS Card**, checked cleanly at Dhunche and Syabrubesi.",
    altitudeSickness:
      "Gradual ascent from 1,550 m (Syabrubesi) to 2,470 m (Lama Hotel), 3,430 m (Langtang), and 3,870 m (Kyanjin Gompa) allows comfortable adaptation before day hikes to Kyanjin Ri or Tserko Ri.",
    safety:
      "Experienced Tamang/Sherpa guides monitor daily oxygen saturation, guide flexible summit timings on Tserko Ri, and coordinate emergency helicopter rescue from Kyanjin's open valley helipad if needed.",
    faqs: [
      {
        question: "Do I need any flights for the Langtang Valley Trek?",
        answer:
          "No flights are needed! You travel overland from Kathmandu to Syabrubesi in 6–7 hours and start walking right away, avoiding mountain-flight weather delays.",
      },
      {
        question: "Should I climb Kyanjin Ri or Tserko Ri?",
        answer:
          "Kyanjin Ri (4,773 m) is a shorter 2–3 hour climb right behind Kyanjin Gompa, while Tserko Ri (4,984 m) is a rewarding 6-hour round-trip ridge summit with a wider glacial panorama. Your guide adjusts to your energy on the day.",
      },
      {
        question: "Is Langtang Valley fully rebuilt and safe after 2015?",
        answer:
          "Yes. Both the trails and new stone-built Tamang teahouses in Langtang Village and Kyanjin Gompa have been thriving for years, offering warm rooms, cafes, and modern safety standards.",
      },
      {
        question: "Can I add Gosainkunda Lakes to my Langtang trek?",
        answer:
          "Yes! Adding 4–5 days lets you cross Thulo Syabru up to the sacred turquoise lakes of Gosainkunda (4,380 m) before exiting via Sundarijal.",
      },
      {
        question: "How cold does Kyanjin Gompa get?",
        answer:
          "Daytime sun feels pleasant in spring and autumn (10–15°C), while nights at 3,870 m dip around 0°C to -6°C—warm down layers and our -15°C sleeping bags keep you cozy.",
      },
      {
        question: "What permits are needed for Langtang Valley?",
        answer:
          "A Langtang National Park Entry Permit and TIMS card are required and included in your Nepal Frontier Trek package.",
      },
    ],
  },

  // 9. Gokyo Lakes Trek
  {
    seoPriority: 9,
    slug: "gokyo-valley-trek",
    name: "Gokyo Lakes Trek",
    badge: "#9 Quiet Turquoise Khumbu",
    metaTitle: "Gokyo Lakes Trek 13 Days | Gokyo Ri | Nepal Frontier Trek",
    metaDescription:
      "13-day Gokyo Lakes Trek in the Everest region. Summit Gokyo Ri (5,357 m) for views of Everest, Cho Oyu, Makalu & Lhotse across turquoise lakes & Ngozumpa Glacier.",
    focusKeyword: "Gokyo Lakes Trek",
    metaKeywords: [
      "Gokyo Lakes Trek",
      "Gokyo Valley Trekking",
      "Gokyo Ri 5357m",
      "Ngozumpa Glacier",
      "Everest alternative trek",
      "Nepal Frontier Trek",
    ],
    accommodationSummary: "Kathmandu Hotel & Lakeshore Khumbu Teahouses",
    mealsSummary: "Daily Breakfast, Lunch & Dinner on Trail",
    transportSummary: "Round-Trip Lukla Flights & Kathmandu Transfers",
    tagline:
      "Turquoise sacred glacial lakes beneath Cho Oyu and a 4-giant 8,000 m summit panorama from Gokyo Ri (5,357 m).",
    overview:
      "Prefer peaceful alpine serenity over the busy Base Camp highway? Many veteran Sherpa guides privately favour the 13-day Gokyo Lakes Trek.\n\nBranching west above Namche Bazaar through Dole and Machhermo waterfalls, this trail leads to six dazzling turquoise glacial lakes huddled along Nepal's longest river of ice, the **Ngozumpa Glacier**—ending with a pre-dawn climb of **Gokyo Ri (5,357 m)** framing four 8,000 m giants (Everest, Lhotse, Makalu, and Cho Oyu) at once.",
    itineraryIntro:
      "13-day Lukla round-trip route featuring Namche acclimatisation, serene Dudh Koshi valley stages, Gokyo Ri sunrise, and a day walk toward the Fifth Lake.",
    highlights: [
      "Gokyo Ri Sunrise View (5,357 m): Unbeatable panoramic angle capturing Everest, Lhotse, Makalu, and Cho Oyu together.",
      "Chain of 6 Sacred Turquoise Lakes: Walk beside high glacial pools fed by Cho Oyu snowmelt.",
      "Explore Fifth Lake (Ngozumpa Tso): Glimpse the hidden north face of Mount Everest.",
      "Fewer Crowds Than Main EBC Trail: Peaceful trails and relaxed lakeside teahouse dining.",
      "Ngozumpa Glacier Vistas: Walk alongside Nepal's longest Himalayan glacier.",
    ],
    priceUsd: 1296,
    transportIncludes: [
      "Private airport transfers in Kathmandu and Manthali seasonal logistics",
      "Round-trip domestic flights: Kathmandu / Manthali – Lukla – Kathmandu",
    ],
    permitIncludes: [
      "Sagarmatha National Park Entry Permit & Khumbu Rural Municipality Permit included",
      "Licensed Sherpa guide, porters & 24/7 Thamel support",
    ],
    whyChoose:
      "Built for photographers and quiet-trail lovers who still crave iconic Everest views.\n\n- **Cleaner Panorama From Gokyo Ri:** Many trekkers rate Gokyo Ri superior to Kala Patthar because you see Everest from top to base beside turquoise lakes.\n- **Less Foot Traffic:** Calm lodges from Dole through Gokyo village.\n- **Direct Sherpa Heritage:** Overnight stays in family lodges along the lakeshore.",
    difficulty:
      "Rated **Challenging**, mirroring Everest Base Camp fitness (**5–7 hours walking daily**) with slightly less sustained time above 5,000 m (Gokyo sleeps at 4,790 m rather than Gorak Shep's 5,164 m).",
    bestTime:
      "**March–May** and **late September–November** bring sapphire skies and unfrozen turquoise lakes (early spring edges may have ice crusting until late April).",
    accommodation:
      "Quality Kathmandu hotel plus cozy lakeside teahouses in Gokyo village with solar warmth, hearty menus, and mountain-view dining windows.",
    foodMeals:
      "Three daily trail meals including Dal Bhat, Sherpa stew, garlic soup, pasta, and warm baked pastries in Namche and Gokyo.",
    transportation:
      "Same thrilling Lukla airstrip flight approach as EBC, with private Manthali road transfers coordinated smoothly during peak seasons.",
    permits:
      "Includes **Sagarmatha National Park Entry Permit** and **Khumbu Pasang Lhamu Rural Municipality Entrance Fee**.",
    altitudeSickness:
      "Gradual stepping stones through Phakding (2,610 m), two nights at Namche (3,440 m), Dole (4,040 m), and Machhermo (4,470 m) prepare you steadily for Gokyo (4,790 m) and Gokyo Ri (5,357 m).",
    safety:
      "Guided with twice-daily pulse oximetry checks, complete first-aid kits, and immediate high-altitude helicopter evacuation underwriting from Gokyo.",
    faqs: [
      {
        question: "Is Gokyo Lakes Trek easier or harder than Everest Base Camp?",
        answer:
          "They are similar in overall effort, though Gokyo feels slightly gentler on sleep because Gokyo Village sits at 4,790 m versus Gorak Shep at 5,164 m, and trails are far less crowded.",
      },
      {
        question: "Can you see Mount Everest from Gokyo Lakes?",
        answer:
          "Yes! Climbing Gokyo Ri (5,357 m) and walking to the Fifth Lake reward you with unobstructed panoramic views of Everest, Lhotse, Makalu, and Cho Oyu.",
      },
      {
        question: "What is the best time to see the Gokyo lakes unfrozen?",
        answer:
          "May, late September, October, and November show off the brightest liquid turquoise mirror reflections before winter ice sets in.",
      },
      {
        question: "Can I cross Cho La Pass to Everest Base Camp too?",
        answer:
          "Yes—check out our 17-day Everest Base Camp via Gokyo Trek if you want to link both highlights across Cho La Pass (5,420 m).",
      },
      {
        question: "What permits are needed for Gokyo Lakes Trek?",
        answer:
          "You need the Sagarmatha National Park Permit and Khumbu Pasang Lhamu Rural Municipality Fee, both arranged and included by Nepal Frontier Trek.",
      },
      {
        question: "Is Porter Support Service (Machhermo hospital) open?",
        answer:
          "During peak spring and autumn seasons, the International Porter Progress Group (IPPG) high-altitude clinic in Machhermo operates daily altitude talks you can attend along the way.",
      },
    ],
  },

  // 10. Everest Three Passes Trek
  {
    seoPriority: 10,
    slug: "everest-three-high-passes-trek",
    name: "Everest Three Passes Trek",
    badge: "#10 Ultimate Khumbu",
    metaTitle: "Everest Three Passes Trek 19 Days | Nepal Frontier Trek",
    metaDescription:
      "Conquer the 19-day Everest Three Passes Trek over Kongma La, Cho La & Renjo La plus Everest Base Camp, Kala Patthar & Gokyo Ri with senior Sherpa guides.",
    focusKeyword: "Everest Three Passes Trek",
    metaKeywords: [
      "Everest Three Passes Trek",
      "Everest Three High Passes",
      "Kongma La Cho La Renjo La",
      "Everest Base Camp Gokyo circuit",
      "19 day Everest trek",
      "Nepal Frontier Trek",
    ],
    accommodationSummary: "Kathmandu Hotel & High-Khumbu Circuit Lodges",
    mealsSummary: "Daily Breakfast, Lunch & Dinner Included",
    transportSummary: "Round-Trip Lukla Flights & Private Kathmandu Transfers",
    tagline:
      "The complete high-alpine Khumbu grand slam: Kongma La (5,535 m), Cho La (5,420 m), Renjo La (5,360 m), EBC & Gokyo.",
    overview:
      "For experienced trekkers seeking the ultimate non-technical Himalayan challenge, the 19-day Everest Three Passes Trek links every major valley of the Khumbu without backtracking.\n\nFollowing a counter-clockwise acclimatisation arc through Namche and Chhukung, you cross **Kongma La (5,535 m)** into Lobuche, visit **Everest Base Camp** and **Kala Patthar**, scale the glaciated **Cho La (5,420 m)** into emerald Gokyo, summit **Gokyo Ri**, and crest **Renjo La (5,360 m)** down through serene Thame valley.",
    itineraryIntro:
      "Carefully sequenced counter-clockwise loop with Chhukung Ri acclimatisation before tackling the highest pass first (Kongma La), ensuring peak acclimatisation across Cho La and Renjo La.",
    highlights: [
      "Three High Himalayan Passes Over 5,300 m: Kongma La (5,535 m), Cho La (5,420 m), and Renjo La (5,360 m).",
      "All Classic Landmarks Included: Stand at Everest Base Camp, Kala Patthar, Chhukung Ri, and Gokyo Ri.",
      "Zero Redundant Backtracking: True alpine loop from Dingboche through Khumbu, Gokyo, and quiet Thame.",
      "Renjo La Finale View: Many guides name Renjo La the finest single mountain horizon in Nepal.",
      "Small-Group Senior Sherpa Crew: Extra safety focus across moraine & glacier traverses.",
    ],
    priceUsd: 1963,
    transportIncludes: [
      "Round-trip Lukla flights (Kathmandu or Manthali) & private ground transfers",
      "Full airport assistance and weather-contingency coordination",
    ],
    permitIncludes: [
      "Sagarmatha National Park Entry Permit & Khumbu Pasang Lhamu Local Permit",
      "Senior high-pass Sherpa guide, 1:2 porters & technical trail kit (micro-spikes)",
    ],
    whyChoose:
      "Crossing three passes above 5,300 m requires route fluency across shifting Khumbu glaciers.\n\n- **Counter-Clockwise Safety Order:** Climbs steadily via Chhukung Ri (5,550 m) before tackling Kongma La.\n- **Complimentary Micro-Spikes Supplied:** Reliable traction across icy sections on Cho La Glacier.\n- **Veteran Pass Leaders:** Guides trained specifically on Khumbu Glacier route-finding between Lobuche and Kongma La.",
    difficulty:
      "Rated **Strenuous**, intended for well-conditioned trekkers comfortable walking **7 to 9 hours** on multiple consecutive days above 5,000 m across loose moraine scree and steep pass approaches.",
    bestTime:
      "Optimal pass conditions exist during **April–May** and **October–November** when high-pass snow has consolidated and daylight lasts long enough for early starts.",
    accommodation:
      "Comfortable Kathmandu hotel and classic Khumbu mountain teahouses across Chhukung, Dzongla, Thangnak, Gokyo, Lungden, and Thame.",
    foodMeals:
      "Three nutritious hot meals daily; guides ensure extra carbohydrate-rich soups and warm drinks prior to each pass crossing.",
    transportation:
      "Domestic flight into/out of Lukla (via Kathmandu or Ramechhap/Manthali in peak months) with airport transfers covered.",
    permits:
      "Requires **Sagarmatha National Park Permit** and **Khumbu Pasang Lhamu Rural Municipality Entrance Fee**, pre-arranged before departure.",
    altitudeSickness:
      "Acclimatisation hikes in Namche and **Chhukung Ri** condition trekkers thoroughly before three passes above 5,300 m; twice-daily pulse oximetry tracks recovery every night.",
    safety:
      "Pre-dawn pass starts, micro-spikes for Cho La glacier traverse, satellite communication, medical kits, and mandatory emergency helicopter evacuation insurance up to 6,000 m.",
    extraGear: [
      "High-Pass Traction: Sturdy micro-spikes (provided/verified in Kathmandu) and thermal insulated gloves",
    ],
    faqs: [
      {
        question: "Do I need prior high-altitude experience for the Three Passes Trek?",
        answer:
          "Yes—previous trekking experience above 4,000 m or strong endurance training (running, cycling, multi-day mountain hikes) is strongly recommended for the sustained effort across three 5,300 m+ passes.",
      },
      {
        question: "Is it better to do the Three Passes clockwise or counter-clockwise?",
        answer:
          "We run counter-clockwise (Kongma La → Cho La → Renjo La) because it gives cleaner gradual acclimatisation through Dingboche and Chhukung first, and ends with an easy descent down through Renjo La and Thame.",
      },
      {
        question: "Do we need ropes or crampons on Cho La or Kongma La?",
        answer:
          "Ropes and technical mountaineering crampons are not needed under normal conditions, though micro-spikes (slip-on chains) and trekking poles are essential for icy footing across Cho La Glacier.",
      },
      {
        question: "How does Three Passes compare to Everest Base Camp via Gokyo?",
        answer:
          "Three Passes adds Kongma La (5,535 m), Chhukung Valley, and Renjo La (5,360 m) over 19 days, whereas EBC via Gokyo takes 17 days crossing Cho La Pass only.",
      },
      {
        question: "When are the Three Passes most likely to be clear of deep snow?",
        answer:
          "Late April, May, October, and November give the highest pass success rates and clearest long-distance views.",
      },
      {
        question: "Can we exit via Namche early if someone gets tired?",
        answer:
          "Yes! Because every valley converges back toward Namche Bazaar, your guide can easily adjust a loop down from Lobuche, Gokyo, or Lungden at any time.",
      },
    ],
  },

  // 11. Everest Base Camp via Gokyo
  {
    seoPriority: 11,
    slug: "everest-base-camp-via-gokyo-trek",
    name: "Everest Base Camp via Gokyo Trek",
    badge: "#11 Gokyo + Cho La + EBC",
    metaTitle: "Everest Base Camp via Gokyo Trek 17 Days | Nepal Frontier Trek",
    metaDescription:
      "17-day Everest Base Camp via Gokyo Lakes & Cho La Pass (5,420 m) circuit. Combines Gokyo Ri, EBC & Kala Patthar with zero backtracking. Permits & Lukla flights incl.",
    focusKeyword: "Everest Base Camp via Gokyo",
    metaKeywords: [
      "Everest Base Camp via Gokyo",
      "EBC via Gokyo and Cho La Pass",
      "Gokyo Cho La EBC Trek 17 Days",
      "Cho La Pass Trek",
      "Nepal Frontier Trek",
    ],
    accommodationSummary: "Kathmandu Hotel & Khumbu Teahouses",
    mealsSummary: "Daily Breakfast, Lunch & Dinner Included",
    transportSummary: "Round-Trip Lukla Flights & Airport Transfers",
    tagline:
      "Unite turquoise Gokyo Lakes and glaciated Cho La Pass (5,420 m) with Everest Base Camp and Kala Patthar in one circuit.",
    overview:
      "Looking for more than the out-and-back EBC trail without tackling all three Khumbu passes? The 17-day Everest Base Camp via Gokyo Trek is the perfect middle path.\n\nAscending the quieter Dudh Koshi side to the six turquoise lakes of Gokyo and climbing **Gokyo Ri (5,357 m)** first, you arrive at the thrilling **Cho La Pass (5,420 m)** fully acclimatised, drop into Dzongla beneath Cholatse, join **Everest Base Camp** and **Kala Patthar**, and stroll down via Pangboche without retracing your upward path.",
    itineraryIntro:
      "Climbs Gokyo first for calm acclimatisation before crossing Cho La (5,420 m) directly into Everest Base Camp and descending along Tengboche's classic valley.",
    highlights: [
      "Best of Both Worlds Circuit: Pairs tranquil Gokyo Lakes with iconic Everest Base Camp & Kala Patthar.",
      "Gokyo Ri Summit Sunrise (5,357 m): Panoramas across Everest, Cho Oyu, Makalu & Lhotse.",
      "Cross Glaciated Cho La Pass (5,420 m): Thrilling pass crossing linking the Gokyo and Khumbu valleys.",
      "Zero Upward Backtracking: Loop clockwise cleanly back down via Pheriche and Tengboche.",
      "High Success Acclimatisation Profile: Reaching 5,357 m at Gokyo Ri prepares you smoothly for EBC.",
    ],
    priceUsd: 1700,
    transportIncludes: [
      "Round-trip Lukla mountain flights (Kathmandu / Manthali) & private ground transfers",
      "All airport pick-up/drop-off services in Kathmandu",
    ],
    permitIncludes: [
      "Sagarmatha National Park Entry Permit & Khumbu Local Entrance Fee included",
      "Senior Sherpa leader, porters & Cho La glacier micro-spikes check",
    ],
    whyChoose:
      "Climbing Gokyo before crossing Cho La means your lungs are already adapted to 5,300+ m before you even reach Base Camp.\n\n- **Smarter Scenic Loop:** Avoid repeating lower trails while keeping difficulty below the Three Passes.\n- **Included Micro-Spikes Guidance:** Safe footing across Cho La glacier ice.\n- **All Permits & Lukla Logistics Managed End-to-End.**",
    difficulty:
      "Rated **Strenuous** for strong trekkers, highlighted by the **7–8 hour Cho La Pass crossing (5,420 m)** from Thangnak over boulders and glacier ice down to Dzongla.",
    bestTime:
      "**April–May** and **late September–November** keep Cho La Pass accessible and clear of heavy winter snowdrifts.",
    accommodation:
      "Comfortable Kathmandu hotel and classic Khumbu mountain teahouses including lakeshore stays in Gokyo and high camp rooms in Dzongla and Gorak Shep.",
    foodMeals:
      "Three freshly cooked meals daily (Dal Bhat, Tibetan noodles, soups, porridge, eggs, and hot beverages).",
    transportation:
      "Return Lukla flight logistics handled seamlessly from Kathmandu or Manthali (Ramechhap) during peak months.",
    permits:
      "Includes **Sagarmatha National Park Permit** and **Khumbu Pasang Lhamu Rural Municipality Permit**.",
    altitudeSickness:
      "Namche Bazaar rest day plus gradual stages through Dole, Machhermo, and two nights in Gokyo (4,790 m) build rock-solid acclimatisation prior to Cho La and EBC.",
    safety:
      "Early pre-dawn Cho La crossings, micro-spikes on snow/ice, pulse-oximetry monitoring twice daily, and rapid helicopter evacuation coordination.",
    extraGear: [
      "Glacier Traction: Micro-spikes and warm waterproof gloves for Cho La Pass",
    ],
    faqs: [
      {
        question: "Why go to Gokyo first before Everest Base Camp?",
        answer:
          "Ascending via Gokyo allows a gentler crowd-free climb, peaks on Gokyo Ri at 5,357 m, and crosses Cho La smoothly onto the EBC side so the trek finishes with a picturesque descent via Pheriche and Tengboche.",
      },
      {
        question: "Is Cho La Pass dangerous or technical?",
        answer:
          "Cho La is steep, rocky, and crosses a flat snow-covered glacier section, requiring micro-spikes and steady footing behind a guide—no technical ropes or ice axes are required in trekking seasons.",
      },
      {
        question: "How many days does Everest Base Camp via Gokyo take?",
        answer:
          "Our balanced itinerary takes 17 days door-to-door from Kathmandu, allowing proper acclimatisation at Namche and Gokyo.",
      },
      {
        question: "Can beginners do EBC via Gokyo?",
        answer:
          "Fit first-timers with disciplined multi-month cardio conditioning can succeed, though Cho La Pass is noticeably tougher than the classic 14-day EBC route.",
      },
      {
        question: "What permits are included?",
        answer:
          "Both the Sagarmatha National Park Permit and the Khumbu Pasang Lhamu Rural Municipality Fee are arranged and included.",
      },
      {
        question: "Are micro-spikes needed for Cho La Pass?",
        answer:
          "Yes, light trail crampons/micro-spikes are strongly advised from October through May for safe traction across frozen glacier patches.",
      },
    ],
  },

  // 12. Tilicho Lake Trek
  {
    seoPriority: 12,
    slug: "tilicho-lake-trek",
    name: "Tilicho Lake Trek",
    badge: "#12 World's Highest Lake Trail",
    metaTitle: "Tilicho Lake Trek 14 Days | Manang | Nepal Frontier Trek",
    metaDescription:
      "14-day Tilicho Lake Trek in Annapurna's Manang Valley up to 4,919m glacial Tilicho Lake. Includes ACAP & TIMS permits, overland 4WD, and Sherpa guide.",
    focusKeyword: "Tilicho Lake Trek",
    metaKeywords: [
      "Tilicho Lake Trek",
      "Tilicho Lake 4919m",
      "Tilicho Base Camp trek",
      "Manang valley trek",
      "Highest lake trek Nepal",
      "Nepal Frontier Trek",
    ],
    accommodationSummary: "Kathmandu Hotel, Manang & Tilicho Base Camp Lodges",
    mealsSummary: "Daily Breakfast, Lunch & Dinner Included",
    transportSummary: "Private / Shared 4WD Overland Kathmandu ↔ Manang Valley",
    tagline:
      "Walk into the upper Marsyangdi valleys to stand beside turquoise glacial Tilicho Lake at 4,919 metres.",
    overview:
      "Carved into a dramatic bowl beneath Tilicho Peak's massive north ice face, **Tilicho Lake (4,919 m)** ranks among the highest alpine lakes on the planet.\n\nOver 14 thoughtfully paced days, this Annapurna expedition climbs through pine woods and Tibetan-influenced villages around Upper Pisang and **Manang (3,540 m)**, acclimatizes beside Braga Monastery, traverses an exhilarating cliffside scree path to Tilicho Base Camp, and climbs to the sapphire shoreline of Tilicho Lake before looping serenely back to Kathmandu.",
    itineraryIntro:
      "Dedicated 14-day Manang-to-Tilicho Lake schedule keeping maximum elevation at 4,919 m without forcing an extra Thorong La crossing.",
    highlights: [
      "Stand at Glacial Tilicho Lake (4,919 m): Mirror-blue alpine lake dwarfed by towering 7,000 m glacier cliffs.",
      "High-Cliff Landslide Scree Traverse: Iconic winding single-track between Shree Kharka and Tilicho Base Camp.",
      "Upper Pisang & Ngawal Ridge Trail: Dramatic mountain balconies facing Annapurna II, III, and Gangapurna.",
      "Cultural Acclimatisation in Manang: Visit ancient Braga Gompa and Gangapurna glacial lagoon.",
      "Zero Flight Risk: Smooth 4WD valley transfers along the Marsyangdi corridor.",
    ],
    priceUsd: 1200,
    transportIncludes: [
      "Kathmandu airport transfers and scenic overland jeep transport to Jagat/Chame",
      "Return overland 4WD transport from Chame / Besisahar back to Kathmandu",
    ],
    permitIncludes: [
      "Annapurna Conservation Area Permit (ACAP) & TIMS Card included",
      "Experienced Annapurna region guide, porters & first-aid support",
    ],
    whyChoose:
      "Tilicho's high landslide traverse demands smart morning timing and calm footing—our local Manang-trained guides take you up safely.\n\n- **Dedicated Tilicho Focus:** Enjoy Manang and Tilicho Lake thoroughly without rushing over Thorong La.\n- **Early Morning Landslide Crossings:** Scheduled before afternoon valley winds stir loose scree.\n- **Easy Thorong La Upgrade Option:** Want to continue over Thorong La Pass to Pokhara? Customizable anytime.",
    difficulty:
      "Rated **Challenging**, with steady high-altitude ascents (**5–7 hours daily**) culminating in the narrow shale-scree cliff path to Tilicho Base Camp and steep 800-metre morning push to the lake at 4,919 m.",
    bestTime:
      "**April–May** and **late September–November** offer blue alpine mirrors and safest scree-slope stability; deep winter snow closes Tilicho Base Camp lodges around January–February.",
    accommodation:
      "Warm stone teahouses throughout Pisang and Manang, transitioning to simple rustic tin/stone lodges at Shree Kharka and **Tilicho Base Camp (4,150 m)**.",
    foodMeals:
      "Three hot meals daily on trail featuring Dal Bhat, garlic soup, noodles, pasta, and Tibetan breads.",
    transportation:
      "Scenic overland road and 4WD trailhead access via Besisahar and Jagat/Dharapani—no domestic flights needed.",
    permits:
      "Requires **ACAP (Annapurna Conservation Area Permit)** and **TIMS Card**, pre-issued by our Kathmandu office.",
    altitudeSickness:
      "Two nights in Upper Pisang/Manang (with Braga & Gangapurna acclimatisation walks) ensure healthy adaptation before sleeping at Tilicho Base Camp (4,150 m) and hiking to 4,919 m.",
    safety:
      "Guides cross the Shree Kharka–Tilicho scree zone early in calm morning air, carry trekking-pole balance tips and first-aid kits, and maintain full rescue coordination.",
    faqs: [
      {
        question: "How high is Tilicho Lake?",
        answer:
          "Tilicho Lake sits at 4,919 metres (16,138 ft) in Manang district, beneath the soaring wall of Tilicho Peak (7,134 m).",
      },
      {
        question: "Is the scree landslide trail to Tilicho Base Camp dangerous?",
        answer:
          "The trail crosses steep crumbling grey scree slopes between Shree Kharka and Base Camp. Travelling early in the morning with an experienced guide, good-grip boots, and trekking poles keeps the walk safe and memorable.",
      },
      {
        question: "Can I combine Tilicho Lake with the full Annapurna Circuit & Thorong La?",
        answer:
          "Yes! Extending 3 extra days from Shree Kharka leads north onto Yak Kharka, Thorong La Pass (5,416 m), Muktinath, and Pokhara.",
      },
      {
        question: "When is Tilicho Lake frozen vs turquoise?",
        answer:
          "Tilicho Lake usually melts into vivid turquoise water between May and November, while freezing over into a white snow basin during winter months.",
      },
      {
        question: "What permits are needed for Tilicho Lake Trek?",
        answer:
          "You need an Annapurna Conservation Area Permit (ACAP) and TIMS card—both included in your package.",
      },
      {
        question: "Do I need a sleeping bag for Tilicho Base Camp?",
        answer:
          "Yes! Nights at Tilicho Base Camp (4,150 m) drop well below freezing, and Nepal Frontier Trek provides a warm -15°C down sleeping bag on loan.",
      },
    ],
  },

  // 13. Tsum Valley Trek
  {
    seoPriority: 13,
    slug: "tsum-valley-trek",
    name: "Tsum Valley Trek",
    badge: "#13 Hidden Buddhist Sanctuary",
    metaTitle: "Tsum Valley Trek 16 Days | Mu Gompa | Nepal Frontier Trek",
    metaDescription:
      "16-day Tsum Valley Trek to Mu Gompa (3,700 m) and Rachen Nunnery. Discover Nepal's sacred non-violence Buddhist valley with Restricted Area Permits included.",
    focusKeyword: "Tsum Valley Trek",
    metaKeywords: [
      "Tsum Valley Trek",
      "Mu Gompa trek",
      "Tsum Valley Restricted Permit",
      "Buddhist pilgrimage trek Nepal",
      "Gorkha trekking",
      "Nepal Frontier Trek",
    ],
    accommodationSummary: "Kathmandu Hotel & Tsum Homestays / Teahouses",
    mealsSummary: "Daily Breakfast, Lunch & Dinner Included",
    transportSummary: "Private 4WD Overland Kathmandu ↔ Machha Khola",
    tagline:
      "Walk into Beyul Kyimolung, a sacred Himalayan sanctuary valley opened to trekkers only in 2008.",
    overview:
      "Branching northeast off the Manaslu trail toward the Tibetan frontier, the 16-day Tsum Valley Trek enters an ancient spiritual enclave where villagers pledged **Shyagya (non-violence)** centuries ago—banning animal slaughter and hunting across the entire valley.\n\nCarved with towering mani prayer walls, cliffside meditation caves linked to Milarepa, active nunneries at Rachen Gompa, and tranquil **Mu Gompa (3,700 m)** beneath Ganesh Himal, Tsum offers living Tibetan heritage almost untouched by modern speed.",
    itineraryIntro:
      "Unhurried 16-day cultural ascent along the Shiar Khola gorge up to Mu Gompa (3,700 m), keeping extreme pass fatigue away while soaking in monastery life.",
    highlights: [
      "Remote Mu Gompa (3,700 m): Centuries-old hillside monastery overlooking yak pastures near the Tibetan border.",
      "Rachen Nunnery & Milarepa's Piren Phu Cave: Witness living monastic chants and ancient footprints in stone.",
      "Sacred Shyagya Sanctuary: Experience one of Nepal's rarest wildlife-safe non-violence Buddhist cultures.",
      "Dramatic Ganesh Himal Skyline: Towering snow walls guarding Nile, Chhokangparo, and Gumba Lungdang.",
      "Moderate Maximum Elevation (3,700 m): Deep cultural isolation without extreme 5,000 m pass stress.",
    ],
    priceUsd: 1444,
    transportIncludes: [
      "Kathmandu airport transfers and private overland 4WD transport to & from Machha Khola",
    ],
    permitIncludes: [
      "Tsum Valley Restricted Area Permit (RAP) included",
      "Manaslu Conservation Area Permit (MCAP) & mandatory licensed guide included",
    ],
    whyChoose:
      "Opened to outsiders only in 2008, Tsum rewards respectful cultural interpretation and established monastery homestay ties.\n\n- **Tsum RAP & MCAP Included:** Seamless restricted-zone permitting for 2+ guests.\n- **Authentic Vegetarian Valley Ethos:** Fresh, nourishing lodge meals honouring Shyagya traditions.\n- **Zero High-Pass Risk:** Tops out safely at 3,700 m.",
    difficulty:
      "Rated **Moderate to Challenging**, driven by remote canyon distances (**5–7 hours walking**) rather than extreme altitude (max 3,700 m at Mu Gompa).",
    bestTime:
      "**March–May** (rhododendrons & spring Buddhist ceremonies) and **September–November** (crisp canyon skies over Ganesh Himal).",
    accommodation:
      "Traditional stone Tsum homestays and small family-run teahouses in Chumling, Chhokangparo, Nile, and Mu Gompa, plus comfort hotel nights in Kathmandu.",
    foodMeals:
      "Wholesome vegetarian mountain cuisine including Dal Bhat, Tibetan butter tea, roasted barley tsampa, potatoes, and noodle soups.",
    transportation:
      "7–8 hour scenic overland drive from Kathmandu along river valleys to Machha Khola—zero mountain flights involved.",
    permits:
      "Requires **Tsum Valley Restricted Area Permit (RAP)** and **MCAP**, requiring a minimum of two foreign trekkers with a registered agency guide.",
    altitudeSickness:
      "Because Mu Gompa sits at 3,700 m with gradual climbs from Lokpa and Chumling, serious AMS risk is minimal when staying hydrated.",
    safety:
      "Supported by licensed mountain guides trained in canyon trail conditions, carrying medical kits and maintaining emergency rescue links from Chhokangparo/Nile.",
    faqs: [
      {
        question: "Can I trek Tsum Valley without doing Larkya La Pass?",
        answer:
          "Yes! This dedicated 16-day Tsum Valley itinerary enters from Lokpa and explores Mu Gompa (3,700 m) before returning down the valley without crossing 5,106 m Larkya La—or you can easily combine both over 21 days.",
      },
      {
        question: "Do I need a Restricted Permit for Tsum Valley?",
        answer:
          "Yes, Tsum Valley requires a special Restricted Area Permit (RAP) plus MCAP and a licensed Nepali guide for at least two trekkers—all arranged by Nepal Frontier Trek.",
      },
      {
        question: "Why is meat not served in Upper Tsum Valley?",
        answer:
          "Since 1920, Tsum villagers formally embraced Shyagya (non-violence), forbidding hunting, fishing, and livestock slaughter inside the sanctuary valley.",
      },
      {
        question: "How high is the Tsum Valley Trek?",
        answer:
          "The highest point is Mu Gompa at 3,700 m (12,139 ft), making it wonderfully accessible for cultural trekkers wary of extreme 5,000 m+ passes.",
      },
      {
        question: "Are there teahouses in Tsum Valley or do we camp?",
        answer:
          "Basic, welcoming homestays and teahouses now operate cleanly throughout Chumling, Chhokangparo, Nile, and Mu Gompa, so camping is no longer necessary.",
      },
      {
        question: "When is the best season to visit Tsum Valley?",
        answer:
          "Spring (March–May) and Autumn (September–November) provide clear weather, blooming forests, and dry trail crossings.",
      },
    ],
  },

  // 14. Kanchenjunga Base Camp Trek
  {
    seoPriority: 14,
    slug: "kanchenjunga-base-camp-trek",
    name: "Kanchenjunga Base Camp Trek",
    badge: "#14 Far-East Wilderness",
    metaTitle: "Kanchenjunga Base Camp Trek 22 Days | Nepal Frontier Trek",
    metaDescription:
      "22-day Kanchenjunga Base Camp Trek reaching North Pangpema (5,143 m) & South Oktang viewpoints of Earth's 3rd highest peak. Full RAP/KCAP permits & Sherpa crew.",
    focusKeyword: "Kanchenjunga Base Camp Trek",
    metaKeywords: [
      "Kanchenjunga Base Camp Trek",
      "Pangpema North Base Camp",
      "Oktang South Base Camp",
      "Kanchenjunga 22 days",
      "Restricted trek Nepal",
      "Nepal Frontier Trek",
    ],
    accommodationSummary: "Kathmandu/Ilam Hotels & Remote Alpine Teahouses",
    mealsSummary: "Daily Breakfast, Lunch & Dinner on Trail",
    transportSummary: "Kathmandu–Bhadrapur Flights & Taplejung Overland Jeeps",
    tagline:
      "Link both North (Pangpema 5,143 m) and South base camps of Earth's third-highest mountain across wild eastern Nepal.",
    overview:
      "Far beyond Nepal's mainstream trails lies Taplejung and the massive Kanchenjunga Conservation Area—home to snow leopards, endangered red pandas, Limbu & Rai heritage, and the staggering **8,586 m Kanchenjunga massif**.\n\nAcross 22 expedition-paced days, this remote circuit visits both **Pangpema North Base Camp (5,143 m)** beneath Kanchenjunga Glacier and the **Oktang South Base Camp viewpoint (4,730 m)** above Yalung Glacier, crossing Sinion La and Sele La passes between them.",
    itineraryIntro:
      "Expedition-grade 22-day loop linking Ghunsa, Pangpema North Base Camp, Sele La passes, and Tseram/Oktang South Base Camp via Bhadrapur and Taplejung.",
    highlights: [
      "Pangpema North Base Camp (5,143 m): Gaze straight up Kanchenjunga's colossal 8,586 m north wall.",
      "Oktang South Base Camp & Yalung Glacier: Experience both faces of the world's third-highest peak in one trip.",
      "Cross Remote Sele La & Mirgin La Passes: Wild high-ridge links connecting Ghunsa and Tseram valleys.",
      "Red Panda & Rhododendron Biodiversity: Trek pristine mossy forests spanning eastern Nepal's subtropical to arctic zones.",
      "Authentic Limbu, Rai & Tibetan Bhotia Villages: Far from commercial tourist crowds.",
    ],
    priceUsd: 2111,
    transportIncludes: [
      "Round-trip domestic flights: Kathmandu – Bhadrapur – Kathmandu",
      "All private overland jeeps through Ilam tea hills to Taplejung trailhead & return",
    ],
    permitIncludes: [
      "Kanchenjunga Restricted Area Permit (RAP) & Conservation Area Permit (KCAP) included",
      "Experienced eastern-Himalaya guide, strong porters & full expedition medical kit",
    ],
    whyChoose:
      "Operating smoothly in eastern Nepal demands deep local connections from Bhadrapur through Ghunsa and Tseram.\n\n- **Both North & South Base Camps:** Complete Kanchenjunga experience over 22 days.\n- **All RAP & KCAP Permits Handled:** Minimum 2 trekkers with licensed guide completely managed.\n- **Ilam & Bhadrapur Overland Flow:** Zero messy multi-bus waits.",
    difficulty:
      "Rated **Strenuous**, suited for seasoned trekkers prepared for **6 to 8 hour days**, remote basic camps at Lhonak/Pangpema, and multi-pass traverses around Sele La.",
    bestTime:
      "Strictly best in **April–May** and **October–November** when high Sele La passes and Pangpema trails are safest and eastern mountain skies clear.",
    accommodation:
      "Simple mountain homestays and seasonal seasonal-lodge shelters in Ghunsa, Kambachen, Lhonak, Pangpema, and Tseram; warm comfort hotels in Kathmandu and Ilam.",
    foodMeals:
      "Three daily hearty meals—Dal Bhat, Tibetan tongba-region staples, noodle soups, and warm beverages arranged by lodges along the circuit.",
    transportation:
      "Short flight from Kathmandu to lowland **Bhadrapur**, followed by scenic 4WD hill drives through lush Ilam tea estates up to Taplejung.",
    permits:
      "Requires **Kanchenjunga Restricted Area Permit (RAP)** plus **Kanchenjunga Conservation Area Project (KCAP) Permit**, minimum two foreign trekkers with a licensed guide.",
    altitudeSickness:
      "Rest days in Ghunsa (3,595 m) and careful staging at Kambachen and Lhonak allow natural adaptation prior to Pangpema (5,143 m) and Sele La.",
    safety:
      "Equipped with comprehensive wilderness first-aid, pulse oximeter checks, regional satellite communication where mobile signals drop, and emergency helicopter evacuation insurance coordination.",
    extraGear: [
      "Remote Wilderness Essentials: Extra 20,000 mAh power banks, warm liner gloves, and durable Gaiters/micro-spikes for Sele La snow",
    ],
    faqs: [
      {
        question: "Do I visit both North and South Kanchenjunga Base Camps?",
        answer:
          "Yes! Our 22-day circuit connects Pangpema (North Base Camp at 5,143 m) and Oktang (South Base Camp viewpoint) across the scenic Sele La / Mirgin La ridge.",
      },
      {
        question: "Is Kanchenjunga Base Camp a teahouse trek or camping?",
        answer:
          "Basic but welcoming teahouses now operate along almost the entire Kanchenjunga circuit (including Kambachen, Lhonak, Pangpema, and Tseram), eliminating heavy full-camping crews for standard trekking seasons.",
      },
      {
        question: "How remote is the Kanchenjunga trek?",
        answer:
          "Extremely serene! You will often meet only a handful of other trekking groups per day compared to hundreds in Everest or Annapurna.",
      },
      {
        question: "What permits are needed for Kanchenjunga?",
        answer:
          "You need a Kanchenjunga Restricted Area Permit (RAP) and a KCAP entry permit, requiring at least two trekkers and a licensed Nepali guide—all included in your package.",
      },
      {
        question: "How do we reach the Kanchenjunga trailhead from Kathmandu?",
        answer:
          "You fly 45 minutes from Kathmandu to Bhadrapur and drive by private 4WD through Ilam's tea gardens to Taplejung before starting the trek.",
      },
      {
        question: "When is the best window for Kanchenjunga?",
        answer:
          "Mid-April to May and October to mid-November offer the clearest eastern mountain sunrises and safest crossing over Sele La.",
      },
    ],
  },

  // 15. Everest View Trek
  {
    seoPriority: 15,
    slug: "everest-view-trek",
    name: "Everest View Trek",
    badge: "#15 7-Day Short Everest",
    metaTitle: "Everest View Trek 7 Days | Short EBC | Nepal Frontier Trek",
    metaDescription:
      "7-day Everest View Trek from Kathmandu via Lukla & Namche Bazaar to 3,880m Everest View Hotel. Iconic Everest & Ama Dablam vistas without extreme altitude.",
    focusKeyword: "Everest View Trek",
    metaKeywords: [
      "Everest View Trek",
      "Everest Panorama Trek 7 Days",
      "Short Everest Trek",
      "Namche Bazaar trek",
      "Everest View Hotel trek",
      "Nepal Frontier Trek",
    ],
    accommodationSummary: "Kathmandu Hotel & Comfort Khumbu Lodges",
    mealsSummary: "Daily Breakfast, Lunch & Dinner Included",
    transportSummary: "Round-Trip Lukla Flights & Private Kathmandu Transfers",
    tagline:
      "See Mount Everest, Lhotse, and Ama Dablam up close in just 7 days—without climbing into extreme 5,000 m altitude.",
    overview:
      "Built for busy schedules, families, and trekkers who want authentic Khumbu trail magic without sleeping at freezing 5,000 m camps, the 7-day Everest View Trek delivers sweeping Himalayan vistas right from the Sherpa capital of **Namche Bazaar (3,440 m)** and **Syangboche Ridge (3,880 m)**.\n\nCross high Dudh Koshi prayer-flag bridges, tour Khumjung's historic Hillary School and monastery yeti relic, sip morning coffee facing the summit plume of Mount Everest from **Everest View Hotel**, and fly comfortably back to Kathmandu within a single week.",
    itineraryIntro:
      "Compact 7-day Lukla round-trip schedule capped at 3,880 m—maximizing Everest views and Sherpa culture with lowest altitude strain.",
    highlights: [
      "Panorama of Everest, Lhotse & Ama Dablam: Unmistakable skyline from Everest View Hotel ridge (3,880 m).",
      "Sherpa Capital of Namche Bazaar: Vibrant bakeries, Saturday market heritage, and Sherpa Museum.",
      "Hillary Suspension Bridge & Phakding Forests: Classic Khumbu lower-valley walking.",
      "Khumjung Stone Village & Monastery: Walk under sacred Khumbila peak without rushing.",
      "Safe Altitude Profile Below 3,900 m: Ideal short Everest option for families and time-limited travellers.",
    ],
    priceUsd: 880,
    transportIncludes: [
      "Private airport transfers in Kathmandu and peak-season Manthali support",
      "Round-trip domestic flights: Kathmandu / Manthali – Lukla – Kathmandu",
    ],
    permitIncludes: [
      "Sagarmatha National Park Entry Permit & Khumbu Local Fee included",
      "Certified Sherpa guide, porters & complete Kathmandu operations support",
    ],
    whyChoose:
      "Experience real Khumbu trails—not just a quick helicopter fly-by—within one crisp vacation week.\n\n- **Lowest Khumbu AMS Risk:** Sleeps no higher than 3,440 m while peaking at 3,880 m.\n- **Upgraded Namche Comfort:** Enjoy bakery stops, hot showers, and cozy mountain lodges.\n- **Easy Helicopter Exit Upgrade:** Want to save time on return? Ask about a heli add-on.",
    difficulty:
      "Rated **Easy to Moderate** (**4–6 hours daily walking**). The main climb ascends from the Hillary Bridge up into Namche Bazaar before rewarding you with gentle day walks around Khumjung.",
    bestTime:
      "**September–December** and **March–May** offer stellar morning visibility across Everest and Ama Dablam—and because it stays below 3,900 m, early winter (December) remains comfortably crisp and sunny.",
    accommodation:
      "Quality Kathmandu hotel paired with the Khumbu's best lower-elevation lodges in Phakding and Namche Bazaar, featuring warm rooms and hot shower options.",
    foodMeals:
      "Three daily freshly prepared meals including Dal Bhat, warm soups, fresh pastries in Namche, and hot drinks facing Everest.",
    transportation:
      "Round-trip Lukla mountain flight (with seasonal Ramechhap/Manthali private vehicle coordination) plus all airport pickups.",
    permits:
      "Includes **Sagarmatha National Park Permit** and **Khumbu Pasang Lhamu Rural Municipality Entrance Fee**.",
    altitudeSickness:
      "Capping overnight stays at Phakding (2,610 m) and Namche (3,440 m) with a brief day hike to 3,880 m drastically lowers acute mountain sickness risk compared to higher 5,000 m itineraries.",
    safety:
      "Senior Sherpa guide monitors oxygen levels, maintains gentle pace up Namche Hill, and provides 24/7 operations backup.",
    faqs: [
      {
        question: "Can you actually see Mount Everest on the 7-day Everest View Trek?",
        answer:
          "Yes! On clear mornings from both the ridge above Namche Bazaar and the terrace of the Everest View Hotel (3,880 m), Mount Everest rises clearly behind Nuptse and Lhotse alongside Ama Dablam.",
      },
      {
        question: "Who is the Everest View Trek best suited for?",
        answer:
          "It is ideal for families, first-time Himalayan trekkers, photographers, or busy travellers with only one week in Nepal who still want to fly into Lukla and trek Sherpa trails.",
      },
      {
        question: "How does it differ from Poon Hill?",
        answer:
          "Poon Hill showcases Annapurna and Dhaulagiri in western Nepal without flights; Everest View puts you inside Sherpa Khumbu homeland with direct Mount Everest views via a scenic Lukla flight.",
      },
      {
        question: "Is 3,880 m safe for beginners and older travellers?",
        answer:
          "Yes—you sleep no higher than 3,440 m in Namche Bazaar and only hike to 3,880 m during the day before descending, making it far gentler than the full 14-day EBC trek.",
      },
      {
        question: "What permits are included in the 7-day Everest View Trek?",
        answer:
          "Sagarmatha National Park Entry Permit and the Khumbu Pasang Lhamu Rural Municipality Fee are both arranged and included.",
      },
      {
        question: "Should I leave buffer days around Lukla flights?",
        answer:
          "Keeping 1 extra cushion day in Kathmandu before your international return flight is always smart insurance against mountain flight weather delays.",
      },
    ],
  },
];

export const PRIORITY_SEO_PACKAGES: PrioritySeoPackage[] =
  RAW_SPECS.map(toPriorityPackage);

export const PRIORITY_SEO_BY_SLUG: Record<string, PrioritySeoPackage> =
  Object.fromEntries(PRIORITY_SEO_PACKAGES.map((pkg) => [pkg.slug, pkg]));
