import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { useStore } from '../../context/StoreContext';

export function JerseyExperience() {
  const { jerseys, openJerseyEnquiry } = useStore();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const touchStartX = useRef<number | null>(null);

  // Subtle pointer parallax
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const parallaxX = useSpring(rawX, { stiffness: 110, damping: 24 });
  const parallaxY = useSpring(rawY, { stiffness: 110, damping: 24 });

  const total = jerseys.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;
  const activeJersey = jerseys[safeIndex];

  const handleNext = useCallback(() => {
    if (total === 0) return;
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handlePrev = useCallback(() => {
    if (total === 0) return;
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * 20);
    rawY.set(ny * 14);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) {
      if (delta < 0) handleNext();
      else handlePrev();
    }
  };

  if (!activeJersey) return null;

  const formattedCounter = `${String(safeIndex + 1).padStart(2, '0')} / ${String(
    total
  ).padStart(2, '0')}`;
  const progressPct = ((safeIndex + 1) / total) * 100;

  return (
    <section
      id="jersey-hero"
      aria-label="KITS.DEX Jersey Showcase"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative min-h-screen w-full overflow-hidden bg-[#04060d] text-white flex flex-col justify-between pt-24 pb-8 lg:pt-28 lg:pb-10 select-none touch-pan-y"
    >
      {/* KITS.DEX Electric Blue & Black Star Graphic Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-90"
        style={{ backgroundImage: 'url(/images/kits-bg.webp)' }}
      />

      {/* Atmospheric electric-blue + deep-black vignette for crisp legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 58% 48%, rgba(0, 68, 255, 0.28) 0%, rgba(4, 6, 13, 0.55) 55%, rgba(2, 3, 8, 0.88) 100%)',
        }}
      />

      {/* Main Single-Screen Showcase */}
      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-14 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Central Dominant Isolated Jersey */}
          <div className="order-1 lg:order-2 lg:col-span-7 relative flex flex-col items-center justify-center min-h-[300px] sm:min-h-[420px] lg:min-h-[540px]">
            {/* Electric blue studio aura behind jersey */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-[260px] h-[260px] sm:w-[400px] sm:h-[400px] lg:w-[500px] lg:h-[500px] rounded-full blur-3xl bg-[#0044FF]/35"
            />

            <motion.div
              style={
                prefersReducedMotion
                  ? undefined
                  : { x: parallaxX, y: parallaxY }
              }
              className="relative z-10 w-full max-w-[300px] sm:max-w-[410px] lg:max-w-[500px]"
            >
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={activeJersey.id}
                  custom={direction}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          x: direction * 90,
                          scale: 0.9,
                        }
                  }
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          x: direction * -90,
                          scale: 0.9,
                        }
                  }
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <motion.img
                    src={activeJersey.image_url}
                    alt={`${activeJersey.team} ${activeJersey.name}`}
                    draggable={false}
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { y: [0, -10, 0] }
                    }
                    transition={{
                      duration: 3.8,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="w-full h-auto object-contain drop-shadow-[0_32px_48px_rgba(0,0,0,0.85)] will-change-transform"
                  />
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Left Jersey Product Information & Enquire CTA */}
          <div className="order-2 lg:order-1 lg:col-span-5 flex flex-col items-start text-left">
            {/* KITS.DEX Brand Stamp */}
            <div className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-[#0044FF]/50 bg-[#0033CC]/25 px-3.5 py-1.5 backdrop-blur-md">
              <img
                src="/images/kits-logo.webp"
                alt="KITS.DEX"
                className="h-5 w-5 rounded-full object-cover"
              />
              <span className="text-[11px] font-extrabold tracking-[0.22em] uppercase text-white">
                KITS.DEX ARCHIVE
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeJersey.id}
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }
                }
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="w-full"
              >
                <p className="text-xs font-extrabold tracking-[0.26em] uppercase text-[#60a5fa]">
                  {activeJersey.team} · {activeJersey.season}
                </p>

                <h1 className="mt-2 text-3xl sm:text-5xl xl:text-[3.5rem] font-black tracking-tight leading-[0.98] text-white uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)]">
                  {activeJersey.name}
                </h1>

                <p className="mt-3.5 text-xs sm:text-sm text-zinc-300 max-w-md leading-relaxed">
                  {activeJersey.description}
                </p>

                {/* Available Sizes */}
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mr-1">
                    Sizes:
                  </span>
                  {activeJersey.sizes.map((sz) => (
                    <span
                      key={sz}
                      className="rounded-md border border-white/20 bg-black/50 px-2.5 py-1 text-[11px] font-bold text-white"
                    >
                      {sz}
                    </span>
                  ))}
                </div>

                {/* Price */}
                <p className="mt-5 text-3xl sm:text-4xl font-black tracking-tight text-white">
                  {formatPrice(activeJersey.price)}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Primary CTA: ENQUIRE NOW */}
            <div className="mt-6 flex items-center gap-4">
              <motion.button
                type="button"
                onClick={() => openJerseyEnquiry(activeJersey)}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#0044FF] px-8 py-4 text-xs sm:text-sm font-extrabold tracking-[0.14em] uppercase text-white shadow-[0_14px_34px_rgba(0,68,255,0.5)] transition-colors hover:bg-[#0033CC] cursor-pointer"
              >
                <span>ENQUIRE NOW</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Controls: Counter, Progress Bar, Indicators & Prev/Next */}
      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-14 mt-6 flex items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <span className="text-xs sm:text-sm font-extrabold tracking-wider tabular-nums text-white">
            {formattedCounter}
          </span>

          <div className="relative h-[3px] w-24 sm:w-36 bg-white/20 overflow-hidden rounded-full">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-[#0044FF]"
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          <div className="hidden sm:flex items-center gap-1.5 ml-2">
            {jerseys.map((j, idx) => (
              <button
                key={j.id}
                type="button"
                aria-label={`View ${j.team} ${j.name}`}
                onClick={() => {
                  setDirection(idx > safeIndex ? 1 : -1);
                  setActiveIndex(idx);
                }}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === safeIndex
                    ? 'w-5 bg-[#0044FF]'
                    : 'w-1.5 bg-white/35 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            onClick={handlePrev}
            aria-label="Previous jersey"
            whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md transition-colors hover:border-[#0044FF] hover:bg-[#0044FF] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </motion.button>
          <motion.button
            type="button"
            onClick={handleNext}
            aria-label="Next jersey"
            whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md transition-colors hover:border-[#0044FF] hover:bg-[#0044FF] cursor-pointer"
          >
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </div>
      </div>
    </section>
  );
}
