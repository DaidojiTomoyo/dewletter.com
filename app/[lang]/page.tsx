import { notFound } from "next/navigation";
import { HomeScroll3D } from "@/components/scene/HomeScroll3D";
import { getDictionary, isLocale, LOCALES } from "@/lib/i18n";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const dict = getDictionary(lang);

  return <HomeScroll3D locale={lang} dict={dict} />;
}
