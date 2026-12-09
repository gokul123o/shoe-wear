import { BRAND_CONFIG } from '../../config/brand';

interface BrandLogoProps {
  className?: string;
}

/**
 * Geometric Taperedx speed-wing "TX" monogram + italic wordmark.
 */
export function BrandLogo({ className = '' }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 group ${className}`}>
      <svg
        width="30"
        height="22"
        viewBox="0 0 34 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-white transition-transform duration-300 group-hover:scale-105"
        aria-hidden="true"
      >
        {/* Top tapered speed bar */}
        <path d="M4 3H31L28.5 7.5H18.5L13.5 21H8.2L13.2 7.5H2L4 3Z" fill="currentColor" />
        {/* Intersecting dynamic X slash */}
        <path d="M21 10.5L26 21H20.8L17.8 14.2L21 10.5Z" fill="currentColor" fillOpacity="0.72" />
      </svg>
      <span className="text-lg sm:text-xl font-extrabold tracking-[0.12em] italic text-white">
        {BRAND_CONFIG.name}
      </span>
    </span>
  );
}
