import type { Metadata } from "next";
import { Inter, Oswald, Outfit } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import RouteLoadingIndicator from "@/components/RouteLoadingIndicator";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getDestinationTaxonomy,
  getNavSearchDocs,
  getNavTrips,
  getSiteSettings,
} from "@/lib/data";
import {
  absoluteUrl,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  getSiteUrl,
} from "@/lib/seo";
import { Suspense } from "react";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-hero",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = getSiteUrl();
  const ogImage = absoluteUrl(settings.defaultOgImage);

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.defaultMetaTitle,
      template: `%s | ${settings.siteName}`,
    },
    description: settings.defaultMetaDescription,
    keywords: [
      "Himalayan trekking",
      "Nepal expeditions",
      "Everest Base Camp Trek",
      "Manaslu Circuit",
      "Langtang Valley",
      "Alpine Field Journal",
      "Nepal Frontier Trek",
    ],
    openGraph: {
      type: "website",
      siteName: settings.siteName,
      title: settings.defaultMetaTitle,
      description: settings.defaultMetaDescription,
      url: siteUrl,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: settings.siteName,
          type: "image/jpeg",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.defaultMetaTitle,
      description: settings.defaultMetaDescription,
      images: [ogImage],
    },
    other: {
      thumbnail: ogImage,
    },
    verification: {
      ...(settings.googleSiteVerification
        ? { google: settings.googleSiteVerification }
        : {}),
      ...(settings.bingSiteVerification
        ? { other: { "msvalidate.01": settings.bingSiteVerification } }
        : {}),
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, navTrips, taxonomy, searchDocs] = await Promise.all([
    getSiteSettings(),
    getNavTrips(),
    getDestinationTaxonomy(),
    getNavSearchDocs(),
  ]);

  return (
    <html
      lang="en"
      className={`${inter.variable} ${oswald.variable} ${outfit.variable}`}
    >
      <body className="bg-white font-sans text-[#102019] antialiased selection:bg-[#d48817]/20 selection:text-[#0f2e21] min-h-screen flex flex-col">
        <JsonLd data={buildOrganizationJsonLd(settings)} />
        <JsonLd data={buildWebSiteJsonLd(settings)} />
        <Suspense fallback={null}>
          <GoogleAnalytics
            gaMeasurementId={settings.gaMeasurementId}
            gtmContainerId={settings.gtmContainerId}
            facebookPixelId={settings.facebookPixelId}
          />
        </Suspense>
        <Suspense fallback={null}>
          <RouteLoadingIndicator />
        </Suspense>
        <Suspense fallback={null}>
          <Header
            navTrips={navTrips}
            taxonomy={taxonomy}
            searchDocs={searchDocs}
            usdExchangeRate={settings.usdExchangeRate}
            contactPhone={settings.contactPhone}
            contactEmail={settings.contactEmail}
            officeAddress={settings.officeAddress}
          />
        </Suspense>
        <main className="w-full flex-1">{children}</main>
        <Suspense fallback={null}>
          <Footer settings={settings} />
        </Suspense>
        <Suspense fallback={null}>
          <FloatingWhatsApp whatsappNumber={settings.whatsappNumber} />
        </Suspense>
      </body>
    </html>
  );
}
