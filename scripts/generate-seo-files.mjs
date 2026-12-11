import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://taperedx.in';
const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');

function loadEnvFile() {
  const envPath = path.join(ROOT, '.env');
  const vars = {};
  if (!fs.existsSync(envPath)) return vars;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    vars[key] = val;
  }
  return vars;
}

function escapeXml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function absoluteImageUrl(imgPath) {
  if (!imgPath) return `${SITE_URL}/images/taperedx-logo.jpg`;
  const normalized =
    imgPath.startsWith('/images/') && /\.(png|jpe?g)$/i.test(imgPath) && imgPath !== '/images/taperedx-logo.jpg'
      ? imgPath.replace(/\.(png|jpe?g)$/i, '.webp')
      : imgPath;
  if (normalized.startsWith('http://') || normalized.startsWith('https://')) {
    return normalized;
  }
  return `${SITE_URL}${normalized.startsWith('/') ? '' : '/'}${normalized}`;
}

async function fetchSupabaseCatalog(supabaseUrl, anonKey) {
  if (!supabaseUrl || !anonKey) return null;

  const headers = {
    apikey: anonKey,
    Authorization: `Bearer ${anonKey}`,
  };

  try {
    const [catRes, prodRes] = await Promise.all([
      fetch(
        `${supabaseUrl}/rest/v1/categories?select=slug,name,is_active&is_active=eq.true`,
        { headers }
      ),
      fetch(
        `${supabaseUrl}/rest/v1/products?select=id,slug,name,sku,brand,short_description,description,base_price,sale_price,is_active,updated_at,categories(slug,name),product_images(image_url,is_primary,display_order),product_variants(size,stock_quantity,is_active)&is_active=eq.true`,
        { headers }
      ),
    ]);

    if (!catRes.ok || !prodRes.ok) return null;
    const categories = await catRes.json();
    const products = await prodRes.json();
    return { categories, products };
  } catch {
    return null;
  }
}

async function main() {
  const fileEnv = loadEnvFile();
  const supabaseUrl = process.env.VITE_SUPABASE_URL || fileEnv.VITE_SUPABASE_URL;
  const supabaseAnonKey =
    process.env.VITE_SUPABASE_ANON_KEY || fileEnv.VITE_SUPABASE_ANON_KEY;

  const today = new Date().toISOString().split('T')[0];

  const fallbackCategories = [
    { slug: 'running', name: 'Running' },
    { slug: 'lifestyle', name: 'Lifestyle' },
    { slug: 'basketball', name: 'Basketball' },
    { slug: 'training', name: 'Training' },
    { slug: 'casual', name: 'Casual' },
    { slug: 'jersey', name: 'Jersey' },
  ];

  const dbData = await fetchSupabaseCatalog(supabaseUrl, supabaseAnonKey);
  const categories = dbData?.categories?.length
    ? dbData.categories
    : fallbackCategories;
  const products = dbData?.products ?? [];

  // 1. robots.txt
  const robotsTxt = `User-agent: *
Allow: /
Allow: /images/
Allow: /assets/
Disallow: /admin
Disallow: /account
Disallow: /checkout
Disallow: /cart
Disallow: /login

Sitemap: ${SITE_URL}/sitemap.xml
`;
  fs.writeFileSync(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf8');

  // 2. sitemap.xml
  const staticUrls = [
    { loc: `${SITE_URL}/`, changefreq: 'daily', priority: '1.0' },
    { loc: `${SITE_URL}/new-arrivals`, changefreq: 'daily', priority: '0.9' },
    { loc: `${SITE_URL}/products`, changefreq: 'daily', priority: '0.9' },
    { loc: `${SITE_URL}/men`, changefreq: 'weekly', priority: '0.85' },
    { loc: `${SITE_URL}/women`, changefreq: 'weekly', priority: '0.85' },
    { loc: `${SITE_URL}/jerseys`, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_URL}/about`, changefreq: 'monthly', priority: '0.6' },
    { loc: `${SITE_URL}/contact`, changefreq: 'monthly', priority: '0.6' },
  ];

  const categoryUrls = categories
    .filter((c) => c.slug && c.slug !== 'jersey')
    .map((c) => ({
      loc: `${SITE_URL}/category/${encodeURIComponent(c.slug)}`,
      changefreq: 'weekly',
      priority: '0.85',
      lastmod: today,
    }));

  const productUrls = products
    .filter((p) => p.slug)
    .map((p) => ({
      loc: `${SITE_URL}/product/${encodeURIComponent(p.slug)}`,
      changefreq: 'weekly',
      priority: '0.8',
      lastmod: p.updated_at ? String(p.updated_at).split('T')[0] : today,
    }));

  const allUrls = [...staticUrls, ...categoryUrls, ...productUrls];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod || today)}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  // 3. Google Merchant Center Product Feed (google-product-feed.xml)
  const feedItems = products
    .filter((p) => p.slug && p.name)
    .map((p) => {
      const sortedImgs = [...(p.product_images ?? [])].sort(
        (a, b) =>
          Number(b.is_primary) - Number(a.is_primary) ||
          (a.display_order ?? 0) - (b.display_order ?? 0)
      );
      const imageLink = absoluteImageUrl(sortedImgs[0]?.image_url);
      const activeVariants = (p.product_variants ?? []).filter(
        (v) => v.is_active !== false
      );
      const inStock = activeVariants.some((v) => (v.stock_quantity ?? 0) > 0);
      const priceVal = Number(p.sale_price ?? p.base_price ?? 0).toFixed(2);
      const desc =
        p.description ||
        p.short_description ||
        `${p.name} available online at TaperedX India.`;
      const sizes = Array.from(
        new Set(
          activeVariants
            .filter((v) => (v.stock_quantity ?? 0) > 0 && v.size != null)
            .map((v) => String(v.size))
        )
      ).join(',');

      return `    <item>
      <g:id>${escapeXml(p.sku || p.id)}</g:id>
      <g:title>${escapeXml(p.name)}</g:title>
      <g:description>${escapeXml(desc)}</g:description>
      <g:link>${escapeXml(`${SITE_URL}/product/${p.slug}`)}</g:link>
      <g:image_link>${escapeXml(imageLink)}</g:image_link>
      <g:condition>new</g:condition>
      <g:availability>${inStock ? 'in_stock' : 'out_of_stock'}</g:availability>
      <g:price>${priceVal} INR</g:price>
      <g:brand>${escapeXml(p.brand || 'TaperedX')}</g:brand>
      ${sizes ? `<g:size>${escapeXml(sizes)}</g:size>` : ''}
    </item>`;
    })
    .join('\n');

  const merchantFeedXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>TaperedX India Product Feed</title>
    <link>${SITE_URL}</link>
    <description>Official product feed for TaperedX sneakers, sports shoes and jerseys in India.</description>
${feedItems}
  </channel>
</rss>
`;
  fs.writeFileSync(
    path.join(PUBLIC_DIR, 'google-product-feed.xml'),
    merchantFeedXml,
    'utf8'
  );

  console.log(
    `[SEO] Generated robots.txt, sitemap.xml (${allUrls.length} URLs), and google-product-feed.xml (${products.length} products)`
  );
}

main();
