import type {
  TripCustomSectionPlacement,
  TripCustomSectionStyle,
  TripServiceGroupDTO,
} from "./types";
import type { EssentialGuideTopicKey } from "./trip-seo-sections";

export const HERO_IMAGE_PRESETS: { label: string; url: string }[] = [
  { label: "Everest Panorama", url: "/images/trips/everest.jpg" },
  { label: "Ama Dablam Alpine", url: "/images/trips/hero-ama-dablam.jpg" },
  { label: "Annapurna Sanctuary", url: "/images/trips/annapurna.jpg" },
  { label: "Langtang Valley", url: "/images/trips/langtang.jpg" },
  { label: "Manaslu Circuit", url: "/images/trips/manaslu.jpg" },
  { label: "Upper Mustang", url: "/images/trips/mustang.jpg" },
  { label: "Gokyo Lakes", url: "/images/trips/gokyo.jpg" },
  { label: "Kanchenjunga Wilderness", url: "/images/trips/kanchenjunga.jpg" },
  { label: "Tibet Roof of World", url: "/images/trips/tibet.jpg" },
  { label: "Bhutan Tiger's Nest", url: "/images/trips/bhutan.jpg" },
  { label: "Peak Climbing Ice Ridge", url: "/images/trips/peak.jpg" },
  { label: "Helicopter Tour Flight", url: "/images/trips/helicopter.jpg" },
  { label: "Chitwan Wildlife Safari", url: "/images/trips/safari.jpg" },
  { label: "Kathmandu Heritage", url: "/images/trips/kathmandu.jpg" },
  { label: "Himalayan Foothills", url: "/images/trips/foothills.jpg" },
  { label: "Gosainkunda Alpine Lakes", url: "/images/trips/gosainkunda.jpg" },
];

export const DEFAULT_INCLUDES_TEMPLATE: string[] = [
  "Airport transfers in Kathmandu by private vehicle upon arrival and departure",
  "3 nights star-rated hotel accommodation in Kathmandu with breakfast",
  "Licensed, English-speaking government-certified Sherpa trek leader",
  "Porters to carry main duffel baggage (1 porter for every 2 trekkers, max 12 kg each)",
  "All required trekking permits, TIMS card, and National Park / Conservation entry fees",
  "Full-board teahouse accommodation and 3 hot meals daily (Breakfast, Lunch, Dinner) on the trail",
  "Comprehensive wilderness first-aid medical kit & pulse oximeter carried by guide",
  "Warm sleeping bag and down jacket provided on loan for the trek",
  "All government taxes, VAT, and official logistics documentation",
];

export const DEFAULT_EXCLUDES_TEMPLATE: string[] = [
  "International airfare to and from Tribhuvan International Airport, Kathmandu",
  "Nepal entry visa fees (issued on arrival at Kathmandu airport)",
  "Comprehensive travel & high-altitude helicopter evacuation insurance (mandatory)",
  "Lunch and dinner while staying in Kathmandu",
  "Personal trail expenses: hot showers, battery charging, Wi-Fi, bottled water & snacks",
  "Alcoholic beverages, soft drinks, and espresso-bar drinks along the trail",
  "Extra hotel nights in Kathmandu due to early arrival, late departure, or flight delays",
  "Tips and gratuities for guides, assistant guides, and porters",
];

export const DEFAULT_GEAR_TEMPLATE: string[] = [
  "Permits & Insurance: Carry 4 passport-size photos, passport copy, and emergency helicopter evacuation coverage up to 6,000m",
  "Layered Clothing: Moisture-wicking thermal base layers, insulated fleece mid-layer, waterproof Gore-Tex shell jacket & trekking pants",
  "Footwear: Broken-in waterproof high-ankle trekking boots, wool trekking socks, and camp sandals/sneakers",
  "High-Altitude Protection: Warm down jacket (-15°C rated), beanie, neck gaiter/buff, waterproof gloves, and UV400 polarized sunglasses",
  "Trail Hardware: Adjustable trekking poles, 35–40L daypack with rain cover, headlamp with spare batteries, and 2x 1L insulated water bottles",
  "Health & Acclimatization: Diamox (consult your physician), water purification tablets/filter, SPF 50+ sunscreen, blister plasters, and personal first-aid",
  "Electronics: 20,000 mAh power bank (teahouse charging incurs small solar fees at altitude) and Type C/D travel adapter",
];

export const DEFAULT_FAQS_TEMPLATE: { question: string; answer: string }[] = [
  {
    question: "How physically fit do I need to be for this trek?",
    answer:
      "You should be comfortable walking 5 to 7 hours per day on uneven stone staircases and mountain trails carrying a light daypack (5–6 kg). Building cardio stamina with brisk hikes, stair climbing, or jogging 6–8 weeks prior is ideal.",
  },
  {
    question: "How do you manage altitude acclimatization and safety?",
    answer:
      "Our itineraries follow gradual ascent profiles with dedicated rest and acclimatization hikes. Guides carry calibrated pulse oximeters to monitor oxygen saturation twice daily, first-aid supplies, and coordinate immediate satellite evacuation if needed.",
  },
  {
    question: "What kind of accommodation and food are provided on the trail?",
    answer:
      "Along the trail you stay in the best available locally run mountain teahouses (twin-share heated dining hall rooms, attached baths at lower elevations). Freshly cooked hot meals include Dal Bhat, noodles, soups, pasta, pancakes, and warm drinks.",
  },
  {
    question: "What happens if domestic mountain flights are delayed by weather?",
    answer:
      "Mountain weather around airstrips like Lukla or Jomsom can cause delays. We always recommend keeping 1–2 buffer days at the end of your international flight schedule, and our Thamel operations desk prioritizes rebooking or optional helicopter transfers.",
  },
];

export const DEFAULT_INCLUDE_GROUPS_TEMPLATE: TripServiceGroupDTO[] = [
  {
    id: "inc-accommodation",
    title: "Accommodations",
    icon: "accommodation",
    subtitle: "Hotel stays in Kathmandu & twin-share mountain teahouses",
    items: [
      "Hotel accommodation in Kathmandu with buffet breakfast as per itinerary",
      "Free Wi-Fi in Kathmandu hotel",
      "Best available mountain teahouse / lodge accommodation along the trail",
    ],
  },
  {
    id: "inc-meals",
    title: "Meals During the Trek",
    icon: "meals",
    subtitle: "Freshly prepared hot meals chosen daily from the teahouse menu",
    items: [
      "Daily Breakfast, Lunch & Dinner during the trek with hot tea/coffee",
      "Welcome dinner in Kathmandu with our expedition team",
    ],
  },
  {
    id: "inc-transport",
    title: "Ground Transportation & Domestic Flights",
    icon: "transport",
    subtitle: null,
    items: [
      "International airport pick-up and drop-off by private vehicle",
      "Private vehicle / domestic flight transfers to and from trek start point",
      "All domestic airport taxes and passenger handling",
    ],
  },
  {
    id: "inc-guide",
    title: "Trekking Guide & Porters",
    icon: "guide",
    subtitle: null,
    items: [
      "Licensed, government-certified English-speaking Sherpa trek leader",
      "Strong porters to carry main duffel baggage (1 porter per 2 trekkers)",
      "Guide and porter salaries, meals, lodging, transport, and insurance covered",
    ],
  },
  {
    id: "inc-equipment",
    title: "Equipment for the Trek",
    icon: "equipment",
    subtitle: null,
    items: [
      "Complimentary water-resistant trekking duffel bag",
      "Warm down jacket and sleeping bag provided on loan for the trek",
      "Route map and Nepal Frontier Trek souvenir",
    ],
  },
  {
    id: "inc-permits",
    title: "Permits & Company Support",
    icon: "support",
    subtitle: null,
    items: [
      "All required trekking permits, TIMS card, and National Park / Conservation entry fees",
      "24/7 emergency coordination, pre-trip briefing, and medical first-aid kit with pulse oximeter",
    ],
  },
];

export const DEFAULT_EXCLUDE_GROUPS_TEMPLATE: TripServiceGroupDTO[] = [
  {
    id: "exc-drinks",
    title: "Drinks & Trail Extras",
    icon: "meals",
    subtitle: null,
    items: [
      "Hard and soft drinks, espresso coffee, and bottled beverages",
      "Hot showers, battery charging, and Wi-Fi at higher mountain teahouses",
    ],
  },
  {
    id: "exc-ktm",
    title: "Accommodation & Meals in Kathmandu",
    icon: "accommodation",
    subtitle: null,
    items: [
      "Lunch and dinner while staying in Kathmandu",
      "Extra hotel nights caused by early return, late departure, or flight weather delays",
    ],
  },
  {
    id: "exc-travel",
    title: "International Travel & Insurance",
    icon: "permits",
    subtitle: null,
    items: [
      "International airfare to and from Kathmandu",
      "Nepal entry visa fees (issued on arrival)",
      "Travel and high-altitude emergency helicopter evacuation insurance (mandatory)",
    ],
  },
  {
    id: "exc-personal",
    title: "Personal Expenses & Gratuities",
    icon: "support",
    subtitle: null,
    items: [
      "Personal trekking gear, snacks, and souvenirs",
      "Tips and gratuities for guides, assistant guides, and porters",
    ],
  },
];

export const WHY_CHOOSE_PRESET: {
  label: string;
  title: string;
  style: TripCustomSectionStyle;
  placement: TripCustomSectionPlacement;
  content: string;
} = {
  label: "Why Choose This Trek?",
  title: "Why Choose This Trek?",
  style: "callout",
  placement: "overview",
  content:
    "Led directly from our Kathmandu operations desk, Nepal Frontier Trek delivers high-altitude treks built around safety, authentic hospitality, and transparent local pricing.\n\n- **Licensed Sherpa & Alpine Leaders:** Government-certified English-speaking guides with deep regional route mastery.\n- **Acclimatization-First Scheduling:** Built-in rest days, steady daily pacing, and twice-daily pulse-oximeter checks.\n- **Transparent All-Inclusive Permits & Logistics:** Every national park fee, conservation permit, flight/transfer, and teahouse meal handled with zero hidden costs.\n- **Small Groups & Custom Flexibility:** Guaranteed small-group departures capped for personal attention, plus private dates tailored to your calendar.",
};

export const KNOW_BEFORE_YOU_GO_PRESETS: {
  topicKey: EssentialGuideTopicKey;
  label: string;
  title: string;
  content: string;
}[] = [
  {
    topicKey: "difficulty",
    label: "Difficulty",
    title: "Difficulty & Physical Preparation",
    content:
      "You do not need technical mountaineering experience for standard Himalayan teahouse trails, though good aerobic stamina makes daily uphill sections far more enjoyable.\n\n## Trail Effort & Walking Hours\n\nExpect **5 to 7 hours of walking** per day over stone staircases, suspended footbridges, and alpine moraine trails.\n\n## 6–8 Week Conditioning Plan\n\n- Complete **45–60 minutes of cardio** (hill walks, stair climbing, cycling, or running) 3–4 times weekly\n- Practice weekend hikes carrying a **5–6 kg daypack** to break in your waterproof trekking boots",
  },
  {
    topicKey: "best-time",
    label: "Best Time",
    title: "Best Time to Trek",
    content:
      "Spring (March–May) and autumn (September–November) offer the clearest mountain views and most comfortable daytime trail temperatures.\n\n## Spring (March to May)\n\nWarming valley temperatures bring bright morning skies and blooming rhododendron forests along lower ridges, while **April and May** offer reliable high-pass weather.\n\n## Autumn (September to November)\n\nPost-monsoon air leaves Himalayan horizons razor sharp with mild days and crisp starry nights. Early booking for teahouses and domestic flights is advised.",
  },
  {
    topicKey: "accommodation",
    label: "Accommodation",
    title: "Accommodation in Kathmandu & on the Trail",
    content:
      "Enjoy comfortable hotel stays in Kathmandu combined with authentic, family-run teahouse lodges along the trekking route.\n\n## Kathmandu Hotel Stays\n\n- Centrally located comfort hotels in Thamel/Kathmandu on twin-share basis with daily buffet breakfast and free Wi-Fi.\n\n## Mountain Teahouses\n\n- Clean twin-share mountain rooms with warm blankets, pillows, and wood- or yak-dung-heated communal dining halls.\n- Attached bathrooms are common at lower villages, transitioning to shared western/squat facilities at higher alpine camps.",
  },
  {
    topicKey: "food-meals",
    label: "Food and Meals",
    title: "Food, Meals & Safe Drinking Water",
    content:
      "Freshly cooked **Breakfast, Lunch & Dinner** ordered daily from local teahouse menus keep you fuelled throughout the trek.\n\n## Trail Menu Staples\n\n- Traditional **Dal Bhat** (unlimited rice, lentils, vegetable curry & pickles), sherpa stew, garlic soup, momos, pasta, noodles, porridge, and eggs\n- Vegetarian, vegan, and basic dietary preferences easily accommodated\n\n## Drinking Water\n\nCarry two 1-litre reusable bottles; safe boiled drinking water is available at every lodge, or purify tap/spring water using filter bottles or chlorine dioxide tablets.",
  },
  {
    topicKey: "transportation",
    label: "Transportation",
    title: "Transportation & Trailhead Logistics",
    content:
      "Nepal Frontier Trek coordinates every airport transfer, scenic domestic mountain flight, and private trailhead drive.\n\n## Arrival & Trailhead Transfers\n\n- Private vehicle pick-up and drop-off at Tribhuvan International Airport, Kathmandu\n- Scheduled domestic flights (Kathmandu/Manthali–Lukla or Pokhara–Jomsom) or private 4WD/tourist vehicles depending on the route\n\nWe recommend keeping **1 to 2 flexible buffer days** in Kathmandu for mountain-flight itineraries.",
  },
  {
    topicKey: "permits",
    label: "Permits",
    title: "Trekking Permits & Entry Fees",
    content:
      "All mandatory national park, conservation area, rural municipality, and restricted-area permits are processed in advance by our Kathmandu office.\n\n## Required Paperwork\n\n- Original passport with at least **6 months remaining validity** and Nepal tourist visa\n- 2 recent passport-sized photographs\n- High-altitude travel & emergency evacuation insurance certificate\n\nAll listed permit fees are transparently included in your package cost.",
  },
  {
    topicKey: "altitude-sickness",
    label: "Altitude Sickness",
    title: "Altitude Sickness & Acclimatization",
    content:
      "Gradual ascent is the safest way to enjoy high-altitude Himalayan passes without rushing your body.\n\n## Our Acclimatization Protocol\n\n- Scheduled rest days with short **\"climb high, sleep low\"** ridge walks\n- Unhurried trekking pace with generous hydration stops (**3 to 4 litres of fluids daily**)\n- Immediate communication with your guide if mild headache, dizziness, or appetite loss occurs",
  },
  {
    topicKey: "safety",
    label: "Safety",
    title: "Safety, Guides & Emergency Evacuation",
    content:
      "Your wellbeing on the trail is overseen by experienced local Sherpa leaders backed by our 24/7 Thamel operations team.\n\n## Safety Measures on Every Departure\n\n- Twice-daily **pulse oximeter** oxygen saturation and heart-rate monitoring\n- Comprehensive wilderness first-aid medical kit carried by your guide\n- Compulsory high-altitude **helicopter rescue coordination** linked directly to your travel insurance policy",
  },
];

export function slugifyClient(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}
