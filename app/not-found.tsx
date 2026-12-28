import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center gap-8 gutter">
      <h1 className="font-serif text-[22vw] italic leading-none tracking-[-0.04em] md:text-[14vw]">404</h1>
      <Link href="/" className="t u" data-cursor="">
        Back
      </Link>
    </main>
  );
}
