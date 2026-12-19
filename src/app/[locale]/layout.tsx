import type { Metadata } from "next";
import {
  Be_Vietnam_Pro,
  Cormorant_Garamond,
  JetBrains_Mono,
  Space_Grotesk,
} from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";

import { JsonLd } from "@/components/system/json-ld";
import { routing } from "@/i18n/routing";
import type { AppLocale } from "@/i18n/routing";
import {
  getSiteUrl,
  localizedAlternates,
  OWNER_NAME,
  personJsonLd,
  websiteJsonLd,
} from "@/lib/site-metadata";
import { cn } from "@/lib/utils";

import "../globals.css";

const bodyFont = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-be-vietnam-pro",
});

const displayFont = Space_Grotesk({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-space-grotesk",
});

const editorialFont = Cormorant_Garamond({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-cormorant-garamond",
});

const monoFont = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-jetbrains-mono",
});

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const appLocale = locale as AppLocale;
  const siteUrl = getSiteUrl();
  const isVietnamese = appLocale === "vi";

  return {
    ...(siteUrl ? { metadataBase: siteUrl } : {}),
    applicationName: `${OWNER_NAME} Portfolio`,
    title: {
      default: t("title"),
      template: `%s · ${isVietnamese ? "Lương Khương Duy" : OWNER_NAME}`,
    },
    description: t("description"),
    alternates: localizedAlternates(appLocale),
    authors: [{ name: OWNER_NAME }],
    creator: OWNER_NAME,
    category: "technology",
    formatDetection: {
      address: false,
      email: false,
      telephone: false,
    },
    openGraph: {
      type: "website",
      url: `/${locale}`,
      title: t("title"),
      description: t("description"),
      siteName: `${OWNER_NAME} Portfolio`,
      locale: isVietnamese ? "vi_VN" : "en_US",
      alternateLocale: isVietnamese ? ["en_US"] : ["vi_VN"],
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages();
  const t = await getTranslations("Common");
  const metadata = await getTranslations("Metadata");
  const appLocale = locale as AppLocale;
  const website = websiteJsonLd(appLocale);

  return (
    <html
      className={cn(
        bodyFont.variable,
        displayFont.variable,
        editorialFont.variable,
        monoFont.variable,
      )}
      data-scroll-behavior="smooth"
      lang={locale}
    >
      <body>
        <JsonLd
          id="person-structured-data"
          value={personJsonLd({ locale: appLocale, description: metadata("description") })}
        />
        {website ? <JsonLd id="website-structured-data" value={website} /> : null}
        <NextIntlClientProvider messages={messages}>
          <a className="skip-link" href="#main-content">
            {t("skipToContent")}
          </a>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
