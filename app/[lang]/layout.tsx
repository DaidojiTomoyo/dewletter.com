import type { ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Cormorant_Garamond,
  Geist,
  Geist_Mono,
  Instrument_Serif,
} from "next/font/google";
import "@/app/globals.css";
import { SmoothScrollProvider } from "@/components/site/SmoothScrollProvider";
import { MagneticCursor } from "@/components/site/MagneticCursor";
import { IntroCurtain } from "@/components/site/IntroCurtain";
import { getDictionary, isLocale, LOCALES } from "@/lib/i18n";
import { SITE } from "@/lib/site";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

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

const BOOT_INIT_SCRIPT = `(function(){try{if(localStorage.getItem("dewletter-sakura-mode")==="dawn"){document.documentElement.setAttribute("data-atmosphere","dawn");}var r=window.matchMedia("(prefers-reduced-motion: reduce)").matches;var f=new URLSearchParams(location.search).get("intro")==="1";var s=sessionStorage.getItem("dewletter-intro-seen")==="1";if(!r&&(f||!s)){document.documentElement.setAttribute("data-intro-pending","1");}}catch(e){}})();`;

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
    <html
      lang={lang}
      suppressHydrationWarning
      className={`${cormorant.variable} ${instrumentSerif.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full">
        <IntroCurtain />
        <SmoothScrollProvider>
          <MagneticCursor />
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
