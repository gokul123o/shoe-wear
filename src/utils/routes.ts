import type { CategorySlug, GenderTarget } from '../types/product';

export type AppRouteView =
  | 'sneakers'
  | 'jersey'
  | 'catalog'
  | 'product'
  | 'about'
  | 'contact';

export interface ParsedRoute {
  view: AppRouteView;
  category: CategorySlug | 'all';
  gender: GenderTarget | 'all';
  onlyNewArrivals: boolean;
  productSlug: string | null;
}

export function parsePathname(pathname: string): ParsedRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/') {
    return {
      view: 'sneakers',
      category: 'all',
      gender: 'all',
      onlyNewArrivals: false,
      productSlug: null,
    };
  }

  if (clean === '/jerseys') {
    return {
      view: 'jersey',
      category: 'all',
      gender: 'all',
      onlyNewArrivals: false,
      productSlug: null,
    };
  }

  if (clean === '/new-arrivals') {
    return {
      view: 'catalog',
      category: 'all',
      gender: 'all',
      onlyNewArrivals: true,
      productSlug: null,
    };
  }

  if (clean === '/products') {
    return {
      view: 'catalog',
      category: 'all',
      gender: 'all',
      onlyNewArrivals: false,
      productSlug: null,
    };
  }

  if (clean === '/men') {
    return {
      view: 'catalog',
      category: 'all',
      gender: 'men',
      onlyNewArrivals: false,
      productSlug: null,
    };
  }

  if (clean === '/women') {
    return {
      view: 'catalog',
      category: 'all',
      gender: 'women',
      onlyNewArrivals: false,
      productSlug: null,
    };
  }

  if (clean === '/about') {
    return {
      view: 'about',
      category: 'all',
      gender: 'all',
      onlyNewArrivals: false,
      productSlug: null,
    };
  }

  if (clean === '/contact') {
    return {
      view: 'contact',
      category: 'all',
      gender: 'all',
      onlyNewArrivals: false,
      productSlug: null,
    };
  }

  if (clean.startsWith('/category/')) {
    const slug = decodeURIComponent(clean.slice('/category/'.length));
    return {
      view: 'catalog',
      category: slug || 'all',
      gender: 'all',
      onlyNewArrivals: false,
      productSlug: null,
    };
  }

  if (clean.startsWith('/product/')) {
    const slug = decodeURIComponent(clean.slice('/product/'.length));
    return {
      view: 'product',
      category: 'all',
      gender: 'all',
      onlyNewArrivals: false,
      productSlug: slug || null,
    };
  }

  return {
    view: 'sneakers',
    category: 'all',
    gender: 'all',
    onlyNewArrivals: false,
    productSlug: null,
  };
}

export function buildCatalogPath(opts?: {
  category?: CategorySlug | 'all';
  gender?: GenderTarget | 'all';
  onlyNewArrivals?: boolean;
}): string {
  if (opts?.onlyNewArrivals) return '/new-arrivals';
  if (opts?.category && opts.category !== 'all') {
    return `/category/${encodeURIComponent(opts.category)}`;
  }
  if (opts?.gender === 'men') return '/men';
  if (opts?.gender === 'women') return '/women';
  return '/products';
}
