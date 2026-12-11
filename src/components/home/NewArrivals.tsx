import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Eye,
  Heart,
} from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { formatDualSize } from '../../utils/sizing';
import { useStore } from '../../context/StoreContext';
import {
  SizeChartButton,
  SizeChartModal,
} from '../products/SizeChartModal';
import {
  buildSneakerEnquiryMessage,
  openWhatsAppEnquiry,
} from '../../utils/whatsapp';

export function NewArrivals() {
  const { products, openQuickView, toggleWishlist, isInWishlist } = useStore();
  const newArrivals = products.filter((p) => p.is_new_arrival);

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);

  const safeIndex =
    newArrivals.length > 0 ? activeIndex % newArrivals.length : 0;
  const activeProduct = newArrivals[safeIndex] ?? null;

  const handleSelectProduct = (idx: number) => {
    setActiveIndex(idx);
    setSelectedSize(null);
  };

  const stepProduct = (dir: 1 | -1) => {
    if (newArrivals.length === 0) return;
    const next = (safeIndex + dir + newArrivals.length) % newArrivals.length;
    handleSelectProduct(next);
  };

  if (!activeProduct) return null;

  const activeVariant = activeProduct.variants[0];
  const heroImage =
    activeVariant?.image_url ||
    activeProduct.images?.[0]?.image_url ||
    '/images/hero-1.png';
  const wishlisted = isInWishlist(activeProduct.id);
  const displayPrice = activeProduct.sale_price ?? activeProduct.price;
  const chosenSize =
    selectedSize ??
    activeProduct.sizes.find((s) => s.in_stock)?.uk_size ??
    activeProduct.sizes[0]?.uk_size ??
    8;

  const handleWhatsAppEnquire = () => {
    openWhatsAppEnquiry(
      buildSneakerEnquiryMessage({
        name: activeProduct.name,
        category: activeProduct.category,
        color: activeVariant?.color_name ?? 'Standard',
        size: chosenSize,
        quantity: 1,
        price: displayPrice,
      })
    );
  };

  return (
    <section
      id="new-arrivals"
      aria-labelledby="arrivals-heading"
      className="editorial-grain relative overflow-hidden py-20 sm:py-28 bg-[#ECECE9] border-t border-black/10 text-[#151515]"
    >
      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Top Editorial Header */}
        <div className="flex flex-wrap items-end justify-between gap-6 pb-8 border-b border-black/15">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#E50914] mb-3">
              04 // LOOKBOOK RELEASES
            </p>
            <h2
              id="arrivals-heading"
              className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tighter leading-[0.88] text-[#151515]"
            >
              New Arrivals.
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#555555] mr-2">
              {String(safeIndex + 1).padStart(2, '0')} /{' '}
              {String(newArrivals.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => stepProduct(-1)}
              aria-label="Previous new arrival"
              className="flex h-10 w-10 items-center justify-center border border-black/20 bg-white text-[#151515] transition-colors hover:border-[#E50914] hover:bg-[#E50914] hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => stepProduct(1)}
              aria-label="Next new arrival"
              className="flex h-10 w-10 items-center justify-center border border-black/20 bg-white text-[#151515] transition-colors hover:border-[#E50914] hover:bg-[#E50914] hover:text-white cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Distinct Lookbook Split Stage (Different from Trending Grid) */}
        <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 border border-black/15 bg-white">
          {/* Oversized Masked Product Stage */}
          <div
            onClick={() => openQuickView(activeProduct)}
            className="lg:col-span-7 relative flex flex-col items-center justify-center overflow-hidden bg-[#F2F2F0] aspect-[4/3] lg:aspect-auto lg:min-h-[470px] cursor-pointer"
          >
            {/* Subtle Halftone Background Accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-4 left-4 h-32 w-32 halftone-pattern opacity-40"
            />

            {/* Giant Ghost Index */}
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute bottom-3 left-5 text-6xl sm:text-8xl font-black tracking-tighter text-black/[0.06] leading-none"
            >
              {String(safeIndex + 1).padStart(2, '0')}
            </span>

            <AnimatePresence mode="wait">
              <motion.img
                key={activeProduct.id}
                src={heroImage}
                alt={activeProduct.name}
                initial={{ opacity: 0, scale: 0.94, x: 24 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.96, x: -24 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 h-[78%] w-[82%] object-contain mix-blend-multiply"
              />
            </AnimatePresence>

            {/* Grounded Elliptical Shoe Contact Shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none relative z-0 -mt-3 h-4 w-[52%] max-w-[320px] rounded-full bg-black/15 blur-md"
            />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleWishlist(activeProduct.id);
              }}
              aria-label={
                wishlisted
                  ? `Remove ${activeProduct.name} from wishlist`
                  : `Add ${activeProduct.name} to wishlist`
              }
              className={`absolute top-4 right-4 z-20 flex h-10 w-10 items-center justify-center border transition-colors cursor-pointer ${
                wishlisted
                  ? 'border-[#E50914] bg-[#E50914] text-white'
                  : 'border-black/15 bg-white text-[#151515] hover:border-[#E50914] hover:text-[#E50914]'
              }`}
            >
              <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Minimalist Editorial Spec Sheet */}
          <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-10 lg:border-l border-t lg:border-t-0 border-black/15">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="bg-[#E50914] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                  NEW RELEASE
                </span>
                <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#666666]">
                  {activeProduct.category}
                </span>
              </div>

              <h3 className="text-2xl sm:text-4xl font-black uppercase tracking-tight leading-[0.95] text-[#151515]">
                {activeProduct.name}
              </h3>

              <p className="mt-3 text-xs sm:text-sm text-[#666666] leading-relaxed">
                {activeProduct.subtitle || activeProduct.description}
              </p>

              <p className="mt-5 text-2xl sm:text-3xl font-black text-[#151515]">
                {formatPrice(displayPrice)}
              </p>

              {/* Compact UK / EU Size Selector */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#666666]">
                    Select Size (UK / EU)
                  </p>
                  <SizeChartButton onClick={() => setIsSizeChartOpen(true)} />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeProduct.sizes.map((s) => {
                    const isSelected = chosenSize === s.uk_size;
                    const dual = formatDualSize(s.uk_size);
                    return (
                      <button
                        key={s.uk_size}
                        type="button"
                        disabled={!s.in_stock}
                        onClick={() => setSelectedSize(s.uk_size)}
                        className={`min-w-[58px] px-2.5 py-1.5 text-center border transition-colors ${
                          !s.in_stock
                            ? 'border-black/10 bg-[#F5F5F2] text-[#BBBBBB] line-through cursor-not-allowed'
                            : isSelected
                              ? 'border-[#151515] bg-[#151515] text-white cursor-pointer'
                              : 'border-black/15 bg-white text-[#151515] hover:border-[#E50914] cursor-pointer'
                        }`}
                      >
                        <span className="block text-xs font-bold leading-tight">
                          {dual.uk}
                        </span>
                        <span
                          className={`block text-[10px] leading-tight ${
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
            </div>

            <div className="mt-8 pt-6 border-t border-black/10 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleWhatsAppEnquire}
                className="flex-1 min-w-[190px] inline-flex items-center justify-center gap-2 bg-[#E50914] px-5 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#C9000D] transition-colors cursor-pointer"
              >
                <span>Enquire on WhatsApp</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => openQuickView(activeProduct)}
                className="inline-flex items-center justify-center gap-2 border border-black/20 bg-white px-4 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#151515] hover:border-[#151515] transition-colors cursor-pointer"
              >
                <Eye className="h-4 w-4" />
                <span>Details</span>
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Lookbook Filmstrip */}
        <div
          ref={stripRef}
          className="mt-4 flex gap-3 overflow-x-auto no-scrollbar pb-1"
        >
          {newArrivals.map((item, idx) => {
            const isSelected = idx === safeIndex;
            const thumbUrl =
              item.variants[0]?.image_url ||
              item.images?.[0]?.image_url ||
              '/images/hero-1.png';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectProduct(idx)}
                className={`group shrink-0 w-44 sm:w-52 border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#E50914] bg-white'
                    : 'border-black/12 bg-white/70 hover:bg-white hover:border-black/30'
                }`}
              >
                <div className="relative aspect-[16/10] w-full bg-[#E5E5E1] flex items-center justify-center overflow-hidden">
                  <span className="absolute top-2 left-2 text-[10px] font-mono font-bold text-[#151515]/70">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <img
                    src={thumbUrl}
                    alt={item.name}
                    loading="lazy"
                    className="h-[80%] w-[80%] object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-108"
                  />
                  {isSelected && (
                    <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#E50914]" />
                  )}
                </div>
                <div className="p-2.5 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-tight text-[#151515] truncate">
                    {item.name}
                  </span>
                  <span className="text-[11px] font-mono text-[#666666] shrink-0">
                    {formatPrice(item.sale_price ?? item.price)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <SizeChartModal
        isOpen={isSizeChartOpen}
        onClose={() => setIsSizeChartOpen(false)}
        selectedUkSize={chosenSize}
      />
    </section>
  );
}
