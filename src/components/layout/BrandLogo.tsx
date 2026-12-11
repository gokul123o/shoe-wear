import { BRAND_CONFIG } from '../../config/brand';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  showTagline?: boolean;
  className?: string;
}

/**
 * Displays the exact uploaded taperedx.in logo image alongside the brand wordmark.
 */
export function BrandLogo({
  variant = 'dark',
  showTagline = false,
  className = '',
}: BrandLogoProps) {
  const isLight = variant === 'light';

  return (
    <span className={`inline-flex items-center gap-2.5 group ${className}`}>
      <img
        src="/images/taperedx-logo.webp"
        alt="taperedx.in logo"
        className={`h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl object-cover shadow-md transition-transform duration-300 group-hover:scale-105 ${
          isLight ? 'ring-1 ring-white/30' : 'ring-1 ring-[#EEEEEE]'
        }`}
      />
      <span className="flex flex-col leading-none">
        <span
          className={`text-base sm:text-lg font-extrabold tracking-tight ${
            isLight ? 'text-white' : 'text-[#151515]'
          }`}
        >
          {BRAND_CONFIG.name}
        </span>
        {showTagline && (
          <span
            className={`text-[9px] font-semibold uppercase tracking-[0.2em] mt-0.5 ${
              isLight ? 'text-white/85' : 'text-[#777777]'
            }`}
          >
            Your sneaker link
          </span>
        )}
      </span>
    </span>
  );
}
