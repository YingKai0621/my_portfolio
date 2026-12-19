import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/site-metadata";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/*/design-system",
        "/*/recovery-test-internal",
      ],
    },
    ...(siteUrl
      ? {
          host: siteUrl.origin,
          sitemap: new URL("/sitemap.xml", siteUrl).href,
        }
      : {}),
  };
}
