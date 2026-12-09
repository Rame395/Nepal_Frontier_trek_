import type { Metadata } from "next";
import { Hero } from "@/components/hero/Hero";
import FeaturedRegionsAndPackages from "@/components/home/FeaturedRegionsAndPackages";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import AssociatedPartners from "@/components/AssociatedPartners";
import BestSellingPackagesSection from "@/components/home/BestSellingPackagesSection";
import ReviewsAndGallerySection from "@/components/home/ReviewsAndGallerySection";
import TrailResourcesAndJournal from "@/components/home/TrailResourcesAndJournal";
import {
  getDestinationTaxonomy,
  getHomeReviews,
  getPublishedJournalPosts,
  getPublishedTrips,
  getSiteSettings,
} from "@/lib/data";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/", {
    title:
      "Nepal Frontier Trek | Himalayan Trekking, Peak Climbing & Expeditions in Nepal",
    description:
      "Kathmandu-based Himalayan trekking operator leading small-group treks across Everest, Annapurna, Manaslu, Langtang, Tibet, and Bhutan with licensed local guides.",
  });
}

export default async function HomePage() {
  const [allTrips, homeReviews, taxonomy, journalPosts, settings] =
    await Promise.all([
      getPublishedTrips(),
      getHomeReviews(),
      getDestinationTaxonomy(),
      getPublishedJournalPosts(),
      getSiteSettings(),
    ]);

  const heroTrips = allTrips.map((t) => ({
    slug: t.slug,
    name: t.name,
    days: t.days,
    seasonMonths: t.seasonMonths,
    altitudes: t.itinerary.map((d) => d.altitude),
    cardImage: t.gallery.find((img) => img && img !== t.image) ?? t.image,
  }));

  return (
    <div className="flex flex-col w-full relative overflow-x-clip">
      {/* 1. Hero Section */}
      <Hero slides={settings.heroSlides} trips={heroTrips} />

      <div className="relative bg-[#fcfbf9]">
        {/* 2. Featured Trekking Regions & Packages */}
        <FeaturedRegionsAndPackages
          trips={allTrips}
          regions={taxonomy.regions}
        />

        {/* 4. Why Trek With Us & Safety Trust Signals */}
        <WhyChooseUs />

        {/* 4b. Official Partnerships & Accreditations */}
        <AssociatedPartners variant="light" />

        {/* 5. Our Best-Selling Packages */}
        <BestSellingPackagesSection trips={allTrips} />

        {/* 6. Trekker Reviews & Visual Gallery */}
        <ReviewsAndGallerySection
          reviews={homeReviews}
          tripOptions={allTrips.map((t) => ({ id: t.id, name: t.name }))}
        />

        {/* 6. Helpful Trail Resources & Blog Highlights */}
        <TrailResourcesAndJournal posts={journalPosts} />
      </div>
    </div>
  );
}
