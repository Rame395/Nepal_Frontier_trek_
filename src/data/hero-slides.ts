export interface HeroSlide {
  id: string;
  /** Path under /public/images/ (clear-sky landscape 16:9 recommended) */
  image: string;
  alt: string;
  region: string;
  objectPosition?: string;
  /** Set to "dark" for dusk/twilight sky photos so headline text adapts cleanly */
  skyTone?: "light" | "dark";
}

/**
 * Editable Auto-Switching Hero Slides for Nepal Frontier Trek.
 *
 * To add, reorder, or swap hero photos:
 * 1. Place clear-sky landscape Himalayan photos (1600x900 or larger) in /public/images/hero/.
 * 2. Update or append entries below — the crossfade slideshow and drifting cloud layers
 *    automatically apply across all slides.
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "everest-khumbu-dawn",
    image: "/images/hero/hero-everest-dawn.jpg",
    alt: "Ama Dablam and the Everest Khumbu Himalaya catching golden morning light under clear alpine sky",
    region: "Everest & Khumbu",
    objectPosition: "object-center",
    skyTone: "light",
  },
  {
    id: "himalayan-cloud-sea",
    image: "/images/booking/everest-snow-range.jpg",
    alt: "High Himalayan granite peaks glowing at sunrise above a sea of valley clouds",
    region: "High Himalaya",
    objectPosition: "object-center",
    skyTone: "light",
  },
];
