import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Star,
  X,
} from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { useStore } from '../../context/StoreContext';
import type { Product, ProductVariant } from '../../types/product';

function QuickViewContent({ product }: { product: Product }) {
  const {
    products,
    openQuickView,
    closeQuickView,
    addToBag,
    openBag,
    toggleWishlist,
    isInWishlist,
  } = useStore();

  // Deduplicate colorways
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

  const handleAddToBag = async () => {
    if (!activeVariant || isOutOfStock) return;
    await addToBag(product, activeVariant, selectedSize, quantity);
    closeQuickView();
    openBag();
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
        className="fixed inset-0 bg-black/80 backdrop-blur-md"
      />

      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0e0f14] border border-white/10 shadow-2xl grid grid-cols-1 md:grid-cols-12"
      >
        <button
          type="button"
          onClick={closeQuickView}
          aria-label="Close product quick view"
          className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-zinc-300 hover:bg-white/20 hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Product Visual Stage */}
        <div className="md:col-span-6 bg-[#070709] p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-56 w-56 rounded-full blur-3xl opacity-30 transition-colors duration-500"
            style={{
              backgroundColor: activeVariant?.accent_glow ?? '#3b82f6',
            }}
          />

          <div className="relative flex items-center justify-center aspect-[4/3] my-auto">
            {galleryImages.length > 1 && (
              <button
                type="button"
                onClick={handlePrevImage}
                aria-label="Previous image"
                className="absolute left-0 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white hover:bg-white/15 cursor-pointer"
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
              className="relative z-10 w-[88%] h-auto object-contain sneaker-blend"
            />

            {galleryImages.length > 1 && (
              <button
                type="button"
                onClick={handleNextImage}
                aria-label="Next image"
                className="absolute right-0 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white hover:bg-white/15 cursor-pointer"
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
                  className={`h-14 w-16 rounded-xl bg-[#0e0f14] p-1.5 border transition-all cursor-pointer ${
                    idx === imageIdx
                      ? 'border-white ring-1 ring-white/30'
                      : 'border-white/10 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.alt}
                    className="h-full w-full object-contain sneaker-blend"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details & Purchase Controls */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-400">
              {product.category} • {product.subtitle}
            </p>
            <h2
              id="quick-view-title"
              className="mt-1.5 text-2xl sm:text-3xl font-bold text-white"
            >
              {product.name}
            </h2>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <span className="text-xl sm:text-2xl font-bold text-white">
                {formatPrice(effectivePrice)}
              </span>
              {product.compare_at_price && (
                <span className="text-sm text-zinc-500 line-through">
                  {formatPrice(product.compare_at_price)}
                </span>
              )}
              <div className="flex items-center gap-1 text-xs text-zinc-300">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span className="font-semibold">{product.rating}</span>
                <span className="text-zinc-500">
                  ({product.review_count.toLocaleString()} reviews)
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs sm:text-sm text-zinc-400 leading-relaxed">
              {product.description}
            </p>

            {/* Color Selector */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-zinc-400">Color:</span>
                <span className="text-zinc-200 font-medium">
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
                        ? 'scale-110 border-white ring-2 ring-white/25'
                        : 'border-white/20 opacity-75 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: variant.color_hex }}
                  />
                ))}
              </div>
            </div>

            {/* Size Selector */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-zinc-400">Size (UK):</span>
                <span
                  className={
                    isOutOfStock
                      ? 'text-rose-400 font-medium'
                      : 'text-emerald-400 font-medium'
                  }
                >
                  {isOutOfStock
                    ? 'Out of Stock'
                    : `In Stock (${activeStock} left)`}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {availableSizesForColor.map((sizeObj) => {
                  const isSelected = selectedSize === sizeObj.uk_size;
                  return (
                    <button
                      key={sizeObj.uk_size}
                      type="button"
                      disabled={!sizeObj.in_stock}
                      onClick={() => {
                        setSelectedSize(sizeObj.uk_size);
                        setQuantity(1);
                      }}
                      className={`h-10 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                        !sizeObj.in_stock
                          ? 'border border-white/5 bg-white/[0.02] text-zinc-600 line-through cursor-not-allowed'
                          : isSelected
                            ? 'bg-white text-black shadow-md cursor-pointer'
                            : 'border border-white/15 bg-white/[0.04] text-zinc-300 hover:border-white/40 hover:text-white cursor-pointer'
                      }`}
                    >
                      {sizeObj.uk_size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quantity + Add to Bag + Wishlist */}
          <div className="pt-4 border-t border-white/10 flex items-center gap-3">
            <div className="flex items-center rounded-full border border-white/15 bg-white/[0.04] px-2 h-12">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2 text-zinc-400 hover:text-white cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-7 text-center text-sm font-semibold text-white tabular-nums">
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
                className="p-2 text-zinc-400 hover:text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAddToBag}
              className="flex-1 h-12 rounded-full bg-white text-sm font-semibold text-black hover:bg-zinc-200 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isOutOfStock ? 'Out of Stock' : 'Add to Bag'}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                wishlisted
                  ? 'border-rose-500/40 bg-rose-500/15 text-rose-400'
                  : 'border-white/15 bg-white/[0.04] text-zinc-300 hover:border-white/40 hover:text-white'
              }`}
            >
              <Heart
                className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`}
              />
            </button>
          </div>

          {/* Related Products */}
          {products.filter((p) => p.id !== product.id).length > 0 && (
            <div className="pt-3 border-t border-white/[0.06]">
              <p className="text-[10px] uppercase tracking-widest text-zinc-500 mb-2">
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
                      className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-1.5 text-left hover:border-white/25 transition-colors cursor-pointer"
                    >
                      <img
                        src={rel.default_image}
                        alt={rel.name}
                        className="h-8 w-10 object-contain sneaker-blend shrink-0"
                      />
                      <span className="text-[11px] font-medium text-zinc-300 truncate">
                        {rel.name}
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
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
