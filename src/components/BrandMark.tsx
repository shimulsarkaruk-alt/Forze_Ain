interface BrandMarkProps {
  className?: string;
}

/**
 * Minimalist geometric emblem inspired by classical Islamic bookbinding geometry.
 */
export function BrandMark({ className = 'w-7 h-7' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="7"
        y="7"
        width="22"
        height="22"
        stroke="#164E3D"
        strokeWidth="1.4"
      />
      <rect
        x="7"
        y="7"
        width="22"
        height="22"
        transform="rotate(45 18 18)"
        stroke="#A67C37"
        strokeWidth="1.35"
        strokeOpacity="0.9"
      />
      <circle
        cx="18"
        cy="18"
        r="3.25"
        stroke="#164E3D"
        strokeWidth="1.35"
      />
    </svg>
  );
}
