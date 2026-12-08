import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "anthropic-ai",
  "Google-Extended",
  "Applebot-Extended",
];

const DISALLOW_PRIVATE = [
  "/admin",
  "/api/",
  "/account",
  "/login",
  "/signup",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
];

const AI_ALLOW = [
  "/",
  "/destinations",
  "/treks",
  "/expeditions",
  "/route/",
  "/journal",
  "/guides",
  "/about",
  "/our-team",
  "/booking-policy",
  "/payment-procedure",
  "/contact",
  "/llms.txt",
  "/llms-full.txt",
  "/api/uploads/",
];

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/llms.txt", "/llms-full.txt", "/api/uploads/"],
        disallow: DISALLOW_PRIVATE,
      },
      ...AI_CRAWLERS.map((userAgent) => ({
        userAgent,
        allow: AI_ALLOW,
        disallow: DISALLOW_PRIVATE,
      })),
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
