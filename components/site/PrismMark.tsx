interface PrismMarkProps {
  className?: string;
}

/**
 * Minimal architectural monograph monogram for Daidoji Tomoyo
 */
export function PrismMark({ className = "h-5 w-5" }: PrismMarkProps) {
  return (
    <svg
      viewBox="0 0 28 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="0.75"
        y="0.75"
        width="26.5"
        height="22.5"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M6.5 6H14C17.59 6 20.5 8.686 20.5 12C20.5 15.314 17.59 18 14 18H6.5V6Z"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <line
        x1="10.8"
        y1="6"
        x2="10.8"
        y2="18"
        stroke="currentColor"
        strokeWidth="1.1"
      />
    </svg>
  );
}
