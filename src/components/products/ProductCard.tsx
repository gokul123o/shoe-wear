import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Eye, Heart, X } from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { formatDualSize } from '../../utils/sizing';
import { WhatsAppIcon } from '../icons/WhatsAppIcon';
import { useStore } from '../../context/StoreContext';
import type { Product, ProductVariant } from '../../types/product';
import {
  buildSneakerEnquiryMessage,
  openWhatsAppEnquiry,
} from '../../utils/whatsapp';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { openQuickView, toggleWishlist, isInWishlist } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [isSizePickerOpen, setIsSizePickerOpen] = useState(false);
  const [addedSize, setAddedSize] = useState<number | null>(null);

  const uniqueColors = useMemo(() => {
    const map = new Map<string, ProductVariant>();
    for (const v of product.variants) {
      if (!map.has(v.color_name)) {
        map.set(v.color_name, v);
      }
    }
    return Array.from(map.values());
  }, [product.variants]);

  const activeColorVariant =
    uniqueColors[selectedColorIdx] ?? uniqueColors[0] ?? product.variants[0];
  const wishlisted = isInWishlist(product.id);

  // Alternate product angle only if multiple real product images exist
  const primaryImage = activeColorVariant?.image_url ?? product.default_image;
  const alternateImage =
    product.images && product.images.length > 1
      ? product.images.find((img) => img.image_url !== primaryImage)?.image_url
      : undefined;

  const discountPct =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round(
          ((product.compare_at_price - product.price) /
            product.compare_at_price) *
            100
        )
      : null;

  const sizesForColor = useMemo(() => {
    if (!activeColorVariant) return product.sizes;
    const hasNormalizedSizes = product.variants.some(
      (v) =>
        v.color_name === activeColorVariant.color_name &&
        product.variants.some(
          (other) =>
            other.color_name === activeColorVariant.color_name &&
            other.size !== v.size
        )
    );
    if (!hasNormalizedSizes) return product.sizes;

    return product.sizes.map((s) => {
      const match = product.variants.find(
        (v) =>
          v.color_name === activeColorVariant.color_name && v.size === s.uk_size
      );
      return {
        uk_size: s.uk_size,
        in_stock: match ? match.stock_count > 0 : false,
      };
    });
  }, [product.sizes, product.variants, activeColorVariant]);

  const handleSelectSizeAndAdd = (ukSize: number) => {
    const matchedVariant =
      product.variants.find(
        (v) =>
          v.color_name === activeColorVariant?.color_name && v.size === ukSize
      ) ?? activeColorVariant;

    if (!matchedVariant || matchedVariant.stock_count <= 0) return;

    const unitPrice = product.sale_price ?? product.price;
    openWhatsAppEnquiry(
      buildSneakerEnquiryMessage({
        name: product.name,
        category: product.category,
        color: matchedVariant.color_name,
        size: ukSize,
        quantity: 1,
        price: unitPrice,
      })
    );
    setAddedSize(ukSize);
    setIsSizePickerOpen(false);
    window.setTimeout(() => setAddedSize(null), 2000);
  };

  const badgeLabel =
    product.badge === 'Best Seller'
      ? 'BESTSELLER'
      : product.badge === 'New'
        ? 'NEW'
        : product.badge === 'Limited'
          ? 'LIMITED'
          : null;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex h-full flex-col overflow-hidden rounded-[20px] bg-white border border-[#E5E5E2] p-3 sm:p-5 shadow-[0_8px_28px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-[#E50914]/45 hover:shadow-[0_20px_48px_rgba(229,9,20,0.16)]"
    >
      {/* Top Row: Minimal Label + Wishlist */}
      <div className="relative z-10 flex items-center justify-between gap-2 min-h-[26px]">
        <div className="flex items-center gap-1.5">
          {badgeLabel && (
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-[0.08em] uppercase ${
                badgeLabel === 'NEW'
                  ? 'bg-[#E50914] text-white'
                  : 'bg-[#151515] text-white'
              }`}
            >
              {badgeLabel}
            </span>
          )}
          {discountPct && (
            <span className="inline-flex items-center rounded-full bg-[#E50914]/10 px-2 py-0.5 text-[10px] font-bold text-[#E50914]">
              -{discountPct}%
            </span>
          )}
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.85 }}
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
            wishlisted
              ? 'border-[#E50914]/30 bg-[#E50914]/10 text-[#E50914]'
              : 'border-[#EEEEEE] bg-[#F7F7F7] text-[#777777] hover:text-[#E50914] hover:border-[#E50914]/30'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${wishlisted ? 'fill-current' : ''}`} />
        </motion.button>
      </div>

      {/* Subtle Warm-White / Light-Grey Image Stage (No black rectangular box) */}
      <div
        onClick={() => openQuickView(product)}
        className="relative my-3 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#F7F7F7] cursor-pointer"
      >
        <img
          src={primaryImage}
          alt={`${product.name} - ${activeColorVariant?.color_name ?? ''}`}
          loading="lazy"
          className={`relative z-10 h-[88%] w-[88%] object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.14)] transition-all duration-500 ease-out group-hover:scale-106 ${
            alternateImage ? 'group-hover:opacity-0' : ''
          }`}
        />

        {alternateImage && (
          <img
            src={alternateImage}
            alt={`${product.name} alternate angle`}
            loading="lazy"
            className="absolute z-10 h-[88%] w-[88%] object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.14)] opacity-0 scale-95 transition-all duration-500 ease-out group-hover:opacity-100 group-hover:scale-106"
          />
        )}

        {/* Quick View Pill (Desktop Hover) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openQuickView(product);
          }}
          className="hidden sm:inline-flex absolute bottom-3 left-1/2 -translate-x-1/2 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 items-center gap-1.5 rounded-full bg-white/95 border border-[#EEEEEE] px-3.5 py-1.5 text-[11px] font-bold text-[#151515] shadow-md transition-all duration-300 hover:border-[#E50914] hover:text-[#E50914] cursor-pointer z-20"
        >
          <Eye className="h-3 w-3" />
          <span>Quick View</span>
        </button>

        {/* Inline Size Picker Drawer */}
        <AnimatePresence>
          {isSizePickerOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-x-2.5 bottom-2.5 z-30 rounded-xl bg-white/95 backdrop-blur-md border border-[#EEEEEE] p-3 shadow-xl"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">
                  Select Size (UK / EU)
                </span>
                <button
                  type="button"
                  onClick={() => setIsSizePickerOpen(false)}
                  aria-label="Close size selector"
                  className="text-[#777777] hover:text-[#151515] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {sizesForColor.map((s) => {
                  const dual = formatDualSize(s.uk_size);
                  return (
                    <button
                      key={s.uk_size}
                      type="button"
                      disabled={!s.in_stock}
                      onClick={() => handleSelectSizeAndAdd(s.uk_size)}
                      className={`min-w-[52px] px-2 py-1 rounded-lg text-center transition-colors ${
                        !s.in_stock
                          ? 'bg-[#F7F7F7] text-[#BBBBBB] line-through cursor-not-allowed'
                          : 'bg-[#F7F7F7] text-[#151515] hover:bg-[#E50914] hover:text-white cursor-pointer'
                      }`}
                    >
                      <span className="block text-[11px] font-bold leading-tight">
                        {dual.uk}
                      </span>
                      <span className="block text-[9px] opacity-75 leading-tight">
                        {dual.eu}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Product Details */}
      <div className="mt-1 flex flex-1 flex-col justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#777777]">
            {product.category}
          </p>
          <button
            type="button"
            onClick={() => openQuickView(product)}
            className="mt-0.5 text-left text-sm sm:text-base font-bold text-[#151515] hover:text-[#E50914] transition-colors line-clamp-1 cursor-pointer"
          >
            {product.name}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-sm sm:text-base font-extrabold text-[#151515]">
              {formatPrice(product.price)}
            </span>
            {product.compare_at_price &&
              product.compare_at_price > product.price && (
                <span className="text-xs text-[#777777] line-through">
                  {formatPrice(product.compare_at_price)}
                </span>
              )}
          </div>

          {/* Available Colour Swatches */}
          <div className="flex items-center gap-1.5">
            {uniqueColors.map((variant, idx) => (
              <button
                key={variant.id}
                type="button"
                aria-label={`Select color ${variant.color_name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedColorIdx(idx);
                }}
                className={`h-3.5 w-3.5 rounded-full border transition-transform cursor-pointer ${
                  idx === selectedColorIdx
                    ? 'scale-110 border-[#151515] ring-2 ring-[#E50914]/25'
                    : 'border-[#CCCCCC] opacity-80 hover:opacity-100'
                }`}
                style={{ backgroundColor: variant.color_hex }}
              />
            ))}
          </div>
        </div>

        {/* Refined Quick-Add Action (Always accessible on mobile & desktop) */}
        <div className="pt-2 border-t border-[#F2F2F2] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => openQuickView(product)}
            className="sm:hidden text-[11px] font-semibold text-[#777777] hover:text-[#151515] cursor-pointer"
          >
            Details
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsSizePickerOpen((open) => !open);
            }}
            className={`ml-auto inline-flex items-center justify-center gap-1.5 rounded-full px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              addedSize !== null
                ? 'bg-emerald-600 text-white'
                : isSizePickerOpen
                  ? 'bg-[#151515] text-white'
                  : 'bg-[#F7F7F7] text-[#151515] border border-[#E5E5E2] hover:bg-[#E50914] hover:border-[#E50914] hover:text-white'
            }`}
          >
            {addedSize !== null ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0" />
                <span>WhatsApp...</span>
              </>
            ) : (
              <>
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>Enquire</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
