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
  supportEmail: 'concierge@taperedx.in',
  whatsappNumber: '917025844874',
  social: {
    instagram: 'https://instagram.com',
    twitter: 'https://x.com',
    youtube: 'https://youtube.com',
  },
} as const;

export function formatPrice(amount: number): string {
  return `${BRAND_CONFIG.currency}${amount.toLocaleString(BRAND_CONFIG.locale)}`;
}
