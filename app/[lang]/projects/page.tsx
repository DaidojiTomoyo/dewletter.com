import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectsArchivePage } from "@/components/site/ProjectsArchivePage";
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
    title: dict.meta.projectsTitle,
    description: dict.meta.description,
    alternates: {
      canonical: `${SITE.url}/${locale}/projects`,
      languages: {
        "zh-CN": `${SITE.url}/zh/projects`,
        "en-US": `${SITE.url}/en/projects`,
        "x-default": `${SITE.url}/en/projects`,
      },
    },
    openGraph: {
      type: "website",
      url: `${SITE.url}/${locale}/projects`,
      siteName: SITE.domain,
      title: dict.meta.projectsTitle,
      description: dict.meta.description,
    },
  };
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const dict = getDictionary(lang);

  return <ProjectsArchivePage locale={lang} dict={dict} />;
}
