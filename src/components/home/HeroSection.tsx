import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { useStore } from '../../context/StoreContext';
import type { Product } from '../../types/product';

const FALLBACK_CUTOUTS = [
  '/images/hero-1.webp',
  '/images/hero-2.webp',
  '/images/hero-3.webp',
  '/images/hero-4.webp',
  '/images/hero-5.webp',
];

function resolveTransparentHeroImage(product: Product, index: number): string {
  const variantImg = product.variants[0]?.image_url ?? '';
  const primaryImg = product.images?.[0]?.image_url ?? '';
  const candidate = variantImg || primaryImg;
  if (candidate && /\.(png|webp)(\?.*)?$/i.test(candidate)) {
    return candidate;
  }
  return FALLBACK_CUTOUTS[index % FALLBACK_CUTOUTS.length];
}

export function HeroSection() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { products, openQuickView } = useStore();

  const [activeIndex, setActiveIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const lockTimerRef = useRef<number | null>(null);

  // Build up to 5 featured shoes from Supabase catalog
  const heroProducts = useMemo(() => {
    const featured = products.filter((p) => p.is_featured);
    const rest = products.filter((p) => !p.is_featured);
    return [...featured, ...rest].slice(0, 5);
  }, [products]);

  const slideCount = Math.max(heroProducts.length, 1);
  const safeIndex = activeIndex % slideCount;
  const activeProduct = heroProducts[safeIndex] ?? null;

  const activeImage = activeProduct
    ? resolveTransparentHeroImage(activeProduct, safeIndex)
    : FALLBACK_CUTOUTS[0];

  // Defer preloading slides 2-5 until after initial hero paint
  useEffect(() => {
    if (heroProducts.length <= 1) return;
    const timer = window.setTimeout(() => {
      heroProducts.slice(1).forEach((product, idx) => {
        const src = resolveTransparentHeroImage(product, idx + 1);
        const img = new Image();
        img.src = src;
      });
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [heroProducts]);

  useEffect(() => {
    return () => {
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
    };
  }, []);

  // Gentle spring-damped desktop pointer parallax
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const parallaxX = useSpring(rawX, { stiffness: 120, damping: 24 });
  const parallaxY = useSpring(rawY, { stiffness: 120, damping: 24 });
  const bgParallaxX = useSpring(useMotionValue(0), {
    stiffness: 80,
    damping: 26,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    rawX.set(nx * 22);
    rawY.set(ny * 14);
    bgParallaxX.set(-nx * 16);
  };

  const handlePointerLeave = () => {
    if (prefersReducedMotion) return;
    rawX.set(0);
    rawY.set(0);
    bgParallaxX.set(0);
  };

  const triggerSlideChange = (nextIndex: number) => {
    if (slideCount <= 1 || isTransitioning) return;
    const normalized = (nextIndex + slideCount) % slideCount;
    if (normalized === safeIndex) return;

    setIsTransitioning(true);
    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
    }
    // Safety unlock in case animation completes early/late
    lockTimerRef.current = window.setTimeout(() => {
      setIsTransitioning(false);
    }, 2400);

    setActiveIndex(normalized);
  };

  const handleNext = () => triggerSlideChange(safeIndex + 1);
  const handlePrev = () => triggerSlideChange(safeIndex - 1);

  const displayPrice = activeProduct
    ? activeProduct.sale_price ?? activeProduct.price
    : 0;
  const slideNumber = String(safeIndex + 1).padStart(2, '0');
  const totalNumber = String(slideCount).padStart(2, '0');

  return (
    <section
      id="hero"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="TaperedX Featured Sneaker Carousel"
      className="relative min-h-[100dvh] w-full overflow-hidden flex flex-col justify-between pt-20 pb-8 sm:pt-24 sm:pb-10 lg:py-0"
      style={{
        background:
          'linear-gradient(135deg, #B80012 0%, #E50920 52%, #99000A 100%)',
      }}
    >
      {/* Atmospheric radial depth lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 66% 46%, rgba(255, 255, 255, 0.14) 0%, rgba(184, 0, 18, 0) 52%), radial-gradient(circle at 18% 85%, rgba(80, 0, 8, 0.45) 0%, transparent 55%)',
        }}
      />

      {/* Subtle architectural dot matrix accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:grid grid-cols-5 gap-2 absolute top-28 right-8 opacity-25"
      >
        {Array.from({ length: 20 }).map((_, i) => (
          <span key={i} className="h-1 w-1 rounded-full bg-white" />
        ))}
      </div>

      {/* Huge faded TAPEREDX background typography behind the shoe */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { x: bgParallaxX }}
        initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-x-0 top-[28%] sm:top-[32%] lg:top-[45%] -translate-y-1/2 z-0 flex items-center justify-center overflow-hidden select-none"
      >
        <span className="font-black uppercase tracking-[-0.04em] leading-none text-white/[0.17] drop-shadow-[0_12px_40px_rgba(60,0,6,0.3)] text-[20vw] sm:text-[17vw] lg:text-[16vw] whitespace-nowrap">
          TAPEREDX
        </span>
      </motion.div>

      {/* Main Campaign Stage */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 flex flex-col justify-between lg:block lg:min-h-screen px-5 sm:px-8 lg:px-14">
        {/* Centre-Right Single Falling & Rising Sneaker Stage */}
        <div className="order-1 lg:absolute lg:right-[4%] xl:right-[6%] lg:top-[46%] lg:-translate-y-1/2 lg:w-[50vw] lg:max-w-[700px] flex flex-col items-center justify-center pt-4 sm:pt-8 lg:pt-0">
          {/* Soft circular glow behind the sneaker */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[260px] h-[260px] sm:w-[390px] sm:h-[390px] lg:w-[520px] lg:h-[520px] rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 255, 255, 0.26) 0%, rgba(229, 9, 32, 0.2) 48%, transparent 74%)',
            }}
          />

          {/* Pointer Parallax Wrapper */}
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { x: parallaxX, y: parallaxY }
            }
            className="relative z-10 w-full max-w-[320px] sm:max-w-[460px] lg:max-w-none flex items-center justify-center min-h-[240px] sm:min-h-[340px] lg:min-h-[420px]"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={`slide-${safeIndex}`}
                initial={{ opacity: 0, y: -560, x: 70, rotate: -24, scale: 0.86 }}
                animate={{
                  opacity: [0, 1, 1, 1, 1],
                  y: [-560, 20, -10, 3, 0],
                  x: [70, -4, 2, 0, 0],
                  rotate: [-24, -4, -9.5, -6.5, -7],
                  scale: [0.86, 1.03, 0.985, 1.005, 1],
                }}
                exit={{
                  opacity: 0,
                  y: -460,
                  rotate: 16,
                  scale: 0.9,
                  transition: { duration: 0.5, ease: [0.4, 0, 1, 1] },
                }}
                transition={{
                  duration: 1.75,
                  times: [0, 0.62, 0.78, 0.9, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
                onAnimationComplete={() => {
                  if (lockTimerRef.current !== null) {
                    window.clearTimeout(lockTimerRef.current);
                    lockTimerRef.current = null;
                  }
                  setIsTransitioning(false);
                }}
                onClick={() => activeProduct && openQuickView(activeProduct)}
                title={
                  activeProduct ? `Quick view ${activeProduct.name}` : undefined
                }
                className="w-full cursor-pointer will-change-transform"
              >
                {/* Gentle 3D floating motion after settling */}
                <motion.div
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : { y: [0, -10, 0], rotate: [0, 0.8, 0] }
                  }
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : {
                          duration: 3.4,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: 1.75,
                        }
                  }
                >
                  <img
                    src={activeImage}
                    alt={activeProduct?.name ?? 'TaperedX featured sneaker'}
                    width={700}
                    height={480}
                    fetchPriority="high"
                    decoding="async"
                    draggable={false}
                    className="w-full h-auto max-h-[300px] sm:max-h-[400px] lg:max-h-[480px] object-contain drop-shadow-[0_32px_44px_rgba(40,0,5,0.58)]"
                  />
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Grounded Contact Shadow + Circular Impact Ripple */}
          <div className="relative mt-1 flex items-center justify-center w-full h-10 pointer-events-none">
            <AnimatePresence mode="wait">
              <motion.div
                key={`shadow-slide-${safeIndex}`}
                aria-hidden="true"
                initial={{ scaleX: 0.25, opacity: 0 }}
                animate={{
                  scaleX: [0.25, 1.1, 0.92, 1.02, 1],
                  opacity: [0, 0.52, 0.34, 0.44, 0.42],
                }}
                exit={{ opacity: 0, scaleX: 0.35, transition: { duration: 0.3 } }}
                transition={{
                  duration: 1.75,
                  times: [0, 0.62, 0.78, 0.9, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="w-[50%] max-w-[340px] h-5 rounded-full blur-xl bg-black/45"
              />
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.div
                key={`ripple-slide-${safeIndex}`}
                aria-hidden="true"
                initial={{ scale: 0.35, opacity: 0 }}
                animate={{ scale: [0.35, 1.4], opacity: [0.65, 0] }}
                transition={{
                  duration: 0.85,
                  delay: 1.05,
                  ease: 'easeOut',
                }}
                className="absolute w-44 sm:w-64 h-8 rounded-full border border-white/50"
              />
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom-Left Featured Product Editorial Block */}
        <div className="order-2 mt-6 sm:mt-8 lg:mt-0 lg:absolute lg:left-14 lg:bottom-[10%] max-w-[440px] z-20 flex flex-col items-start text-left">
          <AnimatePresence mode="wait">
            <motion.div
              key={`meta-${activeProduct?.id ?? safeIndex}`}
              initial={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -14 }
              }
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              <div className="flex items-center gap-2.5 mb-2.5">
                <span className="text-[11px] font-bold tracking-[0.26em] uppercase text-white/90">
                  {activeProduct?.badge
                    ? `${activeProduct.badge} // ${activeProduct.category}`
                    : `FEATURED // ${activeProduct?.category ?? 'COLLECTION'}`}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl xl:text-[2.9rem] font-black tracking-tight leading-[0.98] text-white uppercase drop-shadow-[0_4px_20px_rgba(0,0,0,0.22)]">
                {activeProduct?.name ?? 'MOVE DIFFERENT.'}
              </h1>

              {activeProduct && (
                <p className="mt-2.5 text-xl sm:text-2xl font-extrabold text-white/95">
                  {formatPrice(displayPrice)}
                </p>
              )}

              <p className="mt-2.5 text-xs sm:text-sm text-white/90 font-normal leading-relaxed max-w-[38ch] line-clamp-2">
                {activeProduct?.subtitle ||
                  activeProduct?.description ||
                  'Discover sneakers designed for those who refuse to follow the ordinary.'}
              </p>

              {/* Shop Now & Collection CTAs */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    activeProduct
                      ? openQuickView(activeProduct)
                      : document
                          .getElementById('trending')
                          ?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-extrabold tracking-wide uppercase text-[#B80012] shadow-[0_14px_30px_rgba(0,0,0,0.22)] transition-transform hover:scale-[1.03] active:scale-[0.97] hover:bg-[#F7F7F7] cursor-pointer"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById('trending')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="inline-flex items-center justify-center rounded-full border border-white/45 bg-white/10 px-5 py-3 text-xs font-bold tracking-wide uppercase text-white backdrop-blur-sm transition-colors hover:bg-white/20 cursor-pointer"
                >
                  Explore Drop
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom-Right Interactive Carousel Controls & 5 Progress Indicators */}
        <div className="order-3 mt-8 lg:mt-0 lg:absolute lg:right-14 lg:bottom-[10%] z-20 flex items-center justify-between lg:justify-end gap-5">
          {/* Counter + 5 Progress Indicators */}
          <div className="flex items-center gap-3.5">
            <span className="text-xs font-mono font-bold tracking-[0.18em] text-white">
              {slideNumber}
              <span className="text-white/50"> / {totalNumber}</span>
            </span>

            <div
              className="flex items-center gap-1.5"
              role="tablist"
              aria-label="Featured sneakers"
            >
              {Array.from({ length: slideCount }).map((_, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show featured sneaker ${idx + 1}`}
                    disabled={isTransitioning}
                    onClick={() => triggerSlideChange(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer disabled:cursor-wait ${
                      isActive
                        ? 'w-8 bg-white'
                        : 'w-4 bg-white/35 hover:bg-white/65'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Previous / Next Navigation Arrows */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              disabled={isTransitioning || slideCount <= 1}
              aria-label="Previous featured sneaker"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/35 bg-black/20 text-white backdrop-blur-sm transition-all hover:bg-white hover:text-[#B80012] disabled:opacity-45 disabled:cursor-wait cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={isTransitioning || slideCount <= 1}
              aria-label="Next featured sneaker"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/35 bg-black/20 text-white backdrop-blur-sm transition-all hover:bg-white hover:text-[#B80012] disabled:opacity-45 disabled:cursor-wait cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
