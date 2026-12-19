import type { AppLocale } from "@/i18n/routing";

export const OWNER_NAME = "Luong Khuong Duy";
export const GITHUB_URL = "https://github.com/YingKai0621";
export const LINKEDIN_URL = "https://linkedin.com/in/duy-luong-909281356/";

function configuredSiteUrl() {
  const value = process.env.SITE_URL?.trim();
  if (!value) return null;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("SITE_URL must be an absolute http(s) URL.");
  }

  if ((url.protocol !== "http:" && url.protocol !== "https:") || url.username || url.password) {
    throw new Error("SITE_URL must use http(s) and must not contain credentials.");
  }

  url.pathname = "/";
  url.search = "";
  url.hash = "";
  return url;
}

export function getSiteUrl() {
  return configuredSiteUrl();
}

export function absoluteSiteUrl(pathname: string) {
  const siteUrl = getSiteUrl();
  return siteUrl ? new URL(pathname, siteUrl).href : undefined;
}

export function localizedPath(locale: AppLocale, pathname = "") {
  const suffix = pathname.startsWith("/") || pathname.length === 0
    ? pathname
    : `/${pathname}`;
  return `/${locale}${suffix}`;
}

export function localizedAlternates(locale: AppLocale, pathname = "") {
  const currentPath = localizedPath(locale, pathname);
  return {
    canonical: currentPath,
    languages: {
      en: localizedPath("en", pathname),
      vi: localizedPath("vi", pathname),
      "x-default": localizedPath("en", pathname),
    },
  };
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function personJsonLd({
  locale,
  description,
}: {
  locale: AppLocale;
  description: string;
}) {
  const homeUrl = absoluteSiteUrl(localizedPath(locale));
  const personId = homeUrl ? `${homeUrl}#person` : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    ...(personId ? { "@id": personId, url: homeUrl } : {}),
    name: OWNER_NAME,
    alternateName: "Lương Khương Duy",
    description,
    jobTitle: locale === "vi"
      ? ["Sinh viên Kỹ thuật phần mềm", "Lập trình viên Java Backend"]
      : ["Software Engineering Student", "Java Backend Developer"],
    affiliation: {
      "@type": "CollegeOrUniversity",
      name: "FPT University",
    },
    knowsAbout: [
      "Java",
      "Spring Boot",
      "Backend development",
      "Software engineering",
      "PostgreSQL",
      "SQL Server",
      "Redis",
      "React",
      "LLM robustness research",
    ],
    sameAs: [GITHUB_URL, LINKEDIN_URL],
  };
}

export function websiteJsonLd(locale: AppLocale) {
  const siteUrl = getSiteUrl();
  if (!siteUrl) return null;

  const homeUrl = new URL(localizedPath(locale), siteUrl).href;
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl.href}#website`,
    url: siteUrl.href,
    name: `${OWNER_NAME} · Software Engineering Portfolio`,
    inLanguage: ["en", "vi"],
    author: {
      "@id": `${homeUrl}#person`,
    },
  };
}
