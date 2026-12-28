import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ViewProvider } from "@/components/ViewContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Cursor } from "@/components/Cursor";
import { MagicCursor } from "@/components/MagicCursor";
import { SITE } from "@/lib/site";

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.brand, template: `%s — ${SITE.brand}` },
  description: `${SITE.brand} — ${SITE.name}`,
  openGraph: { images: ["/gallery/s01-westlake-moon.webp"] },
};

export const viewport: Viewport = { themeColor: "#0a0a09" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" className={`${instrument.variable} ${jetbrains.variable}`}>
      <body>
        <ViewProvider>
          <Header />
          {children}
          <Footer />
          <Cursor />
          <MagicCursor />
        </ViewProvider>
      </body>
    </html>
  );
}
