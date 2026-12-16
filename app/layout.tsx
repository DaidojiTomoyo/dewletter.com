import type { ReactNode } from "react";
import {
  Cormorant_Garamond,
  Geist,
  Geist_Mono,
  Instrument_Serif,
} from "next/font/google";
import "@/app/globals.css";
import { SiteExperienceProvider } from "@/components/site/SiteExperienceContext";
import { PersistentSakuraBackdrop } from "@/components/scene/PersistentSakuraBackdrop";
import { SmoothScrollProvider } from "@/components/site/SmoothScrollProvider";
import { MagneticCursor } from "@/components/site/MagneticCursor";
import { IntroCurtain } from "@/components/site/IntroCurtain";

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

const BOOT_INIT_SCRIPT = `(function(){try{var p=location.pathname;if(p==="/en"||p.indexOf("/en/")===0){document.documentElement.lang="en";}if(localStorage.getItem("dewletter-sakura-mode")==="dawn"){document.documentElement.setAttribute("data-atmosphere","dawn");}var r=window.matchMedia("(prefers-reduced-motion: reduce)").matches;var f=new URLSearchParams(location.search).get("intro")==="1";var s=sessionStorage.getItem("dewletter-intro-seen")==="1";if(!r&&(f||!s)){document.documentElement.setAttribute("data-intro-pending","1");}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="zh"
      suppressHydrationWarning
      className={`${cormorant.variable} ${instrumentSerif.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full bg-stage text-fg">
        <SiteExperienceProvider>
          <IntroCurtain />
          <PersistentSakuraBackdrop />
          <SmoothScrollProvider>
            <MagneticCursor />
            <div className="relative z-20">{children}</div>
          </SmoothScrollProvider>
        </SiteExperienceProvider>
      </body>
    </html>
  );
}
