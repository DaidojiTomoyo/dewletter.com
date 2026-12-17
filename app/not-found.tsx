import { TransitionLink } from "@/components/site/TransitionLink";
import { SITE } from "@/lib/site";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-bg px-6 py-24 text-center text-ink">
      <div className="max-w-md">
        <div className="voice-chrome text-dim">404 {"//"} {SITE.domain}</div>
        <h1 className="voice-display mt-3 text-6xl text-ink sm:text-7xl">
          ROOM NOT FOUND
        </h1>
        <div className="mt-8 flex items-center justify-center gap-6 border-t border-line pt-6">
          <TransitionLink
            href="/zh"
            className="voice-serif border-b border-ink pb-0.5 text-base text-ink transition-opacity hover:opacity-70"
          >
            返回展厅
          </TransitionLink>
          <TransitionLink
            href="/en"
            className="voice-serif border-b border-line-strong pb-0.5 text-base text-dim transition-colors hover:text-ink"
          >
            Enter Gallery (EN)
          </TransitionLink>
        </div>
      </div>
    </main>
  );
}
