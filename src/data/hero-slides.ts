export interface HeroSlide {
  id: string;
  /** Path under /public/images/ (clear-sky landscape 16:9 recommended) */
  image: string;
  /** Optional portrait/9:16 photo for mobile screens so peaks aren't cropped */
  mobileImage?: string;
  alt: string;
  region: string;
  objectPosition?: string;
  mobileObjectPosition?: string;
  /** Set to "dark" for dusk/twilight sky photos so headline text adapts cleanly */
  skyTone?: "light" | "dark";
}

/**
 * Editable Auto-Switching Hero Slides for Nepal Frontier Trek.
 *
 * To add, reorder, or swap hero photos:
 * 1. Place clear-sky landscape Himalayan photos (1600x900 or larger) in /public/images/hero/.
 * 2. Optionally provide a 9:16 `mobileImage` for mobile portrait screens.
 * 3. Update or append entries below — the crossfade slideshow and drifting cloud layers
 *    automatically apply across all slides.
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "everest-khumbu-dawn",
    image: "/images/hero/hero-everest-dawn.jpg",
    mobileImage: "/images/hero/hero-everest-dawn-mobile.jpg",
    alt: "Ama Dablam and the Everest Khumbu Himalaya catching golden morning light under clear alpine sky",
    region: "Everest & Khumbu",
    objectPosition: "object-center",
    mobileObjectPosition: "object-bottom",
    skyTone: "light",
  },
  {
    id: "himalayan-cloud-sea",
    image: "/images/booking/everest-snow-range.jpg",
    mobileImage: "/images/hero/hero-himalaya-sunrise-mobile.jpg",
    alt: "High Himalayan granite peaks glowing at sunrise above a sea of valley clouds",
    region: "High Himalaya",
    objectPosition: "object-center",
    mobileObjectPosition: "object-bottom",
    skyTone: "light",
  },
];
