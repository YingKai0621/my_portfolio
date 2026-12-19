import type { MetadataRoute } from "next";

import { projects } from "@/content/projects";
import { routing } from "@/i18n/routing";
import { getSiteUrl, localizedPath } from "@/lib/site-metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  if (!siteUrl) return [];

  const routes = [
    "",
    ...projects.map((project) => `/projects/${project.slug}`),
  ];

  return routes.flatMap((pathname) =>
    routing.locales.map((locale) => ({
      url: new URL(localizedPath(locale, pathname), siteUrl).href,
      alternates: {
        languages: {
          en: new URL(localizedPath("en", pathname), siteUrl).href,
          vi: new URL(localizedPath("vi", pathname), siteUrl).href,
          "x-default": new URL(localizedPath("en", pathname), siteUrl).href,
        },
      },
    })),
  );
}
