/**
 * Normalizes local `/images/*.png` and `/images/*.jpg` references (including
 * legacy paths stored in Supabase) to the compressed `.webp` assets in `public/images/`.
 * External URLs (such as Supabase Storage URLs) are returned unchanged.
 */
export function normalizeImageUrl(url?: string | null): string {
  if (!url) return '/images/hero-1.webp';
  if (url.startsWith('/images/') && /\.(png|jpe?g)$/i.test(url)) {
    return url.replace(/\.(png|jpe?g)$/i, '.webp');
  }
  return url;
}
