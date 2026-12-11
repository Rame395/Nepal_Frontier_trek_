export interface Objective {
  id: string;
  name: string;
  region: string;
  permit: string;
  band: "8,000m Band" | "7,000m Band" | "6,000m Band";
  bandType: "death-zone" | "high-alpine" | "acclimatization";
  elevation: number; // meters
  elevationFt: string;
  season: string;
  seasonSub: string;
  route: string;
  specs: string;
  guideRatio: string;
  guideSpecs: string;
  image?: string;
  icon?: string;
}

export const EXPEDITION_OBJECTIVES: Objective[] = [
  {
    id: "manaslu",
    name: "Manaslu",
    region: "Gorkha Massif",
    permit: "Permit: NMA Tier A Restricted",
    band: "8,000m Band",
    bandType: "death-zone",
    elevation: 8163,
    elevationFt: "26,781 ft",
    season: "Sep to Oct",
    seasonSub: "Post-Monsoon Stable",
    route: "Northeast Face",
    specs: "Grade IV / Sustained snow slopes, crevasse mazes C1 to C3",
    guideRatio: "1:1 Ratio",
    guideSpecs: "IFMGA Lead + O₂ Cylinders (4x)",
    image: "/images/trips/manaslu.jpg",
  },
  {
    id: "ama-dablam",
    name: "Ama Dablam",
    region: "Khumbu Valley",
    permit: "Permit: Sagarmatha National Park",
    band: "6,000m Band",
    bandType: "high-alpine",
    elevation: 6812,
    elevationFt: "22,349 ft",
    season: "Oct to Nov",
    seasonSub: "Autumn Window",
    route: "Southwest Ridge",
    specs: "Grade V / Mixed 5.7 Rock, 80° Ice Dablam headwall",
    guideRatio: "1:1 Ratio",
    guideSpecs: "Technical Sherpa + Camp 2 High Bivouac",
    image: "/images/trips/hero-ama-dablam.jpg",
  },
  {
    id: "baruntse",
    name: "Baruntse",
    region: "Makalu Barun Region",
    permit: "Permit: Wilderness Peak Entry",
    band: "7,000m Band",
    bandType: "high-alpine",
    elevation: 7129,
    elevationFt: "23,389 ft",
    season: "Apr to May",
    seasonSub: "Pre-Monsoon Thermal",
    route: "Southeast Ridge",
    specs: "Grade IV / Knife-edge wind cornices, icefall navigation",
    guideRatio: "1:1 Ratio",
    guideSpecs: "Full Expedition Sherpa Support",
    icon: "landscape",
  },
  {
    id: "mera-peak",
    name: "Mera Peak",
    region: "Hinku Valley",
    permit: "Permit: NMA Group B",
    band: "6,000m Band",
    bandType: "acclimatization",
    elevation: 6476,
    elevationFt: "21,247 ft",
    season: "Oct to Apr",
    seasonSub: "Extended Autumn/Spring",
    route: "Standard Route",
    specs: "Grade II / Moderate non-technical glacier crossing, high altitude ramp",
    guideRatio: "1:2 Ratio",
    guideSpecs: "Glacier Guide + High Camp Cook",
    image: "/images/trips/peak.jpg",
  },
  {
    id: "island-peak",
    name: "Island Peak",
    region: "Chhukung Glacier",
    permit: "Permit: Imja Valley Climber Pass",
    band: "6,000m Band",
    bandType: "acclimatization",
    elevation: 6189,
    elevationFt: "20,305 ft",
    season: "Mar to May",
    seasonSub: "Spring Acclimatization",
    route: "Imja Tse Glacier",
    specs: "Grade II+ / Rock scramble to 45° summit headwall ice fixed rope",
    guideRatio: "1:2 Ratio",
    guideSpecs: "NMA Certified Alpine Guide",
    icon: "downhill_skiing",
  },
  {
    id: "lobuche-east",
    name: "Lobuche East",
    region: "Everest Highway",
    permit: "Permit: Khumbu Pasang Lhamu",
    band: "6,000m Band",
    bandType: "acclimatization",
    elevation: 6119,
    elevationFt: "20,075 ft",
    season: "Apr to May",
    seasonSub: "Spring Window",
    route: "South Ridge",
    specs: "Grade III / Dark slab climbing, exposed knife-edge snow ridge",
    guideRatio: "1:2 Ratio",
    guideSpecs: "Lead Climbing Guide",
    icon: "filter_hdr",
  },
];
