interface BrandMonogramProps {
  className?: string;
}

export function BrandMonogram({ className = 'w-7 h-7' }: BrandMonogramProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="32" height="32" rx="2" stroke="#D4AF37" strokeWidth="1.2" strokeOpacity="0.65" />
      <path
        d="M11 28V12.5L18 7L25 12.5V28"
        stroke="#F5C77A"
        strokeWidth="1.5"
        strokeLinejoin="miter"
      />
      <path d="M15 28V15L18 12.6L21 15V28" stroke="#D4AF37" strokeWidth="1.15" />
      <line x1="9" y1="28" x2="27" y2="28" stroke="#F5C77A" strokeWidth="1.35" />
    </svg>
  );
}
