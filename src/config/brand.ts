/**
 * Centralized brand configuration.
 * Update these values to rebrand the storefront without touching UI components.
 */
export const BRAND_CONFIG = {
  name: 'taperedx.in',
  tagline: 'YOUR SNEAKER LINK',
  subTagline: 'Discover the latest drops, limited silhouettes, and everyday heat.',
  description:
    'Your sneaker link — curating modern street-ready performance footwear, limited-edition drops, and everyday comfort.',
  currency: '₹',
  locale: 'en-IN',
  copyrightYear: new Date().getFullYear(),
  supportEmail: 'taperedx@gmail.com',
  whatsappNumber: '917025844874',
  social: {
    instagram: 'https://www.instagram.com/taperedx.in?knvt=anp3b3VqbDYyYjJj',
    instagramSecondary:
      'https://www.instagram.com/taperedx2.0?hvrq=cWJ3ZDk0dW85MWc1',
    instagramJerseys: 'https://www.instagram.com/kits.dex',
    twitter: 'https://x.com',
    youtube: 'https://youtube.com',
  },
} as const;

export function formatPrice(amount: number): string {
  return `${BRAND_CONFIG.currency}${amount.toLocaleString(BRAND_CONFIG.locale)}`;
}
