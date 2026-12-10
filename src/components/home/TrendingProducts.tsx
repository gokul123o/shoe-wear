import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Eye, Heart, Plus, X } from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { formatDualSize } from '../../utils/sizing';
import { useStore } from '../../context/StoreContext';
import type { CategorySlug, Product } from '../../types/product';
import {
  buildSneakerEnquiryMessage,
  openWhatsAppEnquiry,
} from '../../utils/whatsapp';

interface DropGalleryTileProps {
  product: Product;
  index: number;
  featuredWide?: boolean;
}

function DropGalleryTile({
  product,
  index,
  featuredWide = false,
}: DropGalleryTileProps) {
  const { openQuickView, toggleWishlist, isInWishlist } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [isSizePickerOpen, setIsSizePickerOpen] = useState(false);
  const [enquiredSize, setEnquiredSize] = useState<number | null>(null);

  const wishlisted = isInWishlist(product.id);
  const activeColorVariant =
    product.variants[selectedColorIdx] ?? product.variants[0];
  const primaryImage =
    activeColorVariant?.image_url ||
    product.images?.[0]?.image_url ||
    '/images/hero-1.png';

  const alternateImage = useMemo(() => {
    const altVariant = product.variants.find(
      (v, idx) =>
        idx !== selectedColorIdx && v.image_url && v.image_url !== primaryImage
    );
    if (altVariant) return altVariant.image_url;

    const altProductImg = product.images?.find(
      (img) => img.image_url && img.image_url !== primaryImage
    );
    return altProductImg?.image_url ?? null;
  }, [product.variants, product.images, selectedColorIdx, primaryImage]);

  const sizesForColor = useMemo(() => {
    if (!activeColorVariant) return product.sizes;
    const colorVariants = product.variants.filter(
      (v) => v.color_name === activeColorVariant.color_name
    );
    if (colorVariants.some((v) => v.size !== undefined)) {
      return product.sizes.map((s) => {
        const match = colorVariants.find((v) => v.size === s.uk_size);
        return {
          uk_size: s.uk_size,
          in_stock: match ? match.stock_count > 0 : s.in_stock,
        };
      });
    }
    return product.sizes;
  }, [product.sizes, product.variants, activeColorVariant]);

  const uniqueColorVariants = useMemo(() => {
    const seen = new Set<string>();
    return product.variants.filter((v) => {
      if (seen.has(v.color_name)) return false;
      seen.add(v.color_name);
      return true;
    });
  }, [product.variants]);

  const handleEnquireSize = (ukSize: number) => {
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
    setEnquiredSize(ukSize);
    setIsSizePickerOpen(false);
    window.setTimeout(() => setEnquiredSize(null), 2000);
  };

  const displayIndex = String(index + 1).padStart(2, '0');
  const displayPrice = product.sale_price ?? product.price;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative flex flex-col border border-white/12 bg-[#1A1A1D] transition-colors duration-300 hover:border-[#E50914]/70 ${
        featuredWide ? 'lg:grid lg:grid-cols-12' : ''
      }`}
    >
      {/* Large Studio Image Stage */}
      <div
        onClick={() => openQuickView(product)}
        className={`relative flex items-center justify-center overflow-hidden bg-[#EAEAE6] cursor-pointer ${
          featuredWide
            ? 'lg:col-span-7 aspect-[4/3] lg:aspect-auto lg:min-h-[380px]'
            : 'aspect-[4/3]'
        }`}
      >
        {/* Top-left Index + Badge */}
        <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-2">
          <span className="bg-[#151515] px-2 py-0.5 text-[10px] font-mono font-bold tracking-widest text-white">
            {displayIndex}
          </span>
          {product.badge && (
            <span className="bg-[#E50914] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
              {product.badge}
            </span>
          )}
        </div>

        {/* Top-right Wishlist */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          className={`absolute top-3.5 right-3.5 z-20 flex h-9 w-9 items-center justify-center border transition-colors cursor-pointer ${
            wishlisted
              ? 'border-[#E50914] bg-[#E50914] text-white'
              : 'border-black/15 bg-white/90 text-[#151515] hover:border-[#E50914] hover:text-[#E50914]'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Dominant Sneaker Photography */}
        <img
          src={primaryImage}
          alt={product.name}
          loading="lazy"
          className={`relative z-10 h-[86%] w-[86%] object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.2)] transition-all duration-500 ease-out group-hover:scale-108 ${
            alternateImage ? 'group-hover:opacity-0' : ''
          }`}
        />

        {alternateImage && (
          <img
            src={alternateImage}
            alt={`${product.name} alternate view`}
            loading="lazy"
            className="absolute z-10 h-[86%] w-[86%] object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.2)] opacity-0 scale-95 transition-all duration-500 ease-out group-hover:opacity-100 group-hover:scale-108"
          />
        )}

        {/* Quick View Hover Pill */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openQuickView(product);
          }}
          className="hidden sm:inline-flex absolute bottom-3.5 left-3.5 z-20 items-center gap-1.5 border border-black/15 bg-white/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#151515] opacity-0 translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 hover:border-[#E50914] hover:text-[#E50914] cursor-pointer"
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
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-x-3 bottom-3 z-30 border border-black/15 bg-white/95 backdrop-blur-md p-3 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#555555]">
                  Select Size (UK / EU) → WhatsApp
                </span>
                <button
                  type="button"
                  onClick={() => setIsSizePickerOpen(false)}
                  aria-label="Close size picker"
                  className="text-[#555555] hover:text-[#151515] cursor-pointer"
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
                      onClick={() => handleEnquireSize(s.uk_size)}
                      className={`min-w-[52px] px-2 py-1 text-center transition-colors ${
                        !s.in_stock
                          ? 'bg-[#EAEAE6] text-[#AAAAAA] line-through cursor-not-allowed'
                          : 'bg-[#EAEAE6] text-[#151515] hover:bg-[#E50914] hover:text-white cursor-pointer'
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

      {/* Minimal Editorial Metadata & Quick Enquire */}
      <div
        className={`flex flex-col justify-between p-4 sm:p-5 ${
          featuredWide ? 'lg:col-span-5 lg:p-7' : ''
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-400">
              {product.category}
            </span>

            {uniqueColorVariants.length > 0 && (
              <div className="flex items-center gap-1.5">
                {uniqueColorVariants.map((variant, idx) => {
                  const isSelected = idx === selectedColorIdx;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedColorIdx(idx);
                      }}
                      aria-label={`Select color ${variant.color_name}`}
                      className={`h-3.5 w-3.5 rounded-full transition-transform cursor-pointer ${
                        isSelected
                          ? 'ring-2 ring-white ring-offset-2 ring-offset-[#1A1A1D] scale-110'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: variant.color_hex }}
                    />
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => openQuickView(product)}
            className="mt-2 text-left cursor-pointer group/title"
          >
            <h3
              className={`font-black uppercase tracking-tight text-white transition-colors group-hover/title:text-[#E50914] ${
                featuredWide
                  ? 'text-xl sm:text-2xl lg:text-3xl leading-[0.95]'
                  : 'text-sm sm:text-base leading-snug line-clamp-1'
              }`}
            >
              {product.name}
            </h3>
          </button>

          {featuredWide && product.subtitle && (
            <p className="mt-2.5 text-xs sm:text-sm text-zinc-400 leading-relaxed line-clamp-2">
              {product.subtitle}
            </p>
          )}
        </div>

        <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between gap-3">
          <span className="text-base sm:text-lg font-extrabold text-white">
            {formatPrice(displayPrice)}
          </span>

          <button
            type="button"
            onClick={() => setIsSizePickerOpen((open) => !open)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              enquiredSize !== null
                ? 'bg-emerald-500 text-white'
                : isSizePickerOpen
                  ? 'bg-[#E50914] text-white'
                  : 'border border-white/20 bg-transparent text-white hover:border-[#E50914] hover:bg-[#E50914]'
            }`}
          >
            {enquiredSize !== null ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>Quick Enquire</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function TrendingProducts() {
  const {
    products,
    categories,
    isCatalogLoading,
    activeCategory,
    setActiveCategory,
    activeGender,
    setActiveGender,
  } = useStore();
  const [showAll, setShowAll] = useState(false);
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>(
    'default'
  );

  const filteredProducts = useMemo(() => {
    const base = products.filter((product) => {
      const matchCategory =
        activeCategory === 'all' || product.category === activeCategory;
      const matchGender =
        activeGender === 'all' ||
        product.gender === activeGender ||
        product.gender === 'unisex';
      if (activeCategory === 'all' && activeGender === 'all' && !showAll) {
        return product.is_trending;
      }
      return matchCategory && matchGender;
    });

    if (sortBy === 'price_asc') {
      return [...base].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price_desc') {
      return [...base].sort((a, b) => b.price - a.price);
    }
    return base;
  }, [products, activeCategory, activeGender, showAll, sortBy]);

  const filterChips: Array<{ label: string; slug: CategorySlug | 'all' }> = [
    { label: 'All', slug: 'all' },
    ...categories.map((c) => ({ label: c.name, slug: c.slug })),
  ];

  const useAsymmetricLead = filteredProducts.length >= 2;

  return (
    <section
      id="trending"
      aria-labelledby="trending-heading"
      className="editorial-grain editorial-grain-dark relative overflow-hidden py-20 sm:py-28 bg-[#151515] text-white"
    >
      {/* Subtle Light Halftone Corner Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 halftone-pattern-light opacity-35"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Brutalist Gallery Header */}
        <div className="flex flex-wrap items-end justify-between gap-6 pb-8 border-b border-white/15">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#E50914] mb-3">
              02 // PRODUCT DROP GALLERY
            </p>
            <h2
              id="trending-heading"
              className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tighter leading-[0.88] text-white"
            >
              {activeGender !== 'all'
                ? `${activeGender === 'men' ? "Men's" : "Women's"} Drop.`
                : 'Trending Now.'}
            </h2>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as 'default' | 'price_asc' | 'price_desc'
                )
              }
              className="border border-white/15 bg-[#1E1E21] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white focus:border-[#E50914] focus:outline-none cursor-pointer"
            >
              <option value="default">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setShowAll((prev) => !prev);
                setActiveCategory('all');
                setActiveGender('all');
              }}
              className="group inline-flex items-center gap-2 border border-[#E50914] bg-[#E50914]/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#E50914] transition-colors cursor-pointer"
            >
              <span>{showAll ? 'Trending Only' : 'View Archive'}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>

        {/* Architectural Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-6">
          {filterChips.map((chip) => {
            const isActive = activeCategory === chip.slug;
            return (
              <button
                key={chip.slug}
                type="button"
                onClick={() => {
                  setActiveCategory(chip.slug);
                  if (chip.slug === 'all') setActiveGender('all');
                }}
                className={`shrink-0 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#E50914] text-white'
                    : 'border border-white/12 bg-[#1D1D20] text-zinc-400 hover:border-white/40 hover:text-white'
                }`}
              >
                {chip.label}
              </button>
            );
          })}

          {activeGender !== 'all' && (
            <button
              type="button"
              onClick={() => setActiveGender('all')}
              className="shrink-0 border border-[#E50914] bg-[#E50914]/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#E50914] hover:bg-[#E50914]/25 transition-colors cursor-pointer"
            >
              {activeGender === 'men' ? 'Men' : 'Women'} ×
            </button>
          )}
        </div>

        {/* Asymmetric Gallery Grid */}
        {isCatalogLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
            {[1, 2, 3, 4].map((skeleton, idx) => (
              <div
                key={skeleton}
                className={`border border-white/10 bg-[#1D1D20] p-5 animate-pulse ${
                  idx === 0
                    ? 'md:col-span-7'
                    : idx === 1
                      ? 'md:col-span-5'
                      : 'md:col-span-4'
                }`}
              >
                <div className="aspect-[4/3] w-full bg-white/10" />
                <div className="mt-4 h-3 w-20 bg-white/10" />
                <div className="mt-2 h-5 w-2/3 bg-white/10" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5">
            {filteredProducts.map((product, idx) => {
              let spanClass = 'sm:col-span-1 lg:col-span-4';
              let featuredWide = false;

              if (useAsymmetricLead) {
                if (idx === 0) {
                  spanClass = 'sm:col-span-2 lg:col-span-7';
                  featuredWide = true;
                } else if (idx === 1) {
                  spanClass = 'sm:col-span-1 lg:col-span-5';
                }
              }

              return (
                <div key={product.id} className={spanClass}>
                  <DropGalleryTile
                    product={product}
                    index={idx}
                    featuredWide={featuredWide}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="border border-white/12 bg-[#1A1A1D] p-12 text-center">
            <p className="text-zinc-400 text-sm">
              No footwear found for this filter.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
