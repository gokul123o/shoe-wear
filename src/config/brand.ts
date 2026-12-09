/**
 * Centralized brand configuration.
 * Update these values to rebrand the storefront without touching UI components.
 */
export const BRAND_CONFIG = {
  name: 'Taperedx',
  tagline: 'MOVE BEYOND',
  subTagline: 'Performance. Style. No Limits.',
  description:
    'Next-generation athletic footwear engineered with aerospace-grade cushioning, carbon propulsion, and sculpted dark-luxury aesthetics.',
  currency: '₹',
  locale: 'en-IN',
  copyrightYear: new Date().getFullYear(),
  supportEmail: 'concierge@taperedx.studio',
  social: {
    instagram: 'https://instagram.com',
    twitter: 'https://x.com',
    youtube: 'https://youtube.com',
  },
} as const;

export function formatPrice(amount: number): string {
  return `${BRAND_CONFIG.currency}${amount.toLocaleString(BRAND_CONFIG.locale)}`;
}
