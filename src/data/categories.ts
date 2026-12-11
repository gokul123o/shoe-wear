import type { Category } from '../types/product';

export const CATEGORIES: Category[] = [
  {
    id: 'cat-running',
    slug: 'running',
    name: 'Running',
    description: 'Carbon-plated speed and featherweight propulsion.',
    image_url: '/images/cat-running.webp',
    product_count: 14,
  },
  {
    id: 'cat-lifestyle',
    slug: 'lifestyle',
    name: 'Lifestyle',
    description: 'Sculpted silhouettes built for all-day city motion.',
    image_url: '/images/cat-lifestyle.webp',
    product_count: 18,
  },
  {
    id: 'cat-basketball',
    slug: 'basketball',
    name: 'Basketball',
    description: 'Explosive court traction and high-impact lockdown.',
    image_url: '/images/cat-basketball.webp',
    product_count: 9,
  },
  {
    id: 'cat-training',
    slug: 'training',
    name: 'Training',
    description: 'Multi-directional stability for high-intensity sessions.',
    image_url: '/images/cat-training.webp',
    product_count: 11,
  },
  {
    id: 'cat-casual',
    slug: 'casual',
    name: 'Casual',
    description: 'Minimalist textures with cloud-soft everyday comfort.',
    image_url: '/images/cat-casual.webp',
    product_count: 16,
  },
];
