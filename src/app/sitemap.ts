import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://dock-audit.vercel.app";
  const routes = [
    "",
    "/app",
    "/pricing",
    "/tools/dim-weight-calculator",
    "/tools/dispute-letter-generator",
    "/guides/shipbob-invoice-audit-checklist",
    "/guides/fedex-ups-dim-weight-errors",
    "/guides/3pl-contract-red-flags",
    "/terms",
    "/privacy",
    "/refund-policy",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}
