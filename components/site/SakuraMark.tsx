export function SakuraMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g transform="translate(12 12)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d="M0 -1.2 C-1.8 -3.6 -2.6 -6.6 -1.2 -8.4 C-0.6 -8.8 -0.2 -8.1 0 -7.3 C0.2 -8.1 0.6 -8.8 1.2 -8.4 C2.6 -6.6 1.8 -3.6 0 -1.2Z"
            fill="currentColor"
            fillOpacity="0.9"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle r="1.4" fill="currentColor" />
      </g>
    </svg>
  );
}
