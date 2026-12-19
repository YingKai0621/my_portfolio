import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { FoundationHeader } from "@/components/navigation/foundation-header";
import { ProjectCaseStudy } from "@/components/sections/project-case-study";
import { JsonLd } from "@/components/system/json-ld";
import { getProject, projects } from "@/content/projects";
import { routing } from "@/i18n/routing";
import type { AppLocale } from "@/i18n/routing";
import {
  absoluteSiteUrl,
  localizedAlternates,
  localizedPath,
  OWNER_NAME,
} from "@/lib/site-metadata";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => projects.map(({ slug }) => ({ locale, slug })));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!project || !routing.locales.includes(locale as (typeof routing.locales)[number])) notFound();
  const t = await getTranslations({ locale, namespace: "Projects" });
  const appLocale = locale as AppLocale;
  const title = t(`items.${project.key}.title`);
  const description = t(`items.${project.key}.summary`);
  const socialImage = {
    url: `/${appLocale}/opengraph-image`,
    alt: `${title} — ${appLocale === "vi" ? "Lương Khương Duy" : OWNER_NAME}`,
    width: 1200,
    height: 630,
  };

  return {
    title,
    description,
    alternates: localizedAlternates(appLocale, `/projects/${project.slug}`),
    openGraph: {
      type: "article",
      url: localizedPath(appLocale, `/projects/${project.slug}`),
      title,
      description,
      locale: appLocale === "vi" ? "vi_VN" : "en_US",
      alternateLocale: appLocale === "vi" ? ["en_US"] : ["vi_VN"],
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [socialImage],
    },
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  if (!routing.locales.includes(locale as AppLocale)) notFound();

  const appLocale = locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "Projects" });
  const projectPath = localizedPath(appLocale, `/projects/${project.slug}`);
  const projectJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    ...(absoluteSiteUrl(projectPath) ? { url: absoluteSiteUrl(projectPath) } : {}),
    name: t(`items.${project.key}.title`),
    description: t(`items.${project.key}.summary`),
    inLanguage: appLocale,
    author: {
      "@type": "Person",
      name: OWNER_NAME,
    },
    keywords: project.technologies,
  };

  return (
    <>
      <JsonLd id="project-structured-data" value={projectJsonLd} />
      <FoundationHeader />
      <main id="main-content">
        <ProjectCaseStudy project={project} />
      </main>
    </>
  );
}
