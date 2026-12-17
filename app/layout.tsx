import type { ReactNode } from "react";
import { Geist, Geist_Mono, Newsreader, Oswald } from "next/font/google";
import "@/app/globals.css";
import { SiteExperienceProvider } from "@/components/site/SiteExperienceContext";
import { RouteTransitionProvider } from "@/components/site/RouteTransitionProvider";
import { SmoothScrollProvider } from "@/components/site/SmoothScrollProvider";
import { BootPreloader } from "@/components/site/BootPreloader";

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500"],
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

const BOOT_INIT_SCRIPT = `(function(){try{var p=location.pathname;if(p==="/en"||p.indexOf("/en/")===0){document.documentElement.lang="en";}if(localStorage.getItem("dewletter-gallery-theme")==="light"){document.documentElement.setAttribute("data-theme","light");}var r=window.matchMedia("(prefers-reduced-motion: reduce)").matches;var f=new URLSearchParams(location.search).get("intro")==="1";var s=sessionStorage.getItem("dewletter-gallery-boot")==="1";if(!r&&(f||!s)){document.documentElement.setAttribute("data-booting","1");}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="zh"
      suppressHydrationWarning
      className={`${oswald.variable} ${newsreader.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full bg-bg text-ink">
        <SiteExperienceProvider>
          <BootPreloader />
          <div aria-hidden="true" className="archival-grain fixed inset-0 z-50" />
          <SmoothScrollProvider>
            <RouteTransitionProvider>
              <div className="relative z-10">{children}</div>
            </RouteTransitionProvider>
          </SmoothScrollProvider>
        </SiteExperienceProvider>
      </body>
    </html>
  );
}
