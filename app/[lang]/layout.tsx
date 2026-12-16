import type { ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocaleSync } from "@/components/site/LocaleSync";
import { getDictionary, isLocale, LOCALES } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "zh";
  const dict = getDictionary(locale);

  return {
    metadataBase: new URL(SITE.url),
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: {
      canonical: `${SITE.url}/${locale}`,
      languages: {
        "zh-CN": `${SITE.url}/zh`,
        "en-US": `${SITE.url}/en`,
        "x-default": `${SITE.url}/en`,
      },
    },
    openGraph: {
      type: "website",
      url: `${SITE.url}/${locale}`,
      siteName: SITE.domain,
      title: dict.meta.title,
      description: dict.meta.description,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <>
      <LocaleSync locale={lang} />
      {children}
    </>
  );
}
