import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Star,
  X,
} from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { formatDualSize } from '../../utils/sizing';
import { useStore } from '../../context/StoreContext';
import type { Product, ProductVariant } from '../../types/product';
import { SizeChartButton, SizeChartModal } from './SizeChartModal';
import {
  buildSneakerEnquiryMessage,
  openWhatsAppEnquiry,
} from '../../utils/whatsapp';

function QuickViewContent({ product }: { product: Product }) {
  const {
    products,
    openQuickView,
    closeQuickView,
    openProductPage,
    toggleWishlist,
    isInWishlist,
  } = useStore();

  const uniqueColors = useMemo(() => {
    const map = new Map<string, ProductVariant>();
    for (const v of product.variants) {
      if (!map.has(v.color_name)) map.set(v.color_name, v);
    }
    return Array.from(map.values());
  }, [product.variants]);

  const galleryImages = useMemo(() => {
    if (product.images && product.images.length > 0) {
      return product.images.map((img) => ({
        id: img.id,
        url: img.image_url,
        alt: img.alt_text ?? product.name,
      }));
    }
    return uniqueColors.map((v) => ({
      id: v.id,
      url: v.image_url,
      alt: `${product.name} - ${v.color_name}`,
    }));
  }, [product, uniqueColors]);

  const [colorIdx, setColorIdx] = useState(0);
  const [imageIdx, setImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<number>(
    () => product.sizes.find((s) => s.in_stock)?.uk_size ?? 8
  );
  const [quantity, setQuantity] = useState(1);
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeQuickView();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeQuickView]);

  const selectedColor = uniqueColors[colorIdx] ?? uniqueColors[0];
  const activeVariant = useMemo(() => {
    if (!selectedColor) return product.variants[0];
    return (
      product.variants.find(
        (v) =>
          v.color_name === selectedColor.color_name && v.size === selectedSize
      ) ??
      product.variants.find((v) => v.color_name === selectedColor.color_name) ??
      selectedColor
    );
  }, [product.variants, selectedColor, selectedSize]);

  const availableSizesForColor = useMemo(() => {
    if (!selectedColor) return product.sizes;
    const hasNormalizedSizes = product.variants.some(
      (v) =>
        v.color_name === selectedColor.color_name &&
        product.variants.some(
          (other) =>
            other.color_name === selectedColor.color_name &&
            other.size !== v.size
        )
    );
    if (!hasNormalizedSizes) return product.sizes;

    return product.sizes.map((s) => {
      const match = product.variants.find(
        (v) =>
          v.color_name === selectedColor.color_name && v.size === s.uk_size
      );
      return {
        uk_size: s.uk_size,
        in_stock: match ? match.stock_count > 0 : false,
      };
    });
  }, [product.sizes, product.variants, selectedColor]);

  const activeStock = activeVariant?.stock_count ?? 0;
  const isOutOfStock = activeStock <= 0;
  const effectivePrice =
    product.price + (activeVariant?.price_adjustment ?? 0);
  const activeImage = galleryImages[imageIdx] ?? galleryImages[0];
  const wishlisted = isInWishlist(product.id);

  const handlePrevImage = () => {
    setImageIdx(
      (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
    );
  };

  const handleNextImage = () => {
    setImageIdx((prev) => (prev + 1) % galleryImages.length);
  };

  const handleWhatsAppEnquire = () => {
    if (!activeVariant || isOutOfStock) return;
    const unitPrice = product.sale_price ?? product.price;
    openWhatsAppEnquiry(
      buildSneakerEnquiryMessage({
        name: product.name,
        category: product.category,
        color: activeVariant.color_name,
        size: selectedSize,
        quantity,
        price: unitPrice,
      })
    );
    closeQuickView();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeQuickView}
        className="fixed inset-0 bg-black/55 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-4xl max-h-[90dvh] overflow-y-auto overscroll-contain rounded-t-3xl sm:rounded-3xl bg-white border border-[#EEEEEE] shadow-2xl grid grid-cols-1 md:grid-cols-12 text-[#151515]"
      >
        <button
          type="button"
          onClick={closeQuickView}
          aria-label="Close product quick view"
          className="absolute top-3.5 right-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 border border-[#EEEEEE] text-[#151515] hover:bg-[#E50914] hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Product Visual Stage */}
        <div className="md:col-span-6 bg-[#F3F3F1] p-4 sm:p-8 flex flex-col justify-between relative">
          <div className="relative flex flex-col items-center justify-center aspect-[16/10] md:aspect-[4/3] max-h-[210px] md:max-h-none rounded-2xl overflow-hidden my-auto">
            {galleryImages.length > 1 && (
              <button
                type="button"
                onClick={handlePrevImage}
                aria-label="Previous image"
                className="absolute left-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#151515] hover:bg-[#E50914] hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}

            <motion.img
              key={activeImage?.id}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              src={activeImage?.url ?? product.default_image}
              alt={activeImage?.alt ?? product.name}
              className="relative z-10 w-[88%] max-h-[82%] object-contain mix-blend-multiply"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none -mt-2 h-3 w-[52%] max-w-[220px] rounded-full bg-black/15 blur-md"
            />

            {galleryImages.length > 1 && (
              <button
                type="button"
                onClick={handleNextImage}
                aria-label="Next image"
                className="absolute right-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#151515] hover:bg-[#E50914] hover:text-white cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="relative z-10 mt-4 flex items-center justify-center gap-2.5">
              {galleryImages.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setImageIdx(idx)}
                  className={`h-14 w-16 rounded-xl sneaker-frame p-1.5 border-2 transition-all cursor-pointer ${
                    idx === imageIdx
                      ? 'border-[#E50914]'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.alt}
                    className="h-full w-full object-contain mix-blend-multiply"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details & Purchase Controls */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E50914]">
              {product.category} • {product.subtitle}
            </p>
            <h2
              id="quick-view-title"
              className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-[#151515]"
            >
              {product.name}
            </h2>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <span className="text-xl sm:text-2xl font-extrabold text-[#E50914]">
                {formatPrice(effectivePrice)}
              </span>
              {product.compare_at_price && (
                <span className="text-sm text-[#777777] line-through">
                  {formatPrice(product.compare_at_price)}
                </span>
              )}
              <div className="flex items-center gap-1 text-xs text-[#151515]">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span className="font-bold">{product.rating}</span>
                <span className="text-[#777777]">
                  ({product.review_count.toLocaleString()} reviews)
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs sm:text-sm text-[#777777] leading-relaxed">
              {product.description}
            </p>

            {/* Color Selector */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-[#777777]">Color:</span>
                <span className="text-[#151515] font-bold">
                  {selectedColor?.color_name}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                {uniqueColors.map((variant, idx) => (
                  <button
                    key={variant.id}
                    type="button"
                    aria-label={`Select color ${variant.color_name}`}
                    onClick={() => setColorIdx(idx)}
                    className={`h-7 w-7 rounded-full border-2 transition-transform cursor-pointer ${
                      idx === colorIdx
                        ? 'scale-110 border-[#E50914] ring-2 ring-[#E50914]/25'
                        : 'border-[#CCCCCC] opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: variant.color_hex }}
                  />
                ))}
              </div>
            </div>

            {/* Size Selector */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs mb-2">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-[#777777]">
                    Size (UK / EU):
                  </span>
                  <SizeChartButton onClick={() => setIsSizeChartOpen(true)} />
                </div>
                <span
                  className={
                    isOutOfStock
                      ? 'text-[#E50914] font-bold'
                      : 'text-emerald-600 font-bold'
                  }
                >
                  {isOutOfStock
                    ? 'Out of Stock'
                    : `In Stock (${activeStock} left)`}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {availableSizesForColor.map((sizeObj) => {
                  const isSelected = selectedSize === sizeObj.uk_size;
                  const dual = formatDualSize(sizeObj.uk_size);
                  return (
                    <button
                      key={sizeObj.uk_size}
                      type="button"
                      disabled={!sizeObj.in_stock}
                      onClick={() => {
                        setSelectedSize(sizeObj.uk_size);
                        setQuantity(1);
                      }}
                      className={`min-w-[60px] px-3 py-1.5 rounded-xl text-center transition-all ${
                        !sizeObj.in_stock
                          ? 'border border-[#EEEEEE] bg-[#F7F7F7] text-[#BBBBBB] line-through cursor-not-allowed'
                          : isSelected
                            ? 'bg-[#E50914] text-white shadow-sm cursor-pointer'
                            : 'border border-[#EEEEEE] bg-[#F7F7F7] text-[#151515] hover:border-[#E50914] hover:text-[#E50914] cursor-pointer'
                      }`}
                    >
                      <span className="block text-xs font-bold leading-tight">
                        {dual.uk}
                      </span>
                      <span
                        className={`block text-[10px] leading-tight ${
                          isSelected ? 'text-white/85' : 'text-[#777777]'
                        }`}
                      >
                        {dual.eu}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quantity + Enquire on WhatsApp + Wishlist */}
          <div className="pt-4 border-t border-[#EEEEEE] flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="flex items-center rounded-full border border-[#EEEEEE] bg-[#F7F7F7] px-1.5 h-12 shrink-0">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2 text-[#777777] hover:text-[#151515] cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-6 text-center text-sm font-bold text-[#151515] tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() =>
                  setQuantity((q) =>
                    Math.min(Math.max(1, activeStock), q + 1)
                  )
                }
                className="p-2 text-[#777777] hover:text-[#151515] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleWhatsAppEnquire}
              className="flex-1 min-w-[215px] h-12 px-5 inline-flex items-center justify-center gap-2 rounded-full bg-[#E50914] text-xs sm:text-sm font-bold tracking-wide text-white whitespace-nowrap shadow-[0_10px_24px_rgba(229,9,20,0.28)] hover:bg-[#C9000D] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span>
                {isOutOfStock ? 'Out of Stock' : 'Enquire on WhatsApp'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                wishlisted
                  ? 'border-[#E50914] bg-[#E50914]/10 text-[#E50914]'
                  : 'border-[#EEEEEE] bg-[#F7F7F7] text-[#777777] hover:border-[#E50914] hover:text-[#E50914]'
              }`}
            >
              <Heart
                className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`}
              />
            </button>
          </div>

          <div className="pt-2 flex justify-end">
            <a
              href={`/product/${encodeURIComponent(product.slug)}`}
              onClick={(e) => {
                e.preventDefault();
                openProductPage(product);
              }}
              className="text-xs font-bold text-[#777777] hover:text-[#E50914] transition-colors"
            >
              View Full Product Page →
            </a>
          </div>

          {/* Related Products */}
          {products.filter((p) => p.id !== product.id).length > 0 && (
            <div className="pt-3 border-t border-[#EEEEEE]">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#777777] mb-2">
                Related Silhouettes
              </p>
              <div className="grid grid-cols-3 gap-2">
                {products
                  .filter((p) => p.id !== product.id)
                  .slice(0, 3)
                  .map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => openQuickView(rel)}
                      className="flex items-center gap-2 rounded-xl border border-[#EEEEEE] bg-[#F7F7F7] p-1.5 text-left hover:border-[#E50914] transition-colors cursor-pointer"
                    >
                      <div className="h-8 w-10 rounded-lg sneaker-frame p-0.5 shrink-0 flex items-center justify-center">
                        <img
                          src={rel.default_image}
                          alt={rel.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <span className="text-[11px] font-semibold text-[#151515] truncate">
                        {rel.name}
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>

      <SizeChartModal
        isOpen={isSizeChartOpen}
        onClose={() => setIsSizeChartOpen(false)}
        selectedUkSize={selectedSize}
      />
    </div>
  );
}

export function ProductQuickView() {
  const { quickViewProduct } = useStore();

  return (
    <AnimatePresence>
      {quickViewProduct && (
        <QuickViewContent key={quickViewProduct.id} product={quickViewProduct} />
      )}
    </AnimatePresence>
  );
}
