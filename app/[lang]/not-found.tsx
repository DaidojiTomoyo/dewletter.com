import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SITE } from "@/lib/site";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-stage px-6 text-center text-fg">
      <div className="tabular-mono text-xs tracking-[0.2em] text-accent">
        404 · {SITE.domain}
      </div>
      <h1 className="font-display sakura-title mt-4 text-4xl font-medium sm:text-5xl">
        Page Not Found
      </h1>
      <p className="mt-3 text-sm text-fg-soft">
        {SITE.name} · {SITE.domain}
      </p>
      <div className="mt-8 flex items-center gap-4">
        <Link
          href="/zh"
          className="sakura-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs text-fg transition-colors hover:border-accent-border"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>返回首页</span>
        </Link>
        <Link
          href="/en"
          className="tabular-mono text-xs text-fg-soft transition-colors hover:text-accent"
        >
          Home (EN)
        </Link>
      </div>
    </div>
  );
}
