import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { useStore } from '../../context/StoreContext';
import { formatDualSize } from '../../utils/sizing';
import {
  buildSneakerEnquiryMessage,
  openWhatsAppEnquiry,
} from '../../utils/whatsapp';
import { ProductCard } from './ProductCard';
import { SizeChartButton, SizeChartModal } from './SizeChartModal';

export function ProductDetailPage() {
  const {
    products,
    categories,
    activeProductSlug,
    setActiveView,
    openCatalogPage,
    openProductPage,
    toggleWishlist,
    isInWishlist,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === activeProductSlug) ?? null,
    [products, activeProductSlug]
  );

  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);

  if (!product) {
    return (
      <section className="min-h-[70vh] bg-[#FAF9F7] pt-32 pb-20 px-5 text-center text-[#151515]">
        <h1 className="text-2xl sm:text-4xl font-black uppercase">
          Product Not Found
        </h1>
        <p className="mt-3 text-sm text-[#666666]">
          This silhouette may have been archived or moved.
        </p>
        <button
          type="button"
          onClick={() => openCatalogPage()}
          className="mt-6 rounded-full bg-[#E50914] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white cursor-pointer"
        >
          Browse All Products
        </button>
      </section>
    );
  }

  const activeVariant = product.variants[selectedColorIdx] ?? product.variants[0];
  const heroImage =
    activeVariant?.image_url ||
    product.images?.[0]?.image_url ||
    '/images/hero-1.png';
  const wishlisted = isInWishlist(product.id);
  const displayPrice = product.sale_price ?? product.price;
  const chosenSize =
    selectedSize ??
    product.sizes.find((s) => s.in_stock)?.uk_size ??
    product.sizes[0]?.uk_size ??
    8;

  const categoryObj = categories.find((c) => c.slug === product.category);
  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  const handleWhatsAppEnquire = () => {
    openWhatsAppEnquiry(
      buildSneakerEnquiryMessage({
        name: product.name,
        category: product.category,
        color: activeVariant?.color_name ?? 'Standard',
        size: chosenSize,
        quantity,
        price: displayPrice,
      })
    );
  };

  return (
    <article className="min-h-screen bg-[#FAF9F7] pt-28 sm:pt-32 pb-20 text-[#151515]">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        {/* Semantic Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-[#666666] mb-6"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setActiveView('sneakers');
            }}
            className="hover:text-[#E50914] transition-colors"
          >
            Home
          </a>
          <ChevronRight className="h-3.5 w-3.5" />
          <a
            href={`/category/${encodeURIComponent(product.category)}`}
            onClick={(e) => {
              e.preventDefault();
              openCatalogPage({ category: product.category });
            }}
            className="hover:text-[#E50914] transition-colors capitalize"
          >
            {categoryObj?.name ?? product.category}
          </a>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-[#151515]">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Product Image Stage */}
          <div className="lg:col-span-7 rounded-3xl border border-[#F3D5D9] bg-[#FCEBED] bg-gradient-to-br from-[#FDF1F2] via-[#FCEBED] to-[#F7DCE0] p-8 sm:p-14 flex flex-col items-center justify-center aspect-[4/3]">
            <img
              src={heroImage}
              alt={`${product.name} ${activeVariant?.color_name ?? ''} sneaker`}
              width={720}
              height={540}
              loading="eager"
              decoding="async"
              className="h-full w-full max-h-[420px] object-contain mix-blend-multiply"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none -mt-2 h-4 w-[52%] max-w-[320px] rounded-full bg-black/15 blur-md"
            />
          </div>

          {/* Right Product Info & Actions */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E50914]">
                {product.brand || 'TaperedX'} •{' '}
                {categoryObj?.name ?? product.category}
              </p>
              <h1 className="mt-2 text-3xl sm:text-4xl font-black uppercase tracking-tight text-[#151515]">
                {product.name}
              </h1>
              {product.subtitle && (
                <p className="mt-2 text-sm text-[#666666]">{product.subtitle}</p>
              )}

              <div className="mt-4 flex items-baseline gap-3">
                <span className="text-2xl sm:text-3xl font-black text-[#151515]">
                  {formatPrice(displayPrice)}
                </span>
                {product.compare_at_price &&
                  product.compare_at_price > displayPrice && (
                    <span className="text-sm text-[#888888] line-through">
                      {formatPrice(product.compare_at_price)}
                    </span>
                  )}
              </div>
            </div>

            {/* Colorways */}
            {product.variants.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#555555] mb-2">
                  Color: {activeVariant?.color_name}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedColorIdx(idx)}
                      aria-label={`Select color ${v.color_name}`}
                      className={`h-8 w-8 rounded-full border cursor-pointer ${
                        idx === selectedColorIdx
                          ? 'ring-2 ring-[#151515] ring-offset-2'
                          : 'border-black/20'
                      }`}
                      style={{ backgroundColor: v.color_hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* UK / EU Size Selector */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#555555]">
                  Select Size (UK / EU)
                </p>
                <SizeChartButton onClick={() => setIsSizeChartOpen(true)} />
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => {
                  const dual = formatDualSize(s.uk_size);
                  const isSelected = chosenSize === s.uk_size;
                  return (
                    <button
                      key={s.uk_size}
                      type="button"
                      disabled={!s.in_stock}
                      onClick={() => setSelectedSize(s.uk_size)}
                      className={`min-w-[64px] px-3 py-2 border text-center transition-colors ${
                        !s.in_stock
                          ? 'border-[#E5E5E2] bg-[#F2F2EF] text-[#AAAAAA] line-through cursor-not-allowed'
                          : isSelected
                            ? 'border-[#151515] bg-[#151515] text-white cursor-pointer'
                            : 'border-[#DCDCD8] bg-white text-[#151515] hover:border-[#E50914] cursor-pointer'
                      }`}
                    >
                      <span className="block text-xs font-bold">{dual.uk}</span>
                      <span
                        className={`block text-[10px] ${
                          isSelected ? 'text-zinc-300' : 'text-[#777777]'
                        }`}
                      >
                        {dual.eu}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="flex items-center border border-[#DCDCD8] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="h-12 w-10 text-sm font-bold cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="w-8 text-center text-sm font-bold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="h-12 w-10 text-sm font-bold cursor-pointer"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleWhatsAppEnquire}
                className="flex-1 min-w-[200px] h-12 inline-flex items-center justify-center gap-2 rounded-full bg-[#E50914] px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#C9000D] transition-colors cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Enquire on WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className={`h-12 w-12 flex items-center justify-center rounded-full border transition-colors cursor-pointer ${
                  wishlisted
                    ? 'border-[#E50914] bg-[#E50914]/10 text-[#E50914]'
                    : 'border-[#DCDCD8] bg-white text-[#151515]'
                }`}
              >
                <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Detailed Product Description */}
            <div className="pt-6 border-t border-[#E5E5E2] space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#151515]">
                Product Details &amp; Fit
              </h2>
              <p className="text-sm text-[#444444] leading-relaxed">
                {product.description ||
                  `${product.name} is crafted for street-ready comfort and everyday durability. Available across India with direct WhatsApp sizing assistance.`}
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-[#555555]">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-[#E50914]" />
                  <span>Pan-India Express Shipping</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#E50914]" />
                  <span>Quality Checked Dispatch</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 pt-12 border-t border-[#E5E5E2]">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black uppercase tracking-tight">
                Related {categoryObj?.name ?? product.category}
              </h2>
              <a
                href={`/category/${encodeURIComponent(product.category)}`}
                onClick={(e) => {
                  e.preventDefault();
                  openCatalogPage({ category: product.category });
                }}
                className="text-xs font-bold uppercase tracking-wider text-[#E50914] hover:underline"
              >
                View All →
              </a>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
              {relatedProducts.map((rel) => (
                <div
                  key={rel.id}
                  onClick={() => openProductPage(rel)}
                  className="cursor-pointer"
                >
                  <ProductCard product={rel} />
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="mt-10">
          <button
            type="button"
            onClick={() => openCatalogPage({ category: product.category })}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#555555] hover:text-[#E50914] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to {categoryObj?.name ?? product.category}</span>
          </button>
        </div>
      </div>

      <SizeChartModal
        isOpen={isSizeChartOpen}
        onClose={() => setIsSizeChartOpen(false)}
        selectedUkSize={chosenSize}
      />
    </article>
  );
}
