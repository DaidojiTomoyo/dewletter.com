export default function LocaleLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-dvh w-full flex-col items-center justify-center gap-3 bg-bg px-6"
    >
      <div className="h-px w-44 overflow-hidden bg-line">
        <div className="hairline-sweep-bar h-full w-1/2 bg-ink" />
      </div>
      <span className="voice-chrome text-[10px] text-dim">LOADING ROOM</span>
    </div>
  );
}
