import { useEffect, useRef } from 'react';
import { BRAND_CONFIG } from '../../config/brand';
import { useStore } from '../../context/StoreContext';
import { buildCatalogPath } from '../../utils/routes';

const SITE_URL = 'https://taperedx.in';
const DEFAULT_OG_IMAGE = `${SITE_URL}/images/taperedx-logo.jpg`;
const GA_MEASUREMENT_ID = 'G-0V6103ZJ8V';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function setMetaTag(
  attr: 'name' | 'property',
  key: string,
  content: string
): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalLink(url: string): void {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

function toAbsoluteUrl(url?: string | null): string {
  if (!url) return DEFAULT_OG_IMAGE;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function SeoManager() {
  const lastTrackedPathRef = useRef<string | null>(null);
  const {
    activeView,
    activeCategory,
    activeGender,
    catalogOnlyNewArrivals,
    activeProductSlug,
    products,
    categories,
  } = useStore();

  useEffect(() => {
    let title =
      'TaperedX – Shop Trendy Sneakers, Shoes & Jerseys Online in India';
    let description =
      'Discover stylish sneakers, sports shoes and jerseys at TaperedX. Explore our latest collections and shop online in India.';
    let canonicalPath = '/';
    let ogImage = DEFAULT_OG_IMAGE;
    let ogType = 'website';

    const schemas: Record<string, unknown>[] = [];

    const orgSchema = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'TaperedX',
      alternateName: BRAND_CONFIG.name,
      url: SITE_URL,
      logo: DEFAULT_OG_IMAGE,
      contactPoint: {
        '@type': 'ContactPoint',
        email: BRAND_CONFIG.supportEmail,
        contactType: 'customer support',
        areaServed: 'IN',
      },
    };

    if (activeView === 'sneakers') {
      schemas.push(orgSchema, {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'TaperedX',
        url: SITE_URL,
      });
    } else if (activeView === 'jersey') {
      title = 'TaperedX KITS.DEX – Shop Football Jerseys Online in India';
      description =
        'Explore authentic-style club and retro football jerseys at TaperedX KITS.DEX. Shop 2025/26 home, away and classic kits online in India.';
      canonicalPath = '/jerseys';
      ogImage = `${SITE_URL}/images/jersey-1.png`;
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Jerseys',
            item: `${SITE_URL}/jerseys`,
          },
        ],
      });
    } else if (activeView === 'catalog') {
      canonicalPath = buildCatalogPath({
        category: activeCategory,
        gender: activeGender,
        onlyNewArrivals: catalogOnlyNewArrivals,
      });
      const catObj = categories.find((c) => c.slug === activeCategory);

      if (catalogOnlyNewArrivals) {
        title = 'New Arrivals – Latest Sneakers & Streetwear Shoes | TaperedX';
        description =
          'Shop the newest sneaker drops, running shoes and streetwear footwear arrivals online in India at TaperedX.';
      } else if (catObj) {
        title = `${catObj.name} Shoes & Sneakers Online in India | TaperedX`;
        description =
          catObj.description ||
          `Browse ${catObj.name.toLowerCase()} shoes and sneakers at TaperedX India. Compare UK & EU sizes and enquire directly.`;
        ogImage = toAbsoluteUrl(catObj.image_url);
      } else if (activeGender === 'men') {
        title = "Men's Sneakers & Sports Shoes Online in India | TaperedX";
        description =
          "Discover trendy men's sneakers, running shoes, basketball and casual footwear at TaperedX India.";
      } else if (activeGender === 'women') {
        title = "Women's Sneakers & Casual Shoes Online in India | TaperedX";
        description =
          "Shop stylish women's sneakers, lifestyle runners and everyday footwear at TaperedX India.";
      } else {
        title = 'All Sneakers, Shoes & Collections | TaperedX India';
        description =
          'Filter and browse TaperedX sneakers by category, UK/EU size, color and price. Fast support across India.';
      }

      const crumbName = catalogOnlyNewArrivals
        ? 'New Arrivals'
        : catObj
          ? catObj.name
          : activeGender === 'men'
            ? "Men's Shoes"
            : activeGender === 'women'
              ? "Women's Shoes"
              : 'Products';

      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          {
            '@type': 'ListItem',
            position: 2,
            name: crumbName,
            item: `${SITE_URL}${canonicalPath}`,
          },
        ],
      });
    } else if (activeView === 'product' && activeProductSlug) {
      const product = products.find((p) => p.slug === activeProductSlug);
      canonicalPath = `/product/${encodeURIComponent(activeProductSlug)}`;
      ogType = 'product';

      if (product) {
        const displayPrice = product.sale_price ?? product.price;
        const primaryImg =
          product.variants[0]?.image_url ||
          product.images?.[0]?.image_url ||
          DEFAULT_OG_IMAGE;
        const inStock = product.variants.some((v) => v.stock_count > 0);
        const catObj = categories.find((c) => c.slug === product.category);

        title = `${product.name} – Buy Online in India | TaperedX`;
        description =
          product.description ||
          product.subtitle ||
          `Buy ${product.name} in ${product.category} at TaperedX India. Available in UK & EU sizes.`;
        ogImage = toAbsoluteUrl(primaryImg);

        schemas.push({
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          image: [ogImage],
          description,
          ...(product.sku ? { sku: product.sku } : {}),
          ...(product.brand
            ? { brand: { '@type': 'Brand', name: product.brand } }
            : {}),
          category: catObj?.name ?? product.category,
          offers: {
            '@type': 'Offer',
            url: `${SITE_URL}${canonicalPath}`,
            priceCurrency: 'INR',
            price: Number(displayPrice).toFixed(2),
            availability: inStock
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
          },
        });

        schemas.push({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
            {
              '@type': 'ListItem',
              position: 2,
              name: catObj?.name ?? product.category,
              item: `${SITE_URL}/category/${encodeURIComponent(
                product.category
              )}`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: product.name,
              item: `${SITE_URL}${canonicalPath}`,
            },
          ],
        });
      } else {
        title = 'Product Details | TaperedX India';
      }
    } else if (activeView === 'about') {
      title = 'About Us – Our Story & Sneaker Craft | TaperedX India';
      description =
        'Learn about TaperedX, our streetwear footwear philosophy, and our curated sneaker and jersey collections across India.';
      canonicalPath = '/about';
      schemas.push(orgSchema);
    } else if (activeView === 'contact') {
      title = 'Contact Us – Support & Order Enquiries | TaperedX India';
      description =
        'Get in touch with TaperedX India for sneaker sizing, WhatsApp order enquiries, shipping and support.';
      canonicalPath = '/contact';
      schemas.push(orgSchema);
    }

    const canonicalUrl = `${SITE_URL}${canonicalPath}`;

    document.title = title;
    setCanonicalLink(canonicalUrl);
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'robots', 'index, follow');

    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:site_name', 'TaperedX');
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', ogImage);

    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', ogImage);

    // Replace managed JSON-LD tags
    document
      .querySelectorAll('script[data-taperedx-seo="true"]')
      .forEach((node) => node.remove());

    schemas.forEach((schema) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-taperedx-seo', 'true');
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    });

    if (lastTrackedPathRef.current === null) {
      lastTrackedPathRef.current = canonicalPath;
    } else if (lastTrackedPathRef.current !== canonicalPath) {
      lastTrackedPathRef.current = canonicalPath;
      window.gtag?.('config', GA_MEASUREMENT_ID, {
        page_path: canonicalPath,
        page_title: title,
      });
    }
  }, [
    activeView,
    activeCategory,
    activeGender,
    catalogOnlyNewArrivals,
    activeProductSlug,
    products,
    categories,
  ]);

  return null;
}
