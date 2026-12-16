import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AboutPageClient } from "@/components/site/AboutPageClient";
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
    title: dict.meta.aboutTitle,
    description: dict.meta.description,
    alternates: {
      canonical: `${SITE.url}/${locale}/about`,
      languages: {
        "zh-CN": `${SITE.url}/zh/about`,
        "en-US": `${SITE.url}/en/about`,
        "x-default": `${SITE.url}/en/about`,
      },
    },
    openGraph: {
      type: "website",
      url: `${SITE.url}/${locale}/about`,
      siteName: SITE.domain,
      title: dict.meta.aboutTitle,
      description: dict.meta.description,
    },
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const dict = getDictionary(lang);

  return <AboutPageClient locale={lang} dict={dict} />;
}
