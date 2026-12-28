import { Tree3D } from "@/components/about/Tree3D";
import { EdgeBlur } from "@/components/gallery/EdgeBlur";
import { PROJECTS, SITE } from "@/lib/site";

export const metadata = { title: "About" };

export default function About() {
  return (
    <main>
      <Tree3D />
      <EdgeBlur />
      <div className="pointer-events-none fixed inset-x-0 bottom-14 z-20 flex flex-col items-center text-center">
        <p className="font-sans text-[14px] font-medium">{SITE.name}</p>
        <div className="t pointer-events-auto mt-1.5 flex items-center justify-center gap-3 text-mute">
          <a
            href={PROJECTS.scenery.url}
            target="_blank"
            rel="noreferrer"
            className="u transition-colors hover:text-ink"
            data-cursor=""
          >
            {PROJECTS.scenery.name} ↗
          </a>
          <span aria-hidden className="opacity-40">
            ·
          </span>
          <a
            href={PROJECTS.christmas.url}
            target="_blank"
            rel="noreferrer"
            className="u transition-colors hover:text-ink"
            data-cursor=""
          >
            {PROJECTS.christmas.name} ↗
          </a>
        </div>
      </div>
    </main>
  );
}
