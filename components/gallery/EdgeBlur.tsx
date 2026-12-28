/** Soft blur that grows toward the screen edges, plus a faint fade under header/footer. */
export function EdgeBlur() {
  const mask = "radial-gradient(ellipse 75% 70% at 50% 50%, transparent 55%, #000 100%)";
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          backdropFilter: "blur(7px)",
          WebkitBackdropFilter: "blur(7px)",
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      />
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-20 h-20 bg-gradient-to-b from-paper/80 to-transparent" />
      <div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-16 bg-gradient-to-t from-paper/80 to-transparent" />
    </>
  );
}
