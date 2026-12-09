import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Eye, Heart } from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { useStore } from '../../context/StoreContext';
import type { Product, ProductVariant } from '../../types/product';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { openQuickView, toggleWishlist, isInWishlist } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);

  // Deduplicate variants by color_name so each colorway renders once
  const uniqueColors = useMemo(() => {
    const map = new Map<string, ProductVariant>();
    for (const v of product.variants) {
      if (!map.has(v.color_name)) {
        map.set(v.color_name, v);
      }
    }
    return Array.from(map.values());
  }, [product.variants]);

  const activeVariant =
    uniqueColors[selectedColorIdx] ?? uniqueColors[0] ?? product.variants[0];
  const wishlisted = isInWishlist(product.id);

  const badgeStyle =
    product.badge === 'New'
      ? 'bg-emerald-500/90 text-black'
      : product.badge === 'Best Seller'
        ? 'bg-amber-400/95 text-black'
        : 'bg-indigo-500/90 text-white';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col rounded-2xl bg-[#0e0f14] border border-white/[0.07] p-3.5 sm:p-4 transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-[0_20px_45px_rgba(0,0,0,0.65)]"
    >
      {/* Top Row: Badge & Wishlist */}
      <div className="relative z-10 flex items-center justify-between gap-2 min-h-[28px]">
        {product.badge ? (
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold tracking-wide uppercase ${badgeStyle}`}
          >
            {product.badge}
          </span>
        ) : (
          <span />
        )}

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
              ? 'border-rose-500/40 bg-rose-500/15 text-rose-400'
              : 'border-white/10 bg-white/[0.04] text-zinc-400 hover:text-white hover:border-white/25'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${wishlisted ? 'fill-current' : ''}`} />
        </motion.button>
      </div>

      {/* Product Image Stage */}
      <div
        onClick={() => openQuickView(product)}
        className="relative my-2 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-[#070709] cursor-pointer"
      >
        <div
          aria-hidden="true"
          className="absolute h-28 w-28 rounded-full blur-2xl opacity-25 transition-opacity duration-500 group-hover:opacity-45"
          style={{ backgroundColor: activeVariant?.accent_glow ?? '#3b82f6' }}
        />

        <img
          src={activeVariant?.image_url ?? product.default_image}
          alt={`${product.name} - ${activeVariant?.color_name ?? ''}`}
          loading="lazy"
          className="relative z-10 h-[86%] w-[86%] object-contain sneaker-blend transition-transform duration-500 ease-out group-hover:scale-108 group-hover:-rotate-2"
        />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openQuickView(product);
          }}
          className="hidden sm:inline-flex absolute bottom-2.5 left-1/2 -translate-x-1/2 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-[11px] font-semibold text-black shadow-lg transition-all duration-300 cursor-pointer z-20"
        >
          <Eye className="h-3 w-3" />
          <span>Quick View</span>
        </button>
      </div>

      {/* Details */}
      <div className="mt-2 flex flex-1 flex-col justify-between gap-2">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-zinc-500">
            {product.category}
          </p>
          <button
            type="button"
            onClick={() => openQuickView(product)}
            className="mt-0.5 text-left text-sm sm:text-base font-semibold text-white hover:text-indigo-300 transition-colors line-clamp-1 cursor-pointer"
          >
            {product.name}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-2">
            <span className="text-sm sm:text-base font-bold text-zinc-100">
              {formatPrice(product.price)}
            </span>
            {product.compare_at_price && (
              <span className="text-xs text-zinc-500 line-through">
                {formatPrice(product.compare_at_price)}
              </span>
            )}
          </div>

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
                    ? 'scale-110 border-white ring-1 ring-white/40'
                    : 'border-white/25 opacity-75 hover:opacity-100'
                }`}
                style={{ backgroundColor: variant.color_hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
