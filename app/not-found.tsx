import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SakuraMark } from "@/components/site/SakuraMark";
import { SITE } from "@/lib/site";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-24 text-center">
      <div className="atelier-surface max-w-[440px] rounded-2xl px-8 py-12 sm:px-12">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-accent-border bg-accent-soft text-accent">
          <SakuraMark className="h-4 w-4" />
        </div>
        <div className="tabular-mono mt-6 text-[10.5px] tracking-[0.26em] text-gold uppercase">
          404 · {SITE.domain}
        </div>
        <h1 className="font-display sakura-title mt-3 text-4xl font-medium tracking-[-0.02em] sm:text-5xl">
          Page Not Found
        </h1>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/zh"
            className="inline-flex items-center gap-2 rounded-full bg-cta px-5 py-2.5 text-xs font-medium tracking-[0.06em] text-cta-fg transition-colors hover:bg-cta-hover"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>返回首页</span>
          </Link>
          <Link
            href="/en"
            className="atelier-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium tracking-[0.06em] text-fg transition-colors hover:border-accent-border hover:text-accent"
          >
            <span>Home (EN)</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
