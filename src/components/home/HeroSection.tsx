import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPrice } from '../../config/brand';
import { ShoeCarousel } from './ShoeCarousel';

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { heroSlides, products, openQuickView } = useStore();

  const totalSlides = heroSlides.length;
  const safeIndex = totalSlides > 0 ? activeIndex % totalSlides : 0;
  const activeSlide = heroSlides[safeIndex];

  const handleNext = useCallback(() => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const handlePrev = useCallback(() => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const handleSelectSlide = (index: number) => {
    if (index === activeIndex) return;
    setDirection(index > activeIndex ? 1 : -1);
    setActiveIndex(index);
  };

  const handleShopNow = () => {
    if (!activeSlide) return;
    const matched =
      products.find((p) => p.id === activeSlide.product_id) ?? products[0];
    if (matched) openQuickView(matched);
  };

  // Keyboard arrow navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  const formattedCounter = `${String(activeIndex + 1).padStart(2, '0')} / ${String(
    totalSlides
  ).padStart(2, '0')}`;
  const progressPercent = ((activeIndex + 1) / totalSlides) * 100;

  return (
    <section
      id="hero"
      aria-label="Featured Footwear Showcase"
      className="relative min-h-[92vh] lg:min-h-screen w-full overflow-hidden bg-[#060608] flex flex-col justify-between pt-24 pb-8 sm:pb-10 lg:pt-28 lg:pb-12"
    >
      {/* Dynamic atmospheric background lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-1000"
        style={{
          background: `
            radial-gradient(circle at 68% 48%, ${activeSlide.accent_color}22 0%, transparent 48%),
            radial-gradient(circle at 25% 75%, ${activeSlide.secondary_glow}14 0%, transparent 50%),
            linear-gradient(180deg, #060608 0%, #090a0f 55%, #060608 100%)
          `,
        }}
      />

      {/* Subtle architectural horizon floor line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#060608] via-[#060608]/80 to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-12 flex-1 flex flex-col justify-center">
        {/* Desktop: 12-col split | Mobile: Shoe centered on top, copy clean below */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Sneaker Showcase Stage (First on mobile for central visual focus, right 7 cols on desktop) */}
          <div className="order-1 lg:order-2 lg:col-span-7 flex flex-col items-center justify-center">
            <ShoeCarousel
              slides={heroSlides}
              activeIndex={safeIndex}
              direction={direction}
              reducedMotion={prefersReducedMotion}
              onSwipeNext={handleNext}
              onSwipePrev={handlePrev}
            />
          </div>

          {/* Editorial Copy & CTA (Second on mobile, left 5 cols on desktop) */}
          <div className="order-2 lg:order-1 lg:col-span-5 flex flex-col items-start text-left">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 18 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -14 }
                }
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="w-full"
              >
                <p className="text-[11px] sm:text-xs font-medium tracking-[0.28em] uppercase text-zinc-400 mb-3">
                  {activeSlide.eyebrow}
                </p>

                <h1 className="text-4xl sm:text-6xl xl:text-[4.5rem] font-extrabold italic tracking-tight leading-[0.95] text-white uppercase">
                  {activeSlide.headline}
                </h1>

                <p className="mt-4 text-sm sm:text-base text-zinc-300 max-w-md font-normal leading-relaxed">
                  {activeSlide.subheadline}
                </p>

                {/* Active model pill */}
                <div className="mt-5 inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs text-zinc-300">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: activeSlide.accent_color }}
                  />
                  <span className="font-medium text-white">
                    {activeSlide.shoe_name}
                  </span>
                  <span className="text-zinc-500">•</span>
                  <span className="font-semibold text-zinc-200">
                    {formatPrice(activeSlide.price)}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Primary CTA */}
            <div className="mt-7 flex items-center gap-4">
              <motion.button
                type="button"
                onClick={handleShopNow}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                className="group inline-flex items-center gap-3 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-black shadow-[0_10px_30px_rgba(255,255,255,0.12)] transition-colors hover:bg-zinc-200 cursor-pointer"
              >
                <span>{activeSlide.cta_label}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </motion.button>

              <a
                href="#trending"
                className="text-xs sm:text-sm font-medium text-zinc-400 hover:text-white transition-colors px-3 py-2"
              >
                Explore Collection
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Controls: Slide Counter + Progress Bar (left) & Prev/Next (right) */}
      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-12 mt-8 flex items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <span className="text-xs sm:text-sm font-semibold tracking-wider tabular-nums text-white">
            {formattedCounter}
          </span>

          {/* Progress track */}
          <div className="relative h-[2px] w-24 sm:w-36 bg-white/15 overflow-hidden rounded-full">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ backgroundColor: activeSlide.accent_color }}
              initial={false}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          {/* Direct slide dots on sm+ */}
          <div className="hidden sm:flex items-center gap-1.5 ml-2">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`View slide ${idx + 1}: ${slide.shoe_name}`}
                onClick={() => handleSelectSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === safeIndex
                    ? 'w-5 bg-white'
                    : 'w-1.5 bg-white/25 hover:bg-white/50'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Prev / Next touch-friendly controls */}
        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            onClick={handlePrev}
            aria-label="Previous sneaker"
            whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white backdrop-blur-md transition-colors hover:border-white/40 hover:bg-white/10 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </motion.button>
          <motion.button
            type="button"
            onClick={handleNext}
            aria-label="Next sneaker"
            whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white backdrop-blur-md transition-colors hover:border-white/40 hover:bg-white/10 cursor-pointer"
          >
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </div>
      </div>
    </section>
  );
}
