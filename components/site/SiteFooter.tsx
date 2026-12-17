"use client";

import { TransitionLink } from "@/components/site/TransitionLink";
import type { Locale, SiteDictionary } from "@/lib/i18n";
import { getCurrentYear, SITE } from "@/lib/site";

interface SiteFooterProps {
  locale: Locale;
  dict: SiteDictionary;
}

export function SiteFooter({ locale, dict }: SiteFooterProps) {
  const year = getCurrentYear();
  const copy = dict.footer;

  return (
    <footer className="border-t border-line bg-bg px-[var(--edge)] py-7 text-sm text-dim">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
        <div className="voice-serif text-[15px] text-dim">
          © {year} {copy.rights}
        </div>

        <div className="voice-serif flex flex-wrap items-center gap-6 text-[15px] text-ink">
          <TransitionLink
            href={`/${locale}`}
            className="underline decoration-line-strong underline-offset-4 transition-opacity hover:opacity-70"
          >
            {copy.indexLink}
          </TransitionLink>
          <TransitionLink
            href={`/${locale}/projects`}
            className="underline decoration-line-strong underline-offset-4 transition-opacity hover:opacity-70"
          >
            {copy.worksLink}
          </TransitionLink>
          <TransitionLink
            href={`/${locale}/about`}
            className="underline decoration-line-strong underline-offset-4 transition-opacity hover:opacity-70"
          >
            {copy.infoLink}
          </TransitionLink>
        </div>

        <div className="flex items-center gap-5 md:justify-end">
          <a
            href={SITE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="voice-serif text-[15px] text-ink underline decoration-line-strong underline-offset-4 transition-opacity hover:opacity-70"
          >
            GitHub
          </a>
          <a
            href={SITE.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="voice-serif text-[15px] text-dim underline decoration-line underline-offset-4 transition-colors hover:text-ink"
          >
            {SITE.domain}
          </a>
        </div>
      </div>
    </footer>
  );
}
