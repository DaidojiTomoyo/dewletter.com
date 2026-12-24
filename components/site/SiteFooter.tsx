"use client";

import { TransitionLink } from "@/components/site/TransitionLink";
import { useSiteExperience } from "@/components/site/SiteExperienceContext";
import type { Locale, SiteDictionary } from "@/lib/i18n";
import { getCurrentYear, SITE } from "@/lib/site";

interface SiteFooterProps {
  locale: Locale;
  dict: SiteDictionary;
}

export function SiteFooter({ locale, dict }: SiteFooterProps) {
  const { openWechat } = useSiteExperience();
  const year = getCurrentYear();
  const copy = dict.footer;

  return (
    <footer className="border-t border-line bg-bg px-[var(--edge)] pt-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] text-sm text-dim">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-2 md:grid-cols-[1fr_auto_1fr] md:gap-4">
        <div className="voice-serif text-[15px] text-dim">
          © {year} {copy.rights}
        </div>

        <div className="voice-serif flex flex-wrap items-center gap-5 text-[15px] text-ink sm:gap-6">
          <TransitionLink
            href={`/${locale}`}
            className="inline-flex min-h-9 items-center underline decoration-line-strong underline-offset-4 transition-opacity hover:opacity-70"
          >
            {copy.indexLink}
          </TransitionLink>
          <TransitionLink
            href={`/${locale}/projects`}
            className="inline-flex min-h-9 items-center underline decoration-line-strong underline-offset-4 transition-opacity hover:opacity-70"
          >
            {copy.worksLink}
          </TransitionLink>
          <TransitionLink
            href={`/${locale}/about`}
            className="inline-flex min-h-9 items-center underline decoration-line-strong underline-offset-4 transition-opacity hover:opacity-70"
          >
            {copy.infoLink}
          </TransitionLink>
        </div>

        <div className="flex flex-wrap items-center gap-5 md:justify-end">
          <button
            type="button"
            onClick={openWechat}
            className="voice-serif inline-flex min-h-9 cursor-pointer items-center text-[15px] text-ink underline decoration-line-strong underline-offset-4 transition-opacity hover:opacity-70"
          >
            {dict.topbar.wechat}
          </button>
          <a
            href={SITE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="voice-serif inline-flex min-h-9 items-center text-[15px] text-ink underline decoration-line-strong underline-offset-4 transition-opacity hover:opacity-70"
          >
            GitHub
          </a>
          <a
            href={SITE.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="voice-serif inline-flex min-h-9 items-center text-[15px] text-dim underline decoration-line underline-offset-4 transition-colors hover:text-ink"
          >
            {SITE.domain}
          </a>
        </div>
      </div>
    </footer>
  );
}
