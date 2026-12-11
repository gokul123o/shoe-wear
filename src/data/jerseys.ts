import type { JerseyItem } from '../types/jersey';

export const SEED_JERSEYS: JerseyItem[] = [
  {
    id: 'jersey-real-madrid-25-26',
    slug: 'real-madrid-25-26-home',
    team: 'REAL MADRID',
    season: '2025/26 SEASON',
    name: '2025/26 HOME JERSEY',
    description:
      'Crisp white breathable jacquard match jersey with sculpted collar trim and authentic woven detailing.',
    price: 1499,
    image_url: '/images/jersey-1.webp',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    accent_blue: '#0044FF',
  },
  {
    id: 'jersey-france-1998-retro',
    slug: 'france-1998-retro-home',
    team: 'FRANCE',
    season: '1998 HERITAGE',
    name: '1998 RETRO HOME JERSEY',
    description:
      'Iconic electric blue heritage knit featuring classic chest stripes and vintage collar architecture.',
    price: 1799,
    image_url: '/images/jersey-2.webp',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    accent_blue: '#0033CC',
  },
  {
    id: 'jersey-manchester-1999-retro',
    slug: 'manchester-1999-retro',
    team: 'MANCHESTER',
    season: '1999 ARCHIVE',
    name: '1999 TREBLE RETRO JERSEY',
    description:
      'Heavyweight crimson-and-black retro silhouette with folded polo collar and stitched cuff details.',
    price: 1899,
    image_url: '/images/jersey-3.webp',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    accent_blue: '#1D4ED8',
  },
];
